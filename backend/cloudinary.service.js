import { v2 as cloudinary } from 'cloudinary';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

/**
 * Uploads an image from a URL to Cloudinary.
 * @param {string} url - The image URL to upload.
 * @param {string} folder - The folder to store the image in.
 * @returns {Promise<string>} - The Cloudinary URL of the uploaded image.
 */
export const uploadImage = async (url, folder = 'storyforge/scenes') => {
    try {
        const response = await cloudinary.uploader.upload(url, {
            folder,
            resource_type: 'image'
        });
        return response.secure_url;
    } catch (error) {
        console.error('Cloudinary upload error:', error);
        return url; // Fallback to original URL
    }
};

/**
 * Uploads a text-to-speech audio stream (simulated) or buffer to Cloudinary.
 * @param {Buffer} buffer - The audio buffer.
 * @param {string} folder - The folder to store the audio in.
 * @returns {Promise<string>} - The Cloudinary URL of the uploaded audio.
 */
export const uploadAudio = async (buffer, folder = 'storyforge/dialogues') => {
    return new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream({
            folder,
            resource_type: 'video' // Cloudinary uses resource_type 'video' for audio
        }, (error, result) => {
            if (error) {
                console.error('Cloudinary audio upload error:', error);
                reject(error);
            } else {
                resolve(result.secure_url);
            }
        }).end(buffer);
    });
};
