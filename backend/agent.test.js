import test from "node:test"
import assert from "node:assert"
import { generateChecked } from "./services/agent.js"

const good = { notes: "x".repeat(400), subTopics: { "⭐": ["a"], "⭐⭐": ["b"], "⭐⭐⭐": ["c"] }, revisionPoints: ["r"], questions: { short: ["s"], long: ["l"] } }
const reply = (o) => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(o) }] } }] })

test("retries bad output, then uses the fallback model", async () => {
  const replies = [reply({}), reply({}), reply(good)]
  const { attempts } = await generateChecked("p", {}, async () => replies.shift())
  assert.equal(attempts.length, 3)
  assert.notEqual(attempts[0].model, attempts[2].model)
})

test("fails after three attempts", async () => {
  await assert.rejects(generateChecked("p", {}, async () => { throw new Error("down") }))
})
