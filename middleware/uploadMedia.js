const multer = require('multer');
const path = require('path');
const fs = require('fs');

function makeUploader(subfolder) {
    const uploadDir = path.join(__dirname, '..', 'public', 'uploads', subfolder);
    if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
    }

    const storage = multer.diskStorage({
        destination: (req, file, cb) => cb(null, uploadDir),
        filename: (req, file, cb) => {
            const ext = path.extname(file.originalname) || '';
            const unique = `${subfolder}_${Date.now()}_${Math.round(Math.random() * 1e9)}${ext}`;
            cb(null, unique);
        }
    });

    const fileFilter = (req, file, cb) => {
        if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
            cb(null, true);
        } else {
            cb(new Error('Seuls les fichiers image ou vidéo sont autorisés.'));
        }
    };

    return multer({
        storage,
        fileFilter,
        limits: { fileSize: 50 * 1024 * 1024 } // 50 Mo max (vidéos courtes / reels)
    });
}

// Détermine si un fichier uploadé est une image ou une vidéo à partir de son mimetype
function mediaTypeFromMimetype(mimetype) {
    return mimetype && mimetype.startsWith('video/') ? 'video' : 'image';
}

module.exports = { makeUploader, mediaTypeFromMimetype };
