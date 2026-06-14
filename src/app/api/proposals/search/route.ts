import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Proposal from "@/models/Proposal";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();

  try {
    const { searchParams } = new URL(request.url);
    const searchTerm = searchParams.get("q") || "";
    const status = searchParams.get("status") || "";
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") === "asc" ? 1 : -1;

    // Build the main query object
    const query: any = {};

    // 1. Role-based access control
    const isAdminOrReviewer = ["nacer_admin", "tsc_member"].includes(
      session.user.role
    );
    if (isAdminOrReviewer) {
      // Admins can see all non-draft proposals
      query.status = { $ne: "draft" };
    } else {
      // Applicants only see their own proposals
      query.applicant = session.user.id;
    }

    // 2. Filter by status
    if (status) {
      query.status = status;
    }

    // 3. Filter by date range
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        query.createdAt.$lte = new Date(endDate);
      }
    }

    // 4. Search by text
    if (searchTerm) {
      // Ensure you have a text index on projectTitle in your MongoDB schema
      query.$text = { $search: searchTerm };
    }

    const proposals = await Proposal.find(query)
      .populate("applicant", "name email")
      .sort({ [sortBy]: sortOrder })
      .exec();

    return NextResponse.json(proposals, { status: 200 });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { message: "Error fetching proposals", error: errorMessage },
      { status: 500 }
    );
  }
}
