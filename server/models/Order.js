const mongoose = require("mongoose")

// What a student is paying for. Saved when the Razorpay order is made
const orderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "user",
  },
  courses: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
    },
  ],
  amount: { type: Number }, // in paise
  paymentId: { type: String }, // set once it's paid
  createdAt: { type: Date, default: Date.now },
})

module.exports = mongoose.model("Order", orderSchema)
