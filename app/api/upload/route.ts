import { supabase } from "@/lib/supabase";
import { chunkText } from "@/lib/chunkText";
import { NextResponse } from "next/server";
import "pdf-parse/worker";
import { PDFParse } from "pdf-parse";
import { generateEmbedding } from "@/lib/embeddings";
export async function POST(request: Request) {
  const formData = await request.formData();

  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "No file uploaded" },
      { status: 400 }
    );
  }
  const arrayBuffer = await file.arrayBuffer();
  const parser = new PDFParse({ data: new Uint8Array(arrayBuffer) });
  const result = await parser.getText();

  const pages = result.pages.map((page) => ({
    pageNumber: page.num,
    text: page.text.trim(),
  }));
  const allChunks = pages.flatMap((page) => {
    const chunks = chunkText(page.text);

    return chunks.map((chunk) => ({
      pageNumber: page.pageNumber,
      text: chunk,
    }));
  });
  const chunksWithEmbeddings = await Promise.all(
    allChunks.map(async (chunk) => ({
      ...chunk,
      embedding: await generateEmbedding(chunk.text),
    }))
  );
  const { data, error } = await supabase
  .from("document_chunks")
  .insert(
    chunksWithEmbeddings.map((chunk) => ({
      document_name: file.name,
      page_number: chunk.pageNumber,
      content: chunk.text,
      embedding: chunk.embedding,
    }))
  );

if (error) {
  console.error("Supabase insert error:", error.message);
  return NextResponse.json(
    { error: "Failed to save chunks to database" },
    { status: 500 }
  );
}

console.log("Chunks saved to Supabase successfully!");

  console.log("Total chunks:", chunksWithEmbeddings.length);
  console.log(
    "Embedding dimensions:",
    chunksWithEmbeddings[0]?.embedding.length
  );
  await parser.destroy();

  console.log("Received file:", file);

  return NextResponse.json({
    message: "PDF received successfully!",
    filename: file.name,
    size: file.size,
    pageCount: pages.length,
    chunkCount: allChunks.length,
  });
}