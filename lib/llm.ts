export async function generateAnswer(prompt: string) {
  const response = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "qwen2.5:3b",
      prompt: prompt,
      stream: false,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to generate answer from Ollama");
  }

  const data = await response.json();

  return data.response;
}