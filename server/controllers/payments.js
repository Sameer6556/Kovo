const { instance } = require("../config/razorpay")
const Course = require("../models/Course")
const crypto = require("crypto")
const User = require("../models/User")
const mailSender = require("../utils/mailSender")
const mongoose = require("mongoose")
const {
  courseEnrollmentEmail,
} = require("../mail/templates/courseEnrollmentEmail")
const { paymentSuccessEmail } = require("../mail/templates/paymentSuccessEmail")
const CourseProgress = require("../models/CourseProgress")
const Order = require("../models/Order")

// Capture the payment and initiate the Razorpay order
exports.capturePayment = async (req, res) => {
  const { courses } = req.body
  const userId = req.user.id
  if (!Array.isArray(courses) || courses.length === 0) {
    return res.json({ success: false, message: "Please Provide Course ID" })
  }

  let total_amount = 0

  for (const course_id of courses) {
    let course
    try {
      // Find the course by its ID
      course = await Course.findById(course_id)

      // If the course is not found or still a draft, return an error
      if (course?.status !== "Published") {
        return res
          .status(200)
          .json({ success: false, message: "Could not find the Course" })
      }

      // Check if the user is already enrolled in the course
      const uid = new mongoose.Types.ObjectId(userId)
      if (course.studentsEnroled.includes(uid)) {
        return res
          .status(200)
          .json({ success: false, message: "Student is already Enrolled" })
      }

      // Add the price of the course to the total amount
      total_amount += course.price
    } catch (error) {
      console.log(error)
      return res.status(500).json({ success: false, message: error.message })
    }
  }

  // Razorpay only takes whole paise, and 19.99 * 100 is 1998.9999999999998
  const amount = Math.round(total_amount * 100)

  const options = {
    amount,
    currency: "INR",
    receipt: Math.random(Date.now()).toString(),
  }

  try {
    // There's nothing to pay for free courses, and Razorpay refuses an amount of 0
    if (amount === 0) {
      await enrollStudents(courses, userId)
      return res.json({ success: true, free: true, message: "Enrolled" })
    }

    // Initiate the payment using Razorpay
    const paymentResponse = await instance.orders.create(options)
    // Remember what this order is for, so we don't have to trust the browser later
    await Order.create({ orderId: paymentResponse.id, user: userId, courses })
    res.json({
      success: true,
      data: paymentResponse,
    })
  } catch (error) {
    console.log(error)
    res
      .status(500)
      .json({ success: false, message: "Could not initiate order." })
  }
}

// verify the payment
exports.verifyPayment = async (req, res) => {
  const razorpay_order_id = req.body?.razorpay_order_id
  const razorpay_payment_id = req.body?.razorpay_payment_id
  const razorpay_signature = req.body?.razorpay_signature

  const userId = req.user.id

  if (
    !razorpay_order_id ||
    !razorpay_payment_id ||
    !razorpay_signature ||
    !userId
  ) {
    return res.status(200).json({ success: false, message: "Payment Failed" })
  }

  let body = razorpay_order_id + "|" + razorpay_payment_id

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_SECRET)
    .update(body.toString())
    .digest("hex")

  if (expectedSignature !== razorpay_signature) {
    return res.status(200).json({ success: false, message: "Payment Failed" })
  }

  try {
    // Go by the order we saved, not by what the browser says was bought
    const order = await Order.findOne({
      orderId: razorpay_order_id,
      user: userId,
    })
    if (!order) {
      return res.status(200).json({ success: false, message: "Payment Failed" })
    }

    await enrollStudents(order.courses, userId)
    return res.status(200).json({ success: true, message: "Payment Verified" })
  } catch (error) {
    console.log(error)
    return res
      .status(500)
      .json({ success: false, message: "Could not enroll you in the course" })
  }
}

// Send Payment Success Email
exports.sendPaymentSuccessEmail = async (req, res) => {
  const { orderId, paymentId, amount } = req.body

  const userId = req.user.id

  if (!orderId || !paymentId || !amount || !userId) {
    return res
      .status(400)
      .json({ success: false, message: "Please provide all the details" })
  }

  try {
    const enrolledStudent = await User.findById(userId)

    await mailSender(
      enrolledStudent.email,
      `Payment Received`,
      paymentSuccessEmail(
        `${enrolledStudent.firstName} ${enrolledStudent.lastName}`,
        amount / 100,
        orderId,
        paymentId
      )
    )
    return res.status(200).json({ success: true, message: "Email sent" })
  } catch (error) {
    console.log("error in sending mail", error)
    return res
      .status(400)
      .json({ success: false, message: "Could not send email" })
  }
}

// enroll the student in the courses
const enrollStudents = async (courses, userId) => {
  for (const courseId of courses) {
    // Find the course and enroll the student, unless they're already in it
    const enrolledCourse = await Course.findOneAndUpdate(
      { _id: courseId, studentsEnroled: { $ne: userId } },
      { $push: { studentsEnroled: userId } },
      { new: true }
    )
    if (!enrolledCourse) continue

    const courseProgress = await CourseProgress.create({
      courseID: courseId,
      userId: userId,
      completedVideos: [],
    })
    // Find the student and add the course to their list of enrolled courses
    const enrolledStudent = await User.findByIdAndUpdate(
      userId,
      {
        $push: {
          courses: courseId,
          courseProgress: courseProgress._id,
        },
      },
      { new: true }
    )

    // They're enrolled by now, so a failed email shouldn't stop the rest
    try {
      await mailSender(
        enrolledStudent.email,
        `Successfully Enrolled into ${enrolledCourse.courseName}`,
        courseEnrollmentEmail(
          enrolledCourse.courseName,
          `${enrolledStudent.firstName} ${enrolledStudent.lastName}`
        )
      )
    } catch (error) {
      console.log("Could not send the enrollment email", error.message)
    }
  }
}
