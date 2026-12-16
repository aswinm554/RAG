# RAGi – AI-Powered Chat with PDFs

RAGi is an AI-powered PDF question-answering application that allows users to upload PDF documents and ask questions about their content using **Retrieval-Augmented Generation (RAG)**.

Instead of searching through lengthy documents manually, users can interact with their PDFs through a conversational interface and receive context-based answers with page references.

## Features

- **PDF Upload:** Upload and process PDF documents.
- **Text Extraction:** Extract text from PDF files with page-level information.
- **Text Chunking:** Split extracted text into smaller chunks with overlapping content.
- **Vector Embeddings:** Generate 768-dimensional embeddings using Google's Gemini embedding model.
- **Semantic Search:** Retrieve relevant document chunks using vector similarity search.
- **AI-Powered Answers:** Generate context-based answers using Gemini.
- **Source References:** Display relevant page numbers and retrieved text.
- **Document Management:** View, select and delete uploaded documents.
- **Document-Specific Chat:** Ask questions about a selected PDF.

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack application framework |
| React | User interface |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| Supabase | Database and backend services |
| PostgreSQL | Data storage |
| pgvector | Vector similarity search |
| Google Gemini API | AI answer generation |
| gemini-embedding-001 | Text embeddings (768 dimensions) |
| gemini-3.5-flash-lite | Answer generation |
| pdf-parse | PDF text extraction |

## How It Works

RAGi follows a Retrieval-Augmented Generation workflow.

1. **Upload:** The user uploads a PDF document.
2. **Extraction:** Text is extracted from the PDF along with page numbers.
3. **Chunking:** Extracted text is divided into smaller overlapping chunks.
4. **Embedding:** Each chunk is converted into a vector embedding using Gemini.
5. **Storage:** Text chunks and embeddings are stored in Supabase PostgreSQL using pgvector.
6. **Retrieval:** When a user asks a question, RAGi generates a query embedding and retrieves relevant chunks using similarity search.
7. **Generation:** Retrieved content is passed to Gemini to generate a context-based answer.
8. **Sources:** Relevant page references and retrieved text are displayed alongside the answer.

## Project Structure

```text
RAGi/
├── app/
│   ├── api/
│   │   ├── delete-document/
│   │   ├── documents/
│   │   ├── search/
│   │   ├── test-db/
│   │   ├── test-embedding/
│   │   ├── test-llm/
│   │   └── upload/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   ├── chunkText.ts
│   ├── embeddings.ts
│   ├── llm.ts
│   └── supabase.ts
├── public/
├── package.json
└── next.config.ts
```

## Getting Started

### Prerequisites

Install or create the following:

- Node.js
- npm
- Google AI Studio API key
- Supabase account

### 1. Clone the repository

```bash
git clone https://github.com/aswinm554/RAG.git
cd RAG
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Supabase

Create a Supabase project and enable the `vector` extension.

Create the `document_chunks` table with the required vector column and configure the required database functions for document retrieval, listing and deletion.

### 4. Configure environment variables

Create a `.env.local` file in the project root:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_secret_key
GEMINI_API_KEY=your_google_gemini_api_key
```

Obtain your Gemini API key through Google AI Studio.

Never expose your Supabase secret key or Gemini API key in frontend code or commit them to GitHub.

### 5. Run the application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Future Improvements

- User authentication and individual document ownership.
- Persistent chat history.
- Support for additional document formats.
- Improved document retrieval and response quality.
- Cloud deployment for public access.

## Author

**Aswin M**

Full Stack Developer | React | Next.js | Node.js | TypeScript

GitHub: [@aswinm554](https://github.com/aswinm554)

---

*RAGi – Making document interaction smarter with AI.*