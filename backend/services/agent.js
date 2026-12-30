const MODELS = () => [process.env.GEMINI_MODEL || "gemini-3.8-flash", process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash-lite"];

export const validate = (n, opts = {}) => {
  const errors = [];
  const list = (v) => Array.isArray(v) && v.length > 0 && v.every((x) => typeof x === "string");
  if (!n || typeof n !== "object") return ["response is not a JSON object"];
  if (opts.pages && n.notCovered === true) return [];
  if (typeof n.notes !== "string" || n.notes.length < (opts.revisionMode ? 80 : 300)) errors.push("notes missing or too short");
  if (!["⭐", "⭐⭐", "⭐⭐⭐"].every((k) => list(n.subTopics?.[k]))) errors.push("all three subTopics lists are required");
  if (!list(n.revisionPoints)) errors.push("revisionPoints missing");
  if (!list(n.questions?.short) || !list(n.questions?.long)) errors.push("short and long questions required");
  if (opts.includeDiagram && !n.diagram?.data?.startsWith("graph")) errors.push("diagram.data must start with graph TD");
  if (opts.includeChart && !(n.charts?.length && n.charts.every((c) => c.data?.every((d) => Number.isFinite(d.value))))) errors.push("charts need numeric data");
  if (opts.pages) {
    const cited = [...String(n.notes).matchAll(/\[p\.\s*(\d+)\]/g)].map((m) => Number(m[1]));
    if (!cited.length || cited.some((p) => !opts.pages.includes(p))) errors.push(`cite only these pages as [p.N]: ${opts.pages.join(", ")}`);
  }
  return errors;
};

const callGemini = async (model, prompt) => {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json" } }),
    signal: AbortSignal.timeout(90_000),
  });
  if (!res.ok) throw new Error(`${model} returned ${res.status}`);
  return res.json();
};

// generate -> check -> retry with feedback; the last attempt uses the fallback model
export const generateChecked = async (prompt, opts, call = callGemini) => {
  const [main, fallback] = MODELS();
  const attempts = [];
  let feedback = "";
  for (const model of [main, main, fallback]) {
    const started = Date.now();
    const a = { model, inputTokens: 0, outputTokens: 0, errors: [] };
    attempts.push(a);
    try {
      const data = await call(model, prompt + feedback);
      const u = data.usageMetadata || {};
      a.inputTokens = u.promptTokenCount || 0;
      a.outputTokens = (u.candidatesTokenCount || 0) + (u.thoughtsTokenCount || 0);
      const text = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("");
      const notes = JSON.parse(text);
      a.errors = validate(notes, opts);
      if (!a.errors.length) return { notes, attempts };
      feedback = `\nYour previous answer failed these checks, fix them: ${a.errors.join("; ")}`;
    } catch (e) {
      a.errors = [e.message];
      if (e.message.includes("503")) await new Promise((r) => setTimeout(r, 2000));
    } finally {
      a.latencyMs = Date.now() - started;
    }
  }
  throw Object.assign(new Error("Could not generate good notes. Please try again."), { attempts });
};
