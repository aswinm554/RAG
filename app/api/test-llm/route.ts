
import { generateAnswer } from "@/lib/llm";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const answer = await generateAnswer(
      "Explain what Retrieval-Augmented Generation (RAG) means in two simple sentences."
    );

    return NextResponse.json({
      message: "Gemini answer generation successful!",
      answer,
    });
  } catch (error) {
    console.error("Gemini test error:", error);

    return NextResponse.json(
      { error: "Gemini answer generation failed." },
      { status: 500 }
    );
  }
}
