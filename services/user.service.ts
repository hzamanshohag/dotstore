
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { CreateUserInput, UpdateUserInput } from "@/types/user";
import { avatarUploadImage } from "@/services/avatarUpload.service";

// GET ALL USERS
export async function getUsers() {
  return User.find()
    .select("-password")
    .sort({ createdAt: -1 })
    // .populate({
    //   path: "orders",
    //   select:
    //     "orderNumber userId products totalAmount paymentType paymentStatus status deliveryAddress createdAt",
    // })
    .lean();
}

// // GET SINGLE USER
// export async function getUserById(id: string) {
//   return User.findById(id)
//     .select("-password")
//     .populate({
//       path: "orders",
//       select:
//         "orderNumber userId products totalAmount paymentType paymentStatus status deliveryAddress createdAt",
//     })
//     .lean();
// }
export async function getUserById(id: string) {
  return User.findById(id)
    .select("-password")
    .lean();
}


const DEFAULT_AVATAR =
  "https://i.ibb.co.com/ttdtFnR/default-avatar.png";


// CREATE USER
export async function createUser(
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
    role: "user",
  });

  const { password: _, ...userWithoutPassword } = user.toObject();

  return userWithoutPassword;
}



// UPDATE USER
export async function updateUser(
  id: string,
  data: UpdateUserInput
) {
  const updateData: Record<string, unknown> = {
    ...data,
  };

  if (data.password) {
    updateData.password = await bcrypt.hash(data.password, 12);
  }

  if (data.email !== undefined) {
    updateData.email = data.email.trim() || undefined;
  }

  return User.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  })
    .select("-password")
    // .populate({
    //   path: "orders",
    //   select:
    //     "orderNumber userId products totalAmount paymentType paymentStatus status deliveryAddress createdAt",
    // })
    .lean();
}

// DELETE USER
export async function deleteUser(id: string) {
  return User.findByIdAndDelete(id);
}

// CHANGE PASSWORD
export async function changeUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
) {
  // Find user with password
  const user = await User.findById(userId).select("+password");

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  // Verify current password
  const isPasswordValid = await bcrypt.compare(
    currentPassword,
    user.password
  );

  if (!isPasswordValid) {
    throw new Error("INVALID_CURRENT_PASSWORD");
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 12);

  // Update password
  user.password = hashedPassword;

  await user.save();

  return {
    message: "Password changed successfully",
  };
}

 // login
export async function loginUser(
  identifier: string,
  password: string
) {
  const normalizedIdentifier = identifier.trim();

  const user = await User.findOne({
    $or: [
      { phone: normalizedIdentifier },
      { email: normalizedIdentifier.toLowerCase() },
    ],
  }).select("+password");

  if (!user) {
    throw new Error("INVALID_CREDENTIALS");
  }

  if (user.status !== "active") {
    throw new Error("ACCOUNT_INACTIVE");
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordValid) {
    throw new Error("INVALID_CREDENTIALS");
  }

  return {
    _id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    avatar: user.avatar,
    deliveryAddress: user.deliveryAddress,
    isEmailVerified: user.isEmailVerified,
    isPhoneVerified: user.isPhoneVerified,
    status: user.status,
  };
}
