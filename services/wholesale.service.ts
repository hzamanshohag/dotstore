import User from "@/models/User";
import { avatarUploadImage } from "@/services/avatarUpload.service";
import { CreateUserInput } from "@/types/user";
import bcrypt from "bcryptjs";

const DEFAULT_AVATAR =
  "https://i.ibb.co.com/ttdtFnR/default-avatar.png";



// CREATE WHOLESALE ACCOUNT
export async function createWholesale(
  data: CreateUserInput,
  avatarFile?: File
) {
  // Use default password if not provided
  const password = data.password || "user123";

  const hashedPassword = await bcrypt.hash(password, 12);

  let avatarUrl = DEFAULT_AVATAR;

  // Upload avatar to Cloudinary
  if (avatarFile && avatarFile.size > 0) {
    const uploadedImage = await avatarUploadImage(avatarFile);
    avatarUrl = uploadedImage.url;
  }

  const user = await User.create({
    name: data.name,
    email: data.email?.trim().toLowerCase() || undefined,
    password: hashedPassword,
    phone: data.phone,
    deliveryAddress: data.deliveryAddress,
    avatar: avatarUrl,
    role: "wholesale",
    status: "pending",
  });

  const { password: _, ...userWithoutPassword } = user.toObject();

  return userWithoutPassword;
}
