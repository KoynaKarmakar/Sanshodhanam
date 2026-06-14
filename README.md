# 🚀 Sanshodhanam: AI-Powered Research Proposal Evaluation Platform

## 📖 1. Executive Summary

**Sanshodhanam** is an AI-powered platform designed to streamline the complete lifecycle of research proposal evaluation. The system combines semantic search, vector embeddings, Retrieval-Augmented Generation (RAG), and Large Language Models (LLMs) to automate novelty detection, proposal assessment, and reviewer assistance.

By transforming unstructured research proposals into machine-understandable knowledge representations, Sanshodhanam enables institutions to identify innovative research ideas, detect proposal duplication, and generate objective evaluation reports with significantly reduced manual effort.

---

## 💼 2. Problem Statement & Business Value

Research institutions, universities, and funding agencies often receive hundreds of research proposals that must be manually reviewed.

### Key Challenges

* 📄 Large volume of proposal submissions
* ⏳ Time-consuming review process
* ⚖️ Inconsistent evaluation standards
* 🔍 Difficulty identifying similar existing proposals
* 💡 Subjective novelty assessment
* 👨‍🏫 High reviewer workload

### Business Value Delivered

✅ Accelerates proposal screening

✅ Improves evaluation consistency

✅ Assists reviewers with AI-generated insights

✅ Detects duplicate or highly similar proposals

✅ Enables scalable research management

✅ Supports evidence-based funding decisions

---

## 🏗️ 3. System Architecture

```text
Research Proposal
        │
        ▼
PDF Upload & Parsing
        │
        ▼
Content Extraction
        │
        ▼
Embedding Generation
(all-mpnet-base-v2)
        │
        ▼
MongoDB Atlas Vector Search
        │
        ▼
Top-K Similar Proposal Retrieval
        │
        ▼
LLM Evaluation Engine
(Gemini)
        │
        ▼
Novelty Analysis
        │
        ▼
Evaluation Report
        │
        ▼
Reviewer Decision Support
```

---

## 🧠 4. AI Pipeline Overview

### Step 1: Proposal Submission

Researchers upload proposals through a structured submission workflow.

### Step 2: Document Processing

The platform extracts and preprocesses content from uploaded proposal documents.

### Step 3: Embedding Generation

Proposal content is transformed into dense vector representations using:

```text
all-mpnet-base-v2
```

These embeddings capture semantic meaning rather than keyword matching.

### Step 4: Vector Search

Embeddings are stored within MongoDB Atlas and indexed using vector search capabilities.

The system retrieves the most semantically similar proposals using cosine similarity.

### Step 5: Novelty Detection

Retrieved proposals are analyzed to determine:

* Research overlap
* Idea uniqueness
* Similarity percentage
* Potential duplication

### Step 6: LLM Evaluation

Gemini evaluates:

* Research significance
* Innovation
* Technical feasibility
* Methodology quality
* Expected impact
* Implementation risks

### Step 7: Report Generation

The platform generates:

* Novelty Score
* Similar Proposal Analysis
* AI Evaluation Summary
* Reviewer Recommendations

---

## 🔍 5. Novelty Detection Engine

One of the core innovations of Sanshodhanam is its semantic novelty detection system.

Instead of traditional keyword matching, the platform:

1. Converts proposals into vector embeddings.
2. Searches semantically related proposals.
3. Measures similarity using cosine similarity.
4. Identifies overlapping concepts and methodologies.
5. Estimates proposal uniqueness.

This allows detection of conceptually similar proposals even when different terminology is used.

---

## 🤖 6. AI Evaluation Framework

The evaluation engine analyzes proposals across multiple dimensions:

| Evaluation Dimension | Description                |
| -------------------- | -------------------------- |
| Innovation           | Originality of idea        |
| Research Gap         | Problem significance       |
| Methodology          | Technical approach quality |
| Feasibility          | Practical implementation   |
| Impact               | Expected contribution      |
| Risk Assessment      | Potential challenges       |

---

## ⚙️ 7. Technology Stack

### Frontend

* ⚛️ React
* ▲ Next.js
* 🟦 TypeScript
* 🎨 Tailwind CSS

### Backend

* Node.js
* Next.js API Routes

### Database

* 🍃 MongoDB Atlas
* Atlas Vector Search

### Artificial Intelligence

* 🤗 all-mpnet-base-v2
* Google Gemini
* Retrieval-Augmented Generation (RAG)
* Semantic Search
* Cosine Similarity Retrieval

### Authentication

* 🔐 NextAuth.js

---

## 📂 8. Key Functional Modules

### 📄 Proposal Management

* Proposal submission
* Proposal editing
* Proposal tracking
* Version management

### 📑 PDF Processing

* PDF upload
* Content extraction
* Template generation
* Proposal parsing

### 🔍 Similarity Search

* Embedding generation
* Vector indexing
* Semantic retrieval
* Similarity ranking

### 🤖 AI Assessment

* Proposal evaluation
* Novelty scoring
* Feedback generation
* Reviewer support

---

## 📈 9. Impact & Outcomes

### Operational Benefits

* Up to 80% reduction in manual screening effort
* Faster proposal triaging
* Improved reviewer productivity
* Standardized evaluation methodology

### Research Benefits

* Better identification of innovative ideas
* Reduced proposal duplication
* Improved funding allocation decisions
* Enhanced transparency in review processes

---
