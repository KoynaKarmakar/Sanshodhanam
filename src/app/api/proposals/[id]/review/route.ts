import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Proposal from "@/models/Proposal";

const MAX_RESUBMISSIONS = parseInt(
  process.env.MAX_RESUBMISSION_LIMIT || "2",
  10
);

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();
  try {
    const { reviewerName, comment, decision } = await request.json();
    const { id } = await params;
    const proposal = await Proposal.findById(id);
    if (!proposal) {
      return NextResponse.json(
        { message: "Proposal not found" },
        { status: 404 }
      );
    }

    proposal.reviewHistory.push({
      reviewerName,
      comment,
      decision,
      timestamp: new Date(),
    });

    switch (decision) {
      case "Approved":
        proposal.status = "approved";
        break;
      case "Rejected":
        proposal.status = "rejected";
        break;
      case "Revision Requested":
        if (proposal.resubmissionCount >= MAX_RESUBMISSIONS) {
          proposal.status = "terminated";
        } else {
          proposal.status = "revision_requested";
          proposal.resubmissionCount += 1;
        }
        break;
      case "Terminate":
        proposal.status = "terminated";
        break;
      default:
        return NextResponse.json(
          { message: "Invalid decision" },
          { status: 400 }
        );
    }

    await proposal.save();
    return NextResponse.json(proposal, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: "Error submitting review", error },
      { status: 500 }
    );
  }
}
