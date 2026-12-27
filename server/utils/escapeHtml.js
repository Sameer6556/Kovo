// So what people type shows up as plain text in an email, not as html
const escapeHtml = (text) =>
  String(text ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

module.exports = escapeHtml
