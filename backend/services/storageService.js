const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Configure Cloudinary if CLOUDINARY_URL is present
if (process.env.CLOUDINARY_URL) {
  cloudinary.config({
    secure: true
  });
  console.log('Cloudinary storage service initialized (Secure URLs enabled).');
} else {
  console.log('Cloudinary not configured. Falling back to local disk storage.');
}

/**
 * Uploads a local file to Cloudinary if configured.
 * Generates an unguessable public ID to ensure security/privacy of client files.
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
    const ext = path.extname(localFilePath);
    const basename = path.basename(localFilePath, ext);
    // Generate a 16-character random hex string to append to the filename.
    // This creates an unguessable "token" URL (Capability URL) to prevent sequential file scraping/guessing.
    const randomHash = crypto.randomBytes(16).toString('hex');
    const securePublicId = `${basename}-${randomHash}`;

    const result = await cloudinary.uploader.upload(localFilePath, {
      folder: folder,
      public_id: securePublicId,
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

