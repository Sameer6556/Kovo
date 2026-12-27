const rateLimit = require("express-rate-limit")

// Stops things like {"$ne": null} being sent where an id or email should be
const hasOperator = (value) =>
  value !== null &&
  typeof value === "object" &&
  Object.entries(value).some(
    ([key, inner]) => key.startsWith("$") || hasOperator(inner)
  )

exports.blockOperators = (req, res, next) => {
  if (hasOperator(req.body)) {
    return res.status(400).json({ success: false, message: "Invalid request" })
  }
  next()
}

// Counts tries per email. Behind Render's proxy everyone can have the same ip
exports.limitByEmail = (max) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    // The User model trims emails, so " a@b.com" has to count as "a@b.com" here too
    keyGenerator: (req) => String(req.body.email).trim().toLowerCase(),
    message: {
      success: false,
      message: "Too many tries. Please wait 15 minutes.",
    },
  })
