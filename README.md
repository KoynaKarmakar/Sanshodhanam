# 🚀 Sanshodhanam

> AI-Powered Research Proposal Evaluation & Novelty Detection Platform

Sanshodhanam helps research institutions and reviewers evaluate research proposals using semantic search, vector retrieval, and large language models. The platform identifies similar research, estimates proposal novelty, and generates structured evaluation reports to support faster and more consistent review processes.

---

## ✨ Key Features

* 📄 Research proposal submission and management
* 🤖 AI-powered proposal evaluation
* 🔍 Semantic novelty detection
* 📚 Vector search for related proposal retrieval
* 📑 PDF parsing and content extraction
* 📝 Automated evaluation reports
* 👨‍🏫 Reviewer decision support

---

## 💡 Problem Statement

Research institutions often receive hundreds of proposals that require extensive manual review. Evaluators must assess originality, feasibility, impact, and overlap with existing research, making the process time-consuming and difficult to scale.

Sanshodhanam automates this workflow by combining semantic search and AI-based evaluation to assist reviewers with evidence-backed insights.

---

## 🏗️ System Architecture

```text
Proposal Submission
        │
        ▼
PDF Parsing & Content Extraction
        │
        ▼
Embedding Generation
        │
        ▼
MongoDB Atlas Vector Search
        │
        ▼
Similar Proposal Retrieval
        │
        ▼
AI Evaluation Engine
        │
        ▼
Novelty Detection
        │
        ▼
Evaluation Report
```

---

## 🧠 AI Workflow

### Semantic Retrieval

Proposal content is converted into embeddings and indexed within MongoDB Atlas Vector Search.

The platform retrieves the most semantically similar proposals using cosine similarity.

### Novelty Detection

The retrieved proposals are analyzed to estimate:

* Research overlap
* Idea uniqueness
* Similarity score
* Potential duplication

### AI Evaluation

The evaluation engine assesses:

* Innovation
* Research significance
* Methodology
* Feasibility
* Expected impact
* Potential risks

---

## 🛠️ Tech Stack

| Layer          | Technology                        |
| -------------- | --------------------------------- |
| Frontend       | Next.js, TypeScript, Tailwind CSS |
| Backend        | Node.js, Next.js API Routes       |
| Database       | MongoDB Atlas                     |
| Vector Search  | MongoDB Atlas Vector Search       |
| Embeddings     | all-mpnet-base-v2                 |
| LLM            | Google Gemini                     |
| Authentication | NextAuth.js                       |

---

## 🚀 Getting Started

```bash
git clone https://github.com/KoynaKarmakar/sanshodhanam.git

cd sanshodhanam

npm install

cp .env.example .env.local

npm run dev
```

Open:

```text
http://localhost:3000
```

---

## 🎯 Use Cases

* Research proposal screening
* Novelty assessment
* Duplicate proposal detection
* Reviewer assistance
* Funding decision support

---

## 👨‍💻 Author

**Koyna Karmakar**

AI/ML Engineer • Research Intelligence Systems • RAG Applications

---

⭐ If you find this project useful, consider starring the repository.
