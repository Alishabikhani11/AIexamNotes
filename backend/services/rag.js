import { extractText, getDocumentProxy } from "unpdf"

export const chunkPages = (pages, size = 1500, overlap = 200) =>
  pages.flatMap((text, i) => {
    const clean = text.replace(/\s+/g, " ").trim(), out = []
    for (let s = 0; s < clean.length; s += size - overlap) out.push({ page: i + 1, text: clean.slice(s, s + size) })
    return out
  })

export const readPdf = async (buffer) => {
  const pdf = await getDocumentProxy(new Uint8Array(buffer))
  if (pdf.numPages > 100) throw new Error("PDF has more than 100 pages")
  return (await extractText(pdf, { mergePages: false })).text
}

export const embed = async (texts) => {
  const model = `models/${process.env.GEMINI_EMBED_MODEL || "gemini-embedding-2"}`
  const vectors = []
  for (let i = 0; i < texts.length; i += 100) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/${model}:batchEmbedContents`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({ requests: texts.slice(i, i + 100).map((text) => ({ model, content: { parts: [{ text }] }, outputDimensionality: 768 })) }),
      signal: AbortSignal.timeout(60_000),
    })
    if (!res.ok) throw new Error(`Embedding failed: ${res.status}`)
    vectors.push(...(await res.json()).embeddings.map((e) => e.values))
  }
  return vectors
}

const cosine = (a, b) => {
  let dot = 0, x = 0, y = 0
  a.forEach((v, i) => { dot += v * b[i]; x += v * v; y += b[i] * b[i] })
  return dot / (Math.sqrt(x * y) || 1)
}

export const retrieve = async (chunks, query, k = 8) => {
  const [q] = await embed([query])
  return [...chunks].sort((a, b) => cosine(b.vector, q) - cosine(a.vector, q)).slice(0, k)
}
