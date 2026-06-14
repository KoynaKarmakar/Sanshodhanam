import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Proposal from "@/models/Proposal";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();
  try {
    const proposals = await Proposal.find({
      status: { $in: ["approved", "rejected", "under_review"] },
      aiEvaluation: { $exists: true },
    }).lean();

    // --- Perform Aggregations in JavaScript ---
    const scoreData = {
      approved: { total: 0, count: 0 },
      rejected: { total: 0, count: 0 },
    };
    const criteriaCounts = {
      success: new Map<string, number>(),
      pitfalls: new Map<string, number>(),
    };

    proposals.forEach((p) => {
      // 1. Aggregate scores
      if (p.status === "approved" && p.aiScore) {
        scoreData.approved.total += p.aiScore;
        scoreData.approved.count++;
      } else if (p.status === "rejected" && p.aiScore) {
        scoreData.rejected.total += p.aiScore;
        scoreData.rejected.count++;
      }

      // 2. Aggregate checklist criteria
      if (p.aiEvaluation) {
        // Ensure aiEvaluation is not a summary/recommendations string
        if (typeof p.aiEvaluation === "object") {
          Object.values(p.aiEvaluation).forEach((category: any) => {
            if (typeof category === "object") {
              Object.entries(category).forEach(
                ([itemName, itemData]: [string, any]) => {
                  if (itemData && typeof itemData.covered !== "undefined") {
                    const formattedName = itemName
                      .replace(/([A-Z])/g, " $1")
                      .trim();
                    if (p.status === "approved" && itemData.covered) {
                      criteriaCounts.success.set(
                        formattedName,
                        (criteriaCounts.success.get(formattedName) || 0) + 1
                      );
                    } else if (p.status === "rejected" && !itemData.covered) {
                      criteriaCounts.pitfalls.set(
                        formattedName,
                        (criteriaCounts.pitfalls.get(formattedName) || 0) + 1
                      );
                    }
                  }
                }
              );
            }
          });
        }
      }
    });

    const insights = {
      averageScores: [
        {
          name: "Approved",
          avgScore:
            scoreData.approved.count > 0
              ? Math.round(scoreData.approved.total / scoreData.approved.count)
              : 0,
        },
        {
          name: "Rejected",
          avgScore:
            scoreData.rejected.count > 0
              ? Math.round(scoreData.rejected.total / scoreData.rejected.count)
              : 0,
        },
      ],
      hallmarks: Array.from(criteriaCounts.success.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map((item) => item[0]),
      pitfalls: Array.from(criteriaCounts.pitfalls.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map((item) => item[0]),
    };

    return NextResponse.json(insights);
  } catch (error) {
    return NextResponse.json(
      { message: "Error fetching insights" },
      { status: 500 }
    );
  }
}
