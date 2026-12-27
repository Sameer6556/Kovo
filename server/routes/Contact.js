const express = require("express")
const router = express.Router()
const { contactUsController } = require("../controllers/ContactUs")
const { limitByEmail } = require("../middleware/security")

router.post("/contact", limitByEmail(5), contactUsController)

module.exports = router
