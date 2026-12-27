const cloudinary = require("cloudinary").v2

// Cloudinary refuses the file if it isn't really an image
exports.uploadImageToCloudinary = async (file, folder, height, quality) => {
  const options = { folder, resource_type: "image" }
  if (height) {
    options.height = height
  }
  if (quality) {
    options.quality = quality
  }
  return await cloudinary.uploader.upload(file.tempFilePath, options)
}

// The same for lectures
exports.uploadVideoToCloudinary = async (file, folder) => {
  const options = { folder, resource_type: "video" }
  return await cloudinary.uploader.upload(file.tempFilePath, options)
}
