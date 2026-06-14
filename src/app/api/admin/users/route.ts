import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { hashPassword } from "@/lib/password";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "nacer_admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  await dbConnect();
  const users = await User.find({}).select("name email role"); // Exclude passwords
  return NextResponse.json(users);
}

// POST to create a new admin or TSC member
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "nacer_admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  await dbConnect();

  try {
    const { name, email, password, role } = await request.json();

    // Admin can only create these specific roles
    if (!["nacer_admin", "tsc_member"].includes(role)) {
      return NextResponse.json(
        { message: "Invalid role specified." },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { message: "User with this email already exists." },
        { status: 409 }
      );
    }

    const hashedPassword = await hashPassword(password);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role,
    });

    await newUser.save();

    return NextResponse.json(
      { message: `User with role '${role}' created successfully.` },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Error creating user", error: (error as Error).message },
      { status: 500 }
    );
  }
}
