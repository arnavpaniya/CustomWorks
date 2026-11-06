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
  const ext = path.extname(localFilePath);
  const basename = path.basename(localFilePath, ext);
  const randomHash = crypto.randomBytes(16).toString('hex');
  const securePublicId = `${basename}-${randomHash}`;

  if (!process.env.CLOUDINARY_URL) {
    try {
      const targetDir = path.join(__dirname, '../uploads', folder);
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }
      const targetFile = path.join(targetDir, `${securePublicId}${ext}`);
      fs.copyFileSync(localFilePath, targetFile);

      // Persist to Neon Postgres DB for resilience across container restarts and deploys
      try {
        const store = require('../store');
        const buffer = fs.readFileSync(localFilePath);
        const mimeTypes = {
          '.jpg': 'image/jpeg',
          '.jpeg': 'image/jpeg',
          '.png': 'image/png',
          '.webp': 'image/webp',
          '.gif': 'image/gif',
          '.svg': 'image/svg+xml',
          '.pdf': 'application/pdf',
          '.zip': 'application/zip',
          '.psd': 'image/vnd.adobe.photoshop'
        };
        const mimeType = mimeTypes[ext.toLowerCase()] || 'application/octet-stream';
        await store.saveUploadedFile({
          id: `/uploads/${folder}/${securePublicId}${ext}`,
          folder,
          filename: `${securePublicId}${ext}`,
          originalName: path.basename(localFilePath),
          mimeType,
          buffer,
          sizeBytes: buffer.length
        });
      } catch (dbErr) {
        console.error('Failed to persist uploaded file to DB (continuing with local file):', dbErr);
      }

      return `/uploads/${folder}/${securePublicId}${ext}`;
    } catch (localErr) {
      console.error('Local disk fallback upload failed:', localErr);
      return null;
    }
  }

  try {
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

