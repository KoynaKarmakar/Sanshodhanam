import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Proposal from "@/models/Proposal";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();
  const { id: userId, role, name } = session.user;

  try {
    if (role === "applicant") {
      const proposals = await Proposal.find({ applicant: userId }).lean();
      const total = proposals.length;
      const approved = proposals.filter((p) => p.status === "approved").length;
      const rejected = proposals.filter(
        (p) => p.status === "rejected" || p.status === "terminated"
      ).length;
      const underReview = proposals.filter(
        (p) => p.status === "under_review"
      ).length;
      const needsRevision = proposals.filter(
        (p) => p.status === "revision_requested"
      ).length;

      const decidedCount = approved + rejected;
      const approvalRate =
        decidedCount > 0 ? Math.round((approved / decidedCount) * 100) : 0;

      return NextResponse.json({
        totalProposals: total,
        approvalRate: approvalRate,
        underReview: underReview,
        needsRevision: needsRevision,
      });
    }

    if (role === "tsc_member" || role === "nacer_admin") {
      const proposals = await Proposal.find({
        status: { $nin: ["draft"] },
      }).lean();

      const forReview = proposals.filter(
        (p) => p.status === "under_review"
      ).length;

      const reviewedByMe = proposals.filter((p) =>
        p.reviewHistory.some((review: any) => review.reviewerName === name)
      ).length;

      const totalApproved = proposals.filter(
        (p) => p.status === "approved"
      ).length;
      const totalRejected = proposals.filter(
        (p) => p.status === "rejected" || p.status === "terminated"
      ).length;

      return NextResponse.json({
        proposalsForReview: forReview,
        proposalsReviewedByMe: reviewedByMe,
        totalApproved: totalApproved,
        totalRejected: totalRejected,
      });
    }

    return NextResponse.json({ message: "Invalid role" }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { message: "Error fetching dashboard stats" },
      { status: 500 }
    );
  }
}
