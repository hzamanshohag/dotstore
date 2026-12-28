import User from "@/models/User";
import bcrypt from "bcryptjs";
import { CreateUserInput, UpdateUserInput } from "@/types/user";
import { avatarUploadImage } from "@/services/avatarUpload.service";
import mongoose from "mongoose";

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

export async function updateUser(
  id: string,
  data: UpdateUserInput,
  avatarFile?: File
) {
  try {
    // Find existing user
    const existingUser = await User.findById(id).select(
      "email phone"
    );

    if (!existingUser) {
      return null;
    }

    // Prepare update data
    const updateData: Record<string, unknown> = {
      ...data,
    };

    // ========================================
    // PASSWORD HASHING
    // ========================================

    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 12);
    }

    // ========================================
    // NORMALIZE EMAIL
    // ========================================

    if (data.email !== undefined) {
      const normalizedEmail = data.email.trim().toLowerCase();

      updateData.email = normalizedEmail || undefined;

      if (existingUser.email !== normalizedEmail) {
        updateData.isEmailVerified = false;
      }
    }

    // ========================================
    // NORMALIZE PHONE
    // ========================================

    if (data.phone !== undefined) {
      const normalizedPhone = data.phone.trim();

      updateData.phone = normalizedPhone;

      if (existingUser.phone !== normalizedPhone) {
        updateData.isPhoneVerified = false;
      }
    }

    // ========================================
    // CLOUDINARY AVATAR UPLOAD
    // ========================================

    if (avatarFile && avatarFile.size > 0) {
      console.log("STARTING CLOUDINARY AVATAR UPLOAD...");

      const uploadedImage = await avatarUploadImage(avatarFile);

      updateData.avatar = uploadedImage.url;

      console.log("CLOUDINARY UPLOAD SUCCESS:", uploadedImage.publicId);
    }

    // ========================================
    // UPDATE MONGODB
    // ========================================

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    )
      .select("-password")
      .lean();

    if (!updatedUser) {
      return null;
    }

    console.log("USER UPDATED SUCCESSFULLY:", id);

    return updatedUser;

  } catch (error) {
    console.error("UPDATE USER SERVICE ERROR:", error);
    throw error;
  }
}



// DELETE USER
export async function deleteUser(id: string) {
  return User.findByIdAndDelete(id);
}

// CHANGE PASSWORD
export async function changeUserPassword(
  userId: string,
  currentPassword: string | null,
  newPassword: string,
) {
  // Validate MongoDB ID
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new Error("INVALID_USER_ID");
  }

  // Find user and include password field
  const user = await User.findById(userId).select("+password");

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  // Check current password for normal users
  if (currentPassword !== null) {
    const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!isPasswordCorrect) {
      throw new Error("INVALID_CURRENT_PASSWORD");
    }
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 12);

  user.password = hashedPassword;

  await user.save();

  return {
    message: "Password changed successfully.",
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
