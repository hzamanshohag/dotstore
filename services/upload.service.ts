
import cloudinary from "@/lib/cloudinary";

export async function uploadImage(
  file: File,
  folder = "dotstore/users/avatars"
) {
  try {
    if (!file || file.size === 0) {
      throw new Error("No image file provided.");
    }

    if (!file.type.startsWith("image/")) {
      throw new Error("Only image files are allowed.");
    }

    const maxSize = 5 * 1024 * 1024;

    if (file.size > maxSize) {
      throw new Error("Image size must be less than 5MB.");
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    return await new Promise<{
      url: string;
      publicId: string;
    }>((resolve, reject) => {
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
          if (error) return reject(error);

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
    throw error;
  }
}
