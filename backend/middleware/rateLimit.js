// in-memory: fine for one server instance
const hits = new Map()
export default (req, res, next) => {
  const now = Date.now()
  const recent = (hits.get(req.userId) || []).filter((t) => now - t < 3600_000)
  if (recent.length >= 10) return res.status(429).json({ message: "Limit is 10 generations per hour" })
  hits.set(req.userId, [...recent, now])
  next()
}
