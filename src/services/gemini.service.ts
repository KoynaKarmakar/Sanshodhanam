import { GoogleGenerativeAI } from "@google/generative-ai";
import { Document } from "mongoose";
import { IProposal } from "@/models/Proposal";
import PastProject from "@/models/PastProject"; // Make sure this model is created
import { generateEmbedding, chunkProposalIntoSections } from "./embedding.service"; // Make sure this service is created

/**
 * Performs a vector search against the PastProjects collection in MongoDB to find similar projects.
 * @param embedding The vector embedding of the new proposal's summary.
 * @returns An object containing details about the most similar past project found.
 */
async function performVectorSearch(embedding: number[] | null): Promise<any> {
  // Skip vector search if embedding is empty or invalid
  if (!embedding || embedding.length === 0) {
    console.warn("Skipping vector search - no valid embedding available");
    return {
      is_potentially_novel: true,
      most_similar_project_title: "Embedding unavailable - similarity check skipped.",
      similarity_score: 0,
    };
  }

  try {
    // This is the core MongoDB Aggregation query for vector search
    const similarProjects = await PastProject.aggregate([
      {
        $vectorSearch: {
          index: "vector_index", // The name of the index you created in Atlas
          path: "summaryEmbedding",
          queryVector: embedding,
          numCandidates: 100, // Number of candidates to consider
          limit: 1, // Return only the top 1 most similar project
        },
      },
      {
        $project: {
          _id: 0,
          title: 1,
          score: { $meta: "vectorSearchScore" }, // Get the similarity score
        },
      },
    ]);

    if (similarProjects.length > 0) {
      const topMatch = similarProjects[0];
      return {
        is_potentially_novel: topMatch.score < 0.9, // Novel if similarity is less than 90%
        most_similar_project_title: topMatch.title,
        similarity_score: topMatch.score.toFixed(4), // Format score for readability
      };
    }
  } catch (error) {
    console.error("Vector search failed:", error);
  }

  // Default response if no similar projects are found or if an error occurs
  return {
    is_potentially_novel: true,
    most_similar_project_title:
      "No similar past projects found in the database.",
    similarity_score: 0,
  };
}

/**
 * Constructs the detailed prompt for the Gemini model, including novelty check results.
 * @param proposalData The raw data of the proposal.
 * @param noveltyResult The result from the vector search.
 * @returns The complete prompt string.
 */
function constructPrompt(proposalData: object, noveltyResult: any): string {
  const enrichedData = {
    ...proposalData,
    noveltyCheckResult: noveltyResult, // Add novelty context
  };
  const proposalJson = JSON.stringify(enrichedData, null, 2);

  const checklist = `
    ### 1. Detailed Reading & Structural Compliance
    - **1.1 Structural Adherence:** Does the proposal seem to follow a standard proforma structure with all key headings?
    - **1.2 Conciseness and Word Limits:** Is the language concise and does it appear to respect word limits?
    - **1.3 SMART Objectives:** Are the objectives written in a pointed language and appear Specific, Measurable, Achievable, Relevant, and Time-bound?
    - **1.4 Work Plan Visualization:** Is there a structured timeline provided?
    - **1.5 Completeness of Annexures:** Is the investigator CV section fully filled out?

    ### 2. Financial Assessment
    - **2.1 Budgetary Justification:** Is there a clear justification for the budget?
    - **2.2 Cost Reasonableness:** Does the proposal provide a basis for the cost estimates?
    - **2.3 Compliance with Funding Norms:** Does the budget mention or imply adherence to norms like cost-sharing?
    - **2.4 Alignment with Industry Benefit:** Does the financial plan seem geared towards a commercial application?

    ### 3. Technical Feasibility
    - **3.1 Methodology and Work Plan Coherence:** Is the methodology clear, sound, and logically linked to the objectives?
    - **3.2 Achievability and Risk Assessment:** Does the plan seem realistic and achievable?
    - **3.3 Team Expertise and Institutional Capacity:** Based on the CV details, does the team appear to have the necessary expertise?
    - **3.4 Benefit to the Coal Industry:** Is the value proposition to the coal industry clearly and compellingly articulated?

    ### 4. Novelty & Innovation
    - **4.1 Literature Survey Thoroughness:** Does the proposal include a comprehensive literature survey?
    - **4.2 Identification of Research Gap:** Does the proposal clearly define a specific research gap?
    - **4.3 Articulation of Novelty:** Based on the 'rdComponents' and the 'noveltyCheckResult', is the novelty clearly described and does it pinpoint a unique selling proposition (USP)?
    - **4.4 Advancement Beyond Existing Solutions:** Does the proposal demonstrate how it will advance the field beyond current practices, especially considering the most similar past project found?
    `;

  return `
    You are an expert AI-based auto-evaluation system for R&D proposals. Your task is to meticulously evaluate the following research proposal based on a strict checklist.

    **Proposal Data (in JSON format):**
    ${proposalJson}

    **Evaluation Checklist & Instructions:**
    Evaluate the proposal against the following checklist. For the Novelty & Innovation section, pay close attention to the 'noveltyCheckResult' field included in the data. For each item, you MUST provide:
    1. "covered": a boolean value (true/false).
    2. "justification": a brief, one-sentence explanation for your decision based ONLY on the provided proposal data.

    --- CHECKLIST START ---
    ${checklist}
    --- CHECKLIST END ---

    **Output Instruction:**
    Your entire response MUST be a single, valid JSON object with EXACTLY the following structure (do not deviate):
    {
      "evaluation": {
         // The checklist evaluation items as described above, grouped by categories.
         // E.g. "1. Detailed Reading & Structural Compliance": { "1.1 Structural Adherence": { "covered": true, "justification": "..." } }
      },
      "summary": "A 2-3 sentence overall summary of the proposal's strengths, weaknesses, and novelty.",
      "recommendations": [
         "Actionable recommendation 1",
         "Actionable recommendation 2"
      ]
    }
    Do not include any text, notes, or markdown formatting before or after the JSON.
    `;
}

/**
 * Main function to evaluate a proposal using AI, including a novelty check.
 * @param proposal The Mongoose document of the proposal.
 * @returns An object containing the detailed evaluation and the final score.
 */
export async function evaluateProposalWithAI(proposal: IProposal) {
  // 1. Generate section-based semantic chunks to prevent vector search dilution
  const { objectivesChunk, noveltyChunk } = chunkProposalIntoSections(proposal);

  // 2. Generate separate embeddings for both chunks
  const objectivesEmbedding = await generateEmbedding(objectivesChunk);
  const noveltyEmbedding = await generateEmbedding(noveltyChunk);

  // 3. Perform dual vector similarity check against past projects
  const objectivesResult = await performVectorSearch(objectivesEmbedding);
  const noveltyResultObj = await performVectorSearch(noveltyEmbedding);

  // 4. Merge results - take the highest similarity score (safest duplication check)
  const scoreObj = Number(objectivesResult.similarity_score) || 0;
  const scoreNov = Number(noveltyResultObj.similarity_score) || 0;

  let noveltyResult;
  if (scoreNov >= scoreObj) {
    noveltyResult = {
      is_potentially_novel: noveltyResultObj.is_potentially_novel && objectivesResult.is_potentially_novel,
      most_similar_project_title: `${noveltyResultObj.most_similar_project_title} (Novelty component overlap)`,
      similarity_score: scoreNov.toFixed(4),
    };
  } else {
    noveltyResult = {
      is_potentially_novel: objectivesResult.is_potentially_novel && noveltyResultObj.is_potentially_novel,
      most_similar_project_title: `${objectivesResult.most_similar_project_title} (Objectives statement overlap)`,
      similarity_score: scoreObj.toFixed(4),
    };
  }

  // 5. Construct the prompt with the proposal data and the dual novelty check results
  const proposalData = proposal instanceof Document ? proposal.toObject() : proposal;
  const prompt = constructPrompt(proposalData, noveltyResult);

  // 5. Call the Groq model for the final evaluation
  const Groq = require("groq-sdk");
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  
  const chatCompletion = await groq.chat.completions.create({
    messages: [{ role: "user", content: prompt }],
    model: "llama-3.3-70b-versatile",
    response_format: { type: "json_object" },
    temperature: 0.1,
  });
  
  let responseText = chatCompletion.choices[0]?.message?.content || "";

  if (responseText.startsWith("```json")) {
    responseText = responseText.replace(/^```json/, "").replace(/```$/, "").trim();
  }

  let parsedResponse;
  try {
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      responseText = jsonMatch[0];
    }
    parsedResponse = JSON.parse(responseText);
  } catch (e) {
    console.error("Error parsing Gemini response:", responseText);
    throw new Error("Failed to parse AI response as JSON.");
  }

  const evaluation = parsedResponse.evaluation || parsedResponse;

  // 6. Calculate the final score based on the 'covered' items
  let totalItems = 0;
  let coveredItems = 0;
  for (const category of Object.values(evaluation)) {
    if (typeof category === "object" && category !== null) {
      for (const item of Object.values(category as object)) {
        totalItems++;
        if ((item as { covered: boolean }).covered) {
          coveredItems++;
        }
      }
    }
  }
  const score =
    totalItems > 0 ? Math.round((coveredItems / totalItems) * 100) : 0;

  return {
    evaluation,
    score,
    summary: parsedResponse.summary,
    recommendations: parsedResponse.recommendations,
    similarityScore: Number(noveltyResult.similarity_score) || 0,
    mostSimilarProject: noveltyResult.most_similar_project_title,
  };
}
