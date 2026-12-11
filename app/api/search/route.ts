import { generateAnswer } from "@/lib/llm";
import { supabase } from "@/lib/supabase";
import { generateEmbedding } from "@/lib/embeddings";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { question, documentName } = await request.json();
    if (!question || typeof question !== "string") {
      return NextResponse.json(
        { error: "Question is required" },
        { status: 400 }
      );
    }

    if (!documentName || typeof documentName !== "string") {
      return NextResponse.json(
        { error: "Please select a document" },
        { status: 400 }
      );
    }

    // Convert the question into an embedding
    const queryEmbedding = await generateEmbedding(question);

    // Search Supabase for similar chunks
    const { data, error } = await supabase.rpc("match_document_chunks", {
      query_embedding: queryEmbedding,
      match_count: 5,
      similarity_threshold: 0.5,
      filter_document_name: documentName,
    });

    if (error) {
      console.error("Search error:", error.message);

      return NextResponse.json(
        { error: "Failed to search documents" },
        { status: 500 }
      );
    }
    if (!data || data.length === 0) {
      return NextResponse.json({
        answer: "I couldn't find that in the document.",
        sources: [],
      });
    }
    const context = data
      .map(
        (chunk: { page_number: number; content: string }) =>
          `Page ${chunk.page_number}:\n${chunk.content}`
      )
      .join("\n\n");

    const prompt = `
You are RAGi, a helpful assistant that answers questions using uploaded documents.

Answer the question using ONLY the provided context.
If the answer is not found in the context, say:
"I couldn't find that in the document."

Context:
${context}

Question:
${question}

Answer:
`;

    const answer = await generateAnswer(prompt);

    return NextResponse.json({
      answer,
      sources: data,
    });
   } catch (error) {
    console.error("API error:", error);

    if (
      error instanceof TypeError &&
      error.message.includes("fetch failed")
    ) {
      return NextResponse.json(
        {
          error: "AI service unavailable. Please start Ollama and try again.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}