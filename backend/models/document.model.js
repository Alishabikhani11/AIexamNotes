import mongoose from "mongoose"

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, required: true },
  name: String,
  chunks: [{ _id: false, page: Number, text: String, vector: [Number] }],
}, { timestamps: true })

export default mongoose.model("Document", schema)
