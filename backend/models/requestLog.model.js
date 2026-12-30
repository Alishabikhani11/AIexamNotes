import mongoose from "mongoose"

const schema = new mongoose.Schema({
  user: mongoose.Schema.Types.ObjectId,
  ok: Boolean,
  latencyMs: Number,
  costUsd: Number,
  attempts: mongoose.Schema.Types.Mixed,
}, { timestamps: true })

export default mongoose.model("RequestLog", schema)
