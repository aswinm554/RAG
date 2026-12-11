export function chunkText(text: string) {
  const words = text.split(/\s+/);

  const chunks = [];

  const chunkSize = 400;
  const overlap = 50;

  for (let i = 0; i < words.length; i += chunkSize - overlap) {
    const chunk = words.slice(i, i + chunkSize).join(" ");

    chunks.push(chunk);
  }

  return chunks;
}
