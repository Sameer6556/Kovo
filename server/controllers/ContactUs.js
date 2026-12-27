const { contactUsEmail } = require("../mail/templates/contactFormRes")
const mailSender = require("../utils/mailSender")
const escapeHtml = require("../utils/escapeHtml")

exports.contactUsController = async (req, res) => {
  const { email, firstname, lastname, message, phoneNo, countrycode } = req.body
  try {
    // Send it to us first, or nobody ever reads it
    if (process.env.MAIL_USER) {
      await mailSender(
        process.env.MAIL_USER,
        "New message from the contact form",
        `<p>Name: ${escapeHtml(firstname)} ${escapeHtml(lastname)}</p>
        <p>Email: ${escapeHtml(email)}</p>
        <p>Phone: ${escapeHtml(phoneNo)}</p>
        <p>Message: ${escapeHtml(message)}</p>`
      )
    }

    await mailSender(
      email,
      "Your Data send successfully",
      contactUsEmail(email, firstname, lastname, message, phoneNo, countrycode)
    )
    return res.json({
      success: true,
      message: "Email send successfully",
    })
  } catch (error) {
    console.log("Error", error)
    console.log("Error message :", error.message)
    return res.json({
      success: false,
      message: "Something went wrong...",
    })
  }
}
