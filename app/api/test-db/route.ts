import { supabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function GET() {
  const { data, error } = await supabase
    .from("document_chunks")
    .select("id")
    .limit(1);

  if (error) {
    return NextResponse.json(
      { message: "Database connection failed", error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    message: "Supabase connected successfully!",
    data,
  });
}