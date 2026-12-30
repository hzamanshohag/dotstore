
import "server-only";

import { Buffer } from "node:buffer";
import cloudinary from "@/lib/cloudinary";

export interface UploadedImage {
  url: string;
  publicId: string;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;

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
    // Validate Cloudinary environment variables.
    const requiredEnv = [
      "CLOUDINARY_CLOUD_NAME",
      "CLOUDINARY_API_KEY",
      "CLOUDINARY_API_SECRET",
    ];

    const missingEnv = requiredEnv.filter(
      (key) => !process.env[key]?.trim()
    );

    if (missingEnv.length > 0) {
      throw new Error(
        `Missing Cloudinary environment variables: ${missingEnv.join(", ")}`
      );
    }

    // Validate file.
    if (!file || file.size === 0) {
      throw new Error("No image file provided.");
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      throw new Error(
        `Unsupported image type: ${file.type}`
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new Error("Image size must be less than 5MB.");
    }

    // Convert File to Buffer.
    const buffer = Buffer.from(await file.arrayBuffer());

    if (!buffer.length) {
      throw new Error("Image buffer is empty.");
    }

    // Upload to Cloudinary.
    const uploadedImage = await new Promise<UploadedImage>(
      (resolve, reject) => {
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
              console.error("CLOUDINARY CALLBACK ERROR:", {
                message: error.message,
                name: error.name,
                http_code: error.http_code,
              });

              reject(
                new Error(
                  error.message || "Cloudinary upload failed."
                )
              );

              return;
            }

            if (!result?.secure_url || !result.public_id) {
              reject(
                new Error("Invalid Cloudinary response.")
              );

              return;
            }

            resolve({
              url: result.secure_url,
              publicId: result.public_id,
            });
          }
        );

        uploadStream.on("error", (error) => {
          console.error("CLOUDINARY STREAM ERROR:", error);
          reject(error);
        });

        uploadStream.end(buffer);
      }
    );

    return uploadedImage;
  } catch (error: unknown) {
    console.error("IMAGE UPLOAD ERROR:", error);

    throw error instanceof Error
      ? error
      : new Error("Image upload failed.");
  }
}
