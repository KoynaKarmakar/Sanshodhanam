// src/scripts/evaluate-all-proposals.ts
import "dotenv/config";
import mongoose from "mongoose";
import dbConnect from "../lib/mongodb";
import Proposal from "../models/Proposal";
import { evaluateProposalWithAI } from "../services/gemini.service";

const evaluateAllProposals = async () => {
  try {
    await dbConnect();
    console.log("Database connected.");

    console.log("Fetching all proposals...");
    const proposals = await Proposal.find({});
    console.log(`Found ${proposals.length} proposals to evaluate.`);

    for (const proposal of proposals) {
      let success = false;
      let retries = 0;
      
      while (!success && retries < 3) {
        try {
          console.log(`Evaluating proposal: "${proposal.projectTitle}"... (Attempt ${retries + 1})`);
          const { evaluation, score, summary, recommendations, similarityScore, mostSimilarProject } = await evaluateProposalWithAI(proposal);
          proposal.aiEvaluation = evaluation;
          proposal.aiScore = score;
          proposal.aiSummary = summary;
          proposal.aiRecommendations = recommendations;
          proposal.similarityScore = similarityScore;
          proposal.mostSimilarProject = mostSimilarProject;
          await proposal.save();
          console.log(
            `-> Evaluation complete. Score: ${score}, Project: "${proposal.projectTitle}"`
          );
          success = true;
          // Always wait 5 seconds between successful requests
          await new Promise((resolve) => setTimeout(resolve, 5000));
        } catch (error: any) {
          console.error(
            `--> Error evaluating proposal "${proposal.projectTitle}":`,
            error.message
          );
          retries++;
          if (retries < 3) {
            console.log("Waiting 30 seconds before retrying due to API limits...");
            await new Promise((resolve) => setTimeout(resolve, 30000));
          }
        }
      }

    } // Close for loop

    console.log("\n✅ All proposals have been evaluated.");
  } catch (error) {
    console.error("\nAn error occurred during the evaluation process:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Database connection closed.");
  }
};

evaluateAllProposals();
