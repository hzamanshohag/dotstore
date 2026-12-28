
import cloudinary from "@/lib/cloudinary";

export async function avatarUploadImage(file: File) {
  try {
    if (!file || file.size === 0) {
      throw new Error("No image file provided.");
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    return await new Promise<{
      url: string;
      publicId: string;
    }>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "dotstore/users/avatars",
          resource_type: "image",
          transformation: [
            {
              width: 500,
              height: 500,
              crop: "fill",
              gravity: "face",
            },
          ],
        },
        (error, result) => {
          if (error) {
            console.error("CLOUDINARY UPLOAD ERROR:", error);
            reject(error);
            return;
          }

          if (!result) {
            reject(new Error("Cloudinary returned an empty result."));
            return;
          }

          if (!result.secure_url || !result.public_id) {
            reject(new Error("Cloudinary response is missing image details."));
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
    });
  } catch (error) {
    console.error("AVATAR UPLOAD SERVICE ERROR:", error);
    throw error;
  }
}
