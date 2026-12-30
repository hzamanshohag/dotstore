
import "server-only";

import cloudinary from "@/lib/cloudinary";

export interface UploadedImage {
  url: string;
  publicId: string;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

export async function uploadImage(
  file: File,
  folder = "dotstore/uploads"
): Promise<UploadedImage> {
  try {
    // Validate file
    if (!file || file.size === 0) {
      throw new Error("No image file provided.");
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      throw new Error(
        "Only JPEG, PNG, WEBP and AVIF images are allowed."
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new Error("Image size must be less than 5MB.");
    }

    // Convert file to Buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Upload to Cloudinary
    return await new Promise<UploadedImage>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: "image",
          transformation: [
            {
              width: 500,
              height: 500,
              crop: "fill",
              gravity: "auto",
            },
          ],
        },
        (error, result) => {
          if (error) {
            return reject(error);
          }

          if (!result?.secure_url || !result.public_id) {
            return reject(
              new Error("Invalid Cloudinary response.")
            );
          }

          resolve({
            url: result.secure_url,
            publicId: result.public_id,
          });
        }
      );

      uploadStream.on("error", reject);
      uploadStream.end(buffer);
    });
  } catch (error) {
    console.error("IMAGE UPLOAD ERROR:", error);

    throw error instanceof Error
      ? error
      : new Error("Image upload failed.");
  }
}
