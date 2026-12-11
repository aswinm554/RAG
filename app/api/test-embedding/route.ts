import { generateEmbedding } from "@/lib/embeddings";
import { NextResponse } from "next/server";

export async function GET() {
  const embedding = await generateEmbedding("This is a test sentence.");

  return NextResponse.json({
    message: "Embedding generated successfully!",
    dimensions: embedding.length,
  });
}