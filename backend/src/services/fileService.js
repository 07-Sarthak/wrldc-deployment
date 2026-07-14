const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { FILE_UPLOAD } = require('../utils/constants');
const logger = require('../utils/logger');

// Create uploads directory if it doesn't exist
const uploadsPath = process.env.UPLOADS_PATH || './uploads';
if (!fs.existsSync(uploadsPath)) {
    fs.mkdirSync(uploadsPath, { recursive: true });
}

// Configure multer storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsPath);
    },
    filename: (req, file, cb) => {
        // Generate UUID filename to prevent collisions
        const ext = path.extname(file.originalname);
        const filename = `${uuidv4()}${ext}`;
        cb(null, filename);
    },
});

// File filter to validate file types
const fileFilter = (req, file, cb) => {
    // Check MIME type
    if (!FILE_UPLOAD.ALLOWED_TYPES.includes(file.mimetype)) {
        return cb(new Error('Invalid file type. Only PNG, JPG, JPEG, and PDF files are allowed.'), false);
    }

    // Check file extension
    const ext = path.extname(file.originalname).toLowerCase();
    if (!FILE_UPLOAD.ALLOWED_EXTENSIONS.includes(ext)) {
        return cb(new Error('Invalid file extension.'), false);
    }

    cb(null, true);
};

// Create multer upload instance
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: FILE_UPLOAD.MAX_SIZE, // 5MB
        files: FILE_UPLOAD.MAX_COUNT, // Max 3 files
    },
});

/**
 * File Service
 * Handles file upload, validation, and retrieval
 */
class FileService {
    /**
     * Get multer middleware for file uploads
     * @param {string} fieldName - Form field name (default: 'files')
     */
    getUploadMiddleware(fieldName = 'files') {
        return upload.array(fieldName, FILE_UPLOAD.MAX_COUNT);
    }

    /**
     * Delete file from filesystem
     * @param {string} filename - Stored filename (UUID)
     */
    async deleteFile(filename) {
        try {
            const filePath = path.join(uploadsPath, filename);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
                logger.info('File deleted', { filename });
                return true;
            }
            return false;
        } catch (error) {
            logger.error('Failed to delete file:', { filename, error: error.message });
            return false;
        }
    }

    /**
     * Get file path for download
     * @param {string} filename - Stored filename (UUID)
     */
    getFilePath(filename) {
        return path.join(uploadsPath, filename);
    }

    /**
     * Check if file exists
     * @param {string} filename - Stored filename (UUID)
     */
    fileExists(filename) {
        const filePath = path.join(uploadsPath, filename);
        return fs.existsSync(filePath);
    }

    /**
     * Validate uploaded files
     * @param {Array} files - Array of uploaded files from multer
     */
    validateFiles(files) {
        if (!files || files.length === 0) {
            return { valid: true, files: [] };
        }

        if (files.length > FILE_UPLOAD.MAX_COUNT) {
            return {
                valid: false,
                error: `Maximum ${FILE_UPLOAD.MAX_COUNT} files allowed`,
            };
        }

        for (const file of files) {
            if (file.size > FILE_UPLOAD.MAX_SIZE) {
                return {
                    valid: false,
                    error: `File ${file.originalname} exceeds maximum size of 5MB`,
                };
            }
        }

        return { valid: true, files };
    }
}

module.exports = new FileService();
