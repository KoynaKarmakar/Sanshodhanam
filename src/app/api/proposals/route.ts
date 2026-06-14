import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Proposal from "@/models/Proposal";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "applicant") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();
  try {
    const newProposal = new Proposal({
      applicant: session.user.id,
      status: "draft",
    });
    await newProposal.save();
    return NextResponse.json(newProposal, { status: 201 });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { message: "Error creating proposal draft", error: errorMessage },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);

  // Only TSC members and admins can view the list of submitted proposals
  if (
    !session?.user ||
    !["tsc_member", "nacer_admin"].includes(session.user.role)
  ) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  await dbConnect();
  const proposals = await Proposal.find({
    status: { $in: ["under_review", "approved", "rejected", "terminated"] },
  }).populate("applicant", "name email");
  return NextResponse.json(proposals, { status: 200 });
}
