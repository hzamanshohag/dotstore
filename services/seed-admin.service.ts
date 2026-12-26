
import bcrypt from "bcryptjs";
import User from "@/models/User";
import { connectDB } from "@/lib/mongodb";


const DEFAULT_AVATAR =
  "https://i.ibb.co.com/ttdtFnR/default-avatar.png";

export async function ensureSeedAdmin(
  email: string,
  password: string
) {
  await connectDB();

  const seedName = process.env.SEED_ADMIN_NAME?.trim().toLowerCase();
  const seedEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const seedPassword = process.env.SEED_ADMIN_PASSWORD;
  const seedPhone = process.env.SEED_ADMIN_PHONE;

  if (!seedEmail || !seedPassword || !seedPhone) {
    throw new Error("Seed admin environment variables are missing");
  }

  // Only allow the configured seed credentials to create this account.
  if (
    email.trim().toLowerCase() !== seedEmail ||
    password !== seedPassword
  ) {
    return null;
  }

  let admin = await User.findOne({ email: seedEmail });

  if (!admin) {
    const hashedPassword = await bcrypt.hash(seedPassword, 12);

    try {
      admin = await User.create({
        name: seedName,
        email: seedEmail,
        password: hashedPassword,
        phone: seedPhone,
        role: "admin",
        status: "active",
        isEmailVerified: true,
        avatar: DEFAULT_AVATAR,
      });
    } catch (error: unknown) {
      // Handle simultaneous first-login requests.
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      ) {
        admin = await User.findOne({ email: seedEmail });
      } else {
        throw error;
      }
    }
  }

  if (!admin || admin.role !== "admin" || admin.status !== "active") {
    throw new Error("Configured seed account is not an active admin");
  }

  return admin;
}
