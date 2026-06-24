const cloudinary = require('cloudinary').v2;
const fs = require('fs');

// Configure Cloudinary if CLOUDINARY_URL is present
if (process.env.CLOUDINARY_URL) {
  console.log('Cloudinary storage service initialized.');
} else {
  console.log('Cloudinary not configured. Falling back to local disk storage.');
}

/**
 * Uploads a local file to Cloudinary if configured.
 * @param {string} localFilePath Path to the local file.
 * @param {string} folder Folder name in Cloudinary.
 * @param {string} [resourceType='auto'] Resource type ('image', 'raw', 'auto').
 * @returns {Promise<string|null>} The secure URL of the uploaded file, or null if Cloudinary is not configured or upload fails.
 */
async function uploadToCloud(localFilePath, folder, resourceType = 'auto') {
  if (!process.env.CLOUDINARY_URL) {
    return null;
  }

  try {
    const result = await cloudinary.uploader.upload(localFilePath, {
      folder: folder,
      resource_type: resourceType,
    });

    // Clean up local temp file after successful upload
    try {
      if (fs.existsSync(localFilePath)) {
        fs.unlinkSync(localFilePath);
      }
    } catch (cleanupErr) {
      console.error('Failed to clean up local temp file:', cleanupErr);
    }

    return result.secure_url;
  } catch (err) {
    console.error('Cloudinary upload failed:', err);
    return null;
  }
}

module.exports = {
  uploadToCloud
};
