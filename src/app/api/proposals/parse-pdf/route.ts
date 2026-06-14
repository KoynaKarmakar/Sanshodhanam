import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import pdf from "pdf-parse";

export async function POST(request: Request) {
  // 1. Session Authorization check
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "applicant") {
    return NextResponse.json({ message: "Unauthorized: Applicant role required" }, { status: 401 });
  }

  try {
    // 2. Read multipart/form-data
    const formData = await request.formData();
    const file = formData.get("file") as Blob | null;

    if (!file) {
      return NextResponse.json({ message: "No file uploaded" }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json({ message: "Invalid file type. Only PDF files are supported." }, { status: 400 });
    }

    // Convert Blob to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const fileBuffer = Buffer.from(arrayBuffer);

    // 3. Extract text from PDF using pdf-parse
    let parsedData;
    try {
      parsedData = await pdf(fileBuffer);
    } catch (parseErr: any) {
      console.error("PDF extraction error:", parseErr);
      return NextResponse.json({ message: "Failed to extract text from the PDF file. Ensure the PDF is not corrupted." }, { status: 400 });
    }

    const rawText = parsedData.text || "";
    if (rawText.trim().length === 0) {
      return NextResponse.json({ 
        message: "No text content found in the PDF. Please upload a digital text-based PDF. Scanned PDFs are not supported." 
      }, { status: 400 });
    }

    // 4. Setup Groq SDK to structure raw text
    const Groq = require("groq-sdk");
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    const prompt = `
You are a highly advanced R&D document processing engine. Your task is to analyze the following raw text extracted from a research proposal PDF, identify the standard proforma sections based on headers, content context, and semantic meaning, and extract them into a clean, structured JSON object matching our database format.

Raw Text Extracted from PDF:
--- START ---
${rawText}
--- END ---

**Strict Extraction Guidelines:**
1. Meticulously extract the content corresponding to the following fields:
   - "projectTitle": A clear, concise title of the project.
   - "definitionOfIssue": Problem statement and operational bottlenecks.
   - "objectives": Specific, Measurable, Achievable, Relevant, and Time-bound objectives.
   - "justification": Rationale and industrial significance.
   - "workPlan": Phases, tasks, milestones.
   - "methodology": Scientific approach, equipment, data models, algorithms.
   - "organizationOfWork": Institutional structure, collaborator roles.
   - "benefitToIndustry": Value proposition to the coal/mining sector.
   - "literatureSurvey": Prior art search, literature review, and gap identification.
   - "rdComponents": Unique Selling Proposition (USP), novelty, or technical innovation.

2. Extract Investigator CV details:
   - "investigatorCV": An object containing:
     * "educationalQualifications": degrees, institutions.
     * "pastExperience": professional tenure, research background.
     * "researchProjectsHandled": past projects handled, funding agencies.
     * "commercialApplications": transitions to industry products.
     * "papersPublished": peer-reviewed journal papers.

3. Extract Budget details (numbers only):
   - "budget": An object containing:
     * "capital": { "landBuilding": number, "equipment": number }
     * "revenue": { "salaries": number, "consumables": number, "travel": number, "workshopSeminar": number }
     * "contingency": number
     * "institutionalOverhead": number
     * "taxes": number
   *Note: If cost values are given in lakhs or thousands, convert them to absolute numbers or maintain consistent float scales as specified in the proposal. If a field is not found or not specified, set its budget number value strictly to 0.*

**Output Format:**
Your entire response MUST be a single, valid JSON object with the exact structural schema listed above. Do not wrap it in markdown block tags (like \`\`\`json), do not add trailing explanations. It must be directly parsable as a valid JSON.
`;

    // 5. Invoke Llama-3.3-70B model
    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model: "llama-3.3-70b-versatile",
      response_format: { type: "json_object" },
      temperature: 0.1,
    });

    let responseText = chatCompletion.choices[0]?.message?.content || "";

    // Clean any markdown formatting if present
    if (responseText.startsWith("```json")) {
      responseText = responseText.replace(/^```json/, "").replace(/```$/, "").trim();
    } else if (responseText.startsWith("```")) {
      responseText = responseText.replace(/^```/, "").replace(/```$/, "").trim();
    }

    try {
      const parsedJson = JSON.parse(responseText);
      return NextResponse.json(parsedJson, { status: 200 });
    } catch (jsonErr) {
      console.error("Failed to parse LLM response as JSON. Raw response:", responseText);
      return NextResponse.json({ 
        message: "Failed to structure proposal data. Ensure the document follows the template structure.",
        rawOutput: responseText 
      }, { status: 500 });
    }

  } catch (error: any) {
    console.error("API Error in POST /api/proposals/parse-pdf:", error);
    return NextResponse.json({ 
      message: "An internal error occurred during PDF processing.", 
      error: error.message 
    }, { status: 500 });
  }
}
