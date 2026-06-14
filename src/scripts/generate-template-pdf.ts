// src/scripts/generate-template-pdf.ts
import { jsPDF } from "jspdf";
import * as fs from "fs";
import * as path from "path";

async function generateGuidelinesPDF() {
  console.log("Generating Submission Guidelines and Template PDF...");

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const margin = 20;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - 2 * margin;

  let y = 20;

  function addTitle(text: string) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(26, 54, 93); // Dark Blue #1A365D
    doc.text(text, margin, y);
    y += 10;
  }

  function addSubtitle(text: string) {
    doc.setFont("helvetica", "oblique");
    doc.setFontSize(12);
    doc.setTextColor(74, 85, 104); // Slate Gray #4A5568
    doc.text(text, margin, y);
    y += 8;
  }

  function addHeading(text: string) {
    checkPageOverflow(8);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(43, 108, 176); // Medium Blue #2B6CB0
    doc.text(text, margin, y);
    y += 6;
  }

  function addParagraph(text: string) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(45, 55, 72); // Charcoal #2D3748
    const splitLines = doc.splitTextToSize(text, contentWidth);
    for (const line of splitLines) {
      checkPageOverflow(5);
      doc.text(line, margin, y);
      y += 5;
    }
    y += 3;
  }

  function addHeadingTemplate(text: string) {
    checkPageOverflow(8);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(26, 54, 93); // Dark Blue
    doc.text(text, margin, y);
    y += 5;
  }

  function addPlaceholder(text: string) {
    doc.setFont("helvetica", "oblique");
    doc.setFontSize(9.5);
    doc.setTextColor(160, 174, 192); // Gray #A0AEC0
    const splitLines = doc.splitTextToSize(text, contentWidth);
    for (const line of splitLines) {
      checkPageOverflow(4.5);
      doc.text(line, margin, y);
      y += 4.5;
    }
    y += 3;
  }

  function drawDivider() {
    checkPageOverflow(6);
    doc.setDrawColor(226, 232, 240); // Light border #E2E8F0
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageWidth - margin, y);
    y += 6;
  }

  function checkPageOverflow(neededHeight: number) {
    if (y + neededHeight > pageHeight - 20) {
      doc.addPage();
      y = 20; // reset y for the new page
    }
  }

  // --- Header Page ---
  addTitle("SANSHODHANAM R&D PORTAL");
  addSubtitle("Official Submission Proforma Guidelines & Proposal Template");
  drawDivider();

  addHeading("1. GENERAL INSTRUCTIONS & POLICIES");
  addParagraph(
    "Welcome to the Sanshodhanam automated R&D proposal review ecosystem. To accelerate review cycles, avoid administrative bottlenecks, and prevent human bias, all R&D proposals must pass through a strict, deterministic two-tiered vetting process: an AI-driven structural check and similarity check, followed by Technical Screening Committee (TSC) manual reviews."
  );
  addParagraph(
    "To ensure successful automated parsing, applicants must format their submission documents strictly using the exact structure and headings outlined in Section 3 of this document. Any deviation in heading names, missing fields, or empty sections will cause immediate parser failures or severely penalize the proposal's automated screening score."
  );

  addHeading("2. AUTO-EVALUATION THRESHOLDS & DUPLICATION POLICIES");
  addParagraph(
    "• AI Evaluation Checklist: The proposal will be parsed and evaluated against 17 rigid structural, financial, feasibility, and innovation criteria. The overall score is calculated mathematically from these points."
  );
  addParagraph(
    "• Automatic Rejection Threshold: Proposals scoring below 65% in the automated AI screening are automatically rejected by the server and will not proceed to TSC manual review. Notification of rejection and structured feedback will be dispatched instantly."
  );
  addParagraph(
    "• Novelty Duplication Screening: The RAG (Retrieval-Augmented Generation) pipeline scans all historical and past projects. If a proposal exhibits a semantic Cosine Similarity of 90% (score >= 0.9) or higher against an existing research project, it is flagged as a high-probability duplicate. Novelty criteria will be marked as 'not covered' and a warning is triggered."
  );
  addParagraph(
    "• Resubmission Limits: If the TSC requests revisions, applicants may resubmit up to 2 times (MAX_RESUBMISSION_LIMIT). Attempting to request revisions beyond this hard limit automatically transitions the proposal to a terminated state, locking it from further administrative loops."
  );

  doc.addPage();
  y = 20;

  addHeading("3. DOCUMENT TEMPLATE (EXACT HEADINGS)");
  addParagraph(
    "Below is the exact outline required for parsing. Copy these headings directly into your proposal document. Make sure to delete the guideline placeholders prior to submission."
  );
  drawDivider();

  addHeadingTemplate("[HEADING 1] PROJECT TITLE");
  addPlaceholder("[Type a concise, technical title for the research proposal. Example: Strata Stability Monitoring System using FBG and MEMS Sensors]");

  addHeadingTemplate("[HEADING 2] DEFINITION OF ISSUE");
  addPlaceholder("[Explain the core problem statement, current industry bottleneck, and operational challenges that this proposal aims to address. Minimum 20 words.]");

  addHeadingTemplate("[HEADING 3] OBJECTIVES");
  addPlaceholder("[State your goals clearly. Objectives must be SMART: Specific, Measurable, Achievable, Relevant, and Time-bound. List at least 2-3 specific objective statements. Minimum 20 words.]");

  addHeadingTemplate("[HEADING 4] JUSTIFICATION & INDUSTRIAL BENEFITS");
  addPlaceholder("[Justify the importance of the work. Specifically articulate the direct value proposition and benefit of this project to the Indian coal and mining industry.]");

  addHeadingTemplate("[HEADING 5] WORK PLAN");
  addPlaceholder("[Provide a logical breakdown of execution phases, milestone definitions, and chronological task dependencies. Detail what will be done in each quarter.]");

  addHeadingTemplate("[HEADING 6] DETAILED METHODOLOGY");
  addPlaceholder("[Explain the scientific approach, technical methodology, lab/sensor testing equipment, data processing models, and algorithms to be deployed. Minimum 20 words.]");

  addHeadingTemplate("[HEADING 7] ORGANIZATION OF WORK");
  addPlaceholder("[Explain the institutional division of labor, coordination of research teams, and roles of participating collaborators.]");

  addHeadingTemplate("[HEADING 8] LITERATURE SURVEY");
  addPlaceholder("[Provide a thorough review of existing national and international publications, standards, patents, and articles. Explicitly identify the research gap. Minimum 20 words.]");

  addHeadingTemplate("[HEADING 9] R&D / NOVELTY COMPONENTS");
  addPlaceholder("[State the core innovation or Unique Selling Proposition (USP) of this research. What makes this solution unique compared to existing technology? Minimum 20 words.]");

  doc.addPage();
  y = 20;

  addHeadingTemplate("[HEADING 10] PRINCIPAL INVESTIGATOR CV DETAILS");
  addPlaceholder("Educational Qualifications: [Enter Ph.D., Masters, and other qualifications]\n" +
                 "Past Experience (Research & Industry): [Provide 5-10 sentences detailing research career and industry achievements]\n" +
                 "Research Projects Handled: [List past projects handled, funding agencies, and outcomes]\n" +
                 "Commercial Applications: [Specify if any previous research has transitioned to a product or active industrial use]\n" +
                 "Papers Published: [List top peer-reviewed journal papers and conference publications]");

  y += 5;
  addHeadingTemplate("[HEADING 11] DETAILED BUDGET & FINANCIAL PLAN");
  addPlaceholder("Capital Budget:\n" +
                 "- Land & Building: [Specify Cost or '0']\n" +
                 "- Equipment: [Specify Cost or '0']\n" +
                 "Revenue Budget:\n" +
                 "- Salaries: [Specify Cost or '0']\n" +
                 "- Consumables: [Specify Cost or '0']\n" +
                 "- Travel: [Specify Cost or '0']\n" +
                 "- Workshop & Seminar: [Specify Cost or '0']\n" +
                 "Contingency: [Specify Cost or '0']\n" +
                 "Institutional Overhead: [Specify Cost or '0']\n" +
                 "Taxes: [Specify Cost or '0']\n" +
                 "Cost Justification: [Provide a detailed explanation of the reasonableness of cost estimates and financial alignment]");

  // Save the document to bytes and write to file
  const pdfBuffer = doc.output("arraybuffer");
  const targetPath = path.join(process.cwd(), "public", "Submission_Template_and_Guidelines.pdf");
  
  // Ensure public directory exists
  const publicDir = path.dirname(targetPath);
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  fs.writeFileSync(targetPath, Buffer.from(pdfBuffer));
  console.log(`✅ Submission Guidelines template PDF generated successfully at: ${targetPath}`);
}

generateGuidelinesPDF().catch((err) => {
  console.error("❌ Failed to generate guidelines template PDF:", err);
});
