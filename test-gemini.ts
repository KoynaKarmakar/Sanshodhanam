import { generateEmbedding } from "./src/services/embedding.service";
import { evaluateProposalWithAI } from "./src/services/gemini.service";
import dbConnect from "./src/lib/mongodb";
import Proposal from "./src/models/Proposal";
import dotenv from "dotenv";

dotenv.config({ path: ".env" });

async function test() {
  try {
    console.log("Connecting to DB...");
    await dbConnect();
    console.log("DB connected.");

    console.log("Testing embedding...");
    const embedding = await generateEmbedding("Test text to embed.");
    console.log("Embedding successful. Length:", embedding?.length);

    console.log("Fetching a proposal to test...");
    // Let's get the specific one from screenshot 1, or just any proposal
    const proposal = await Proposal.findOne({ projectTitle: /Transformer-Based/i }) || await Proposal.findOne();
    if (!proposal) {
        console.log("No proposal found.");
        return;
    }

    console.log("Testing evaluateProposalWithAI on:", proposal.projectTitle);
    const result = await evaluateProposalWithAI(proposal);
    console.log("Evaluation Result:", JSON.stringify(result, null, 2).substring(0, 500) + '...');
  } catch (err) {
    console.error("Error during test:", err);
  } finally {
    process.exit();
  }
}

test();
