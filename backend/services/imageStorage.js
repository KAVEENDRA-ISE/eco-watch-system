const streamifier = require('streamifier');
const cloudinary = require('../config/cloudinary');

const uploadImage = (buffer, originalName) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: 'eco-watch/citizen-science',
                resource_type: 'image',
                use_filename: true,
                unique_filename: true,
                context: {
                    original_filename: originalName || 'citizen-photo',
                },
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        );

        streamifier
            .createReadStream(buffer)
            .pipe(uploadStream);
    });
};

module.exports = {
    uploadImage,
};