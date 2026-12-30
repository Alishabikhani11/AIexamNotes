import express from "express"
import isAuth from "../middleware/isAuth.js"
import rateLimit from "../middleware/rateLimit.js"
import Document from "../models/document.model.js"
import { readPdf, chunkPages, embed } from "../services/rag.js"

const router = express.Router()

router.post("/", isAuth, rateLimit, express.raw({ type: "application/pdf", limit: "5mb" }), async (req, res) => {
  try {
    if (!Buffer.isBuffer(req.body) || req.body.subarray(0, 5).toString() !== "%PDF-") {
      return res.status(400).json({ message: "Upload a PDF file" })
    }
    const chunks = chunkPages(await readPdf(req.body))
    if (!chunks.length) return res.status(400).json({ message: "No text found. Scanned PDFs are not supported" })
    if (chunks.length > 200) return res.status(400).json({ message: "PDF has too much text" })
    const vectors = await embed(chunks.map((c) => c.text))
    const doc = await Document.create({ user: req.userId, name: String(req.query.name || "PDF").slice(0, 100), chunks: chunks.map((c, i) => ({ ...c, vector: vectors[i] })) })
    res.json({ documentId: doc._id, name: doc.name })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Could not process this PDF" })
  }
})

export default router
