import { pipeline, env } from "@xenova/transformers";

// Optional: Configure cache and avoid local overrides inside Next.js
env.allowLocalModels = false;
env.useBrowserCache = false;

// We use a singleton pattern for the pipeline to load it once into memory
let extractorPipeline: any = null;

export async function generateEmbedding(text: string): Promise<number[] | null> {
  try {
    if (!text || text.trim().length === 0) return null;

    if (!extractorPipeline) {
      // Using all-mpnet-base-v2 to output 768 dimensions (matches Google's previous size for MongoDB Atlas index compatibility)
      extractorPipeline = await pipeline("feature-extraction", "Xenova/all-mpnet-base-v2");
    }

    const output = await extractorPipeline(text, { pooling: "mean", normalize: true });
    
    // The output is a Tensor, extract the raw data array
    return Array.from(output.data);
  } catch (error) {
    console.warn("Embedding failed — skipping similarity:", error);
    return null;
  }
}

/**
 * Performs Section-Based Semantic Chunking on a proposal's proforma inputs.
 * Separates the proposal into distinct, semantically cohesive components to prevent
 * vector dilution and ensure high-accuracy nearest-neighbor searches in Atlas.
 */
export function chunkProposalIntoSections(proposal: {
  projectTitle: string;
  objectives: string;
  rdComponents: string;
}) {
  return {
    objectivesChunk: `Title: ${proposal.projectTitle || "Untitled Project"}. Objectives: ${proposal.objectives || ""}`,
    noveltyChunk: `Title: ${proposal.projectTitle || "Untitled Project"}. R&D Novelty & Innovation: ${proposal.rdComponents || ""}`,
  };
}

