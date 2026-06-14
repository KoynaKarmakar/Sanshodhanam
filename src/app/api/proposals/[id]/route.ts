import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Proposal from "@/models/Proposal";
import User from "@/models/User";
import { evaluateProposalWithAI } from "@/services/gemini.service";
import {
  sendSubmissionConfirmationEmail,
  sendNewProposalForReviewEmail,
  sendAutoRejectionEmail, // Import the new email function
} from "@/services/email.service";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();
  const { id } = await params;
  try {
    const proposal = await Proposal.findById(id).populate(
      "applicant",
      "name email"
    );

    if (!proposal) {
      return NextResponse.json(
        { message: "Proposal not found" },
        { status: 404 }
      );
    }

    const isOwner = proposal.applicant._id.toString() === session.user.id;
    const isAdminOrReviewer = ["tsc_member", "nacer_admin"].includes(
      session.user.role
    );

    if (!isOwner && !isAdminOrReviewer) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(proposal, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: "Error fetching proposal" },
      { status: 500 }
    );
  }
}

// UPDATE a proposal (save draft or submit)
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;

  await dbConnect();
  try {
    const body = await request.json();
    const { submitForReview, ...updateData } = body;

    const proposal = await Proposal.findById(id);
    if (!proposal) {
      return NextResponse.json(
        { message: "Proposal not found" },
        { status: 404 }
      );
    }

    if (proposal.applicant.toString() !== session.user.id) {
      return NextResponse.json(
        { message: "Forbidden: You are not the owner of this proposal." },
        { status: 403 }
      );
    }

    if (
      proposal.status !== "draft" &&
      proposal.status !== "revision_requested"
    ) {
      return NextResponse.json(
        { message: "This proposal is locked and cannot be edited." },
        { status: 403 }
      );
    }

    Object.assign(proposal, updateData);

    if (submitForReview === true) {
      proposal.status = "under_review";
      
      // Attempt AI evaluation, but don't fail if it errors
      try {
        const { evaluation, score, summary, recommendations, similarityScore, mostSimilarProject } =
          await evaluateProposalWithAI(proposal);
        proposal.aiEvaluation = evaluation;
        proposal.aiScore = score;
        proposal.aiSummary = summary;
        proposal.aiRecommendations = recommendations;
        proposal.similarityScore = similarityScore;
        proposal.mostSimilarProject = mostSimilarProject;
      } catch (aiError) {
        console.error("AI evaluation failed:", aiError);
        // Set default values if AI evaluation fails, but don't set a failing score
        proposal.aiScore = undefined;
        proposal.aiSummary = "AI evaluation unavailable";
        proposal.aiRecommendations = [];
      }

      // Use AI score if available, otherwise skip auto-rejection
      const aiScore = proposal.aiScore || 75; // Default to pass if no AI score

      // Auto-rejection logic
      if (aiScore < 65) {
        proposal.status = "rejected";
        const updatedProposal = await proposal.save();
        await updatedProposal.populate("applicant", "name email");

        if (
          updatedProposal.applicant &&
          (updatedProposal.applicant as any).email
        ) {
          await sendAutoRejectionEmail(
            (updatedProposal.applicant as any).email,
            updatedProposal
          );
        }
        return NextResponse.json(updatedProposal, { status: 200 });
      } else {
        proposal.status = "under_review";
        const updatedProposal = await proposal.save();
        await updatedProposal.populate("applicant", "name email");

        if (
          updatedProposal.applicant &&
          (updatedProposal.applicant as any).email
        ) {
          await sendSubmissionConfirmationEmail(
            (updatedProposal.applicant as any).email,
            updatedProposal
          );
        }

        const tscMembers = await User.find({ role: "tsc_member" });
        for (const member of tscMembers) {
          if (member.email) {
            await sendNewProposalForReviewEmail(member.email, updatedProposal);
          }
        }
        return NextResponse.json(updatedProposal, { status: 200 });
      }
    } else {
      const savedDraft = await proposal.save();
      return NextResponse.json(savedDraft, { status: 200 });
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    console.error("API Error in PUT /api/proposals/[id]:", errorMessage);
    return NextResponse.json(
      { message: "Error updating proposal", error: errorMessage },
      { status: 500 }
    );
  }
}

// DELETE a draft proposal
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();
  try {
    const { id } = await params;
    const proposal = await Proposal.findById(id).findOne({
      applicant: session.user.id,
    });
    if (!proposal) {
      return NextResponse.json(
        { message: "Proposal not found" },
        { status: 404 }
      );
    }

    if (proposal.applicant.toString() !== session.user.id) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    if (proposal.status !== "draft") {
      return NextResponse.json(
        { message: "Only draft proposals can be deleted." },
        { status: 400 }
      );
    }

    await Proposal.findByIdAndDelete((await params).id);

    return NextResponse.json(
      { message: "Draft deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Error deleting proposal" },
      { status: 500 }
    );
  }
}
