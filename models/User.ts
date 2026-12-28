import mongoose, { Model, Schema } from "mongoose";

export interface IUser {
  name: string;
  email?: string;
  password: string;
  phone: string;
  role: "admin" | "user" | "wholesale";
  avatar?: string;
  deliveryAddress?: string;

  // Order References
  orders: mongoose.Types.ObjectId[];
  isEmailVerified: boolean;
  isPhoneVerified: boolean;

  status: "pending" | "active" | "inactive" | "suspended";

  createdAt?: Date;
  updatedAt?: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 20,
    },

    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
      minlength: 6,
      maxlength: 100,
    },

    phone: {
      type: String,
      required: [true, "Phone is required"],
      trim: true,
      unique: true,
    },

    role: {
      type: String,
      enum: ["admin", "user", "wholesale"],
      default: "user",
    },

    avatar: {
      type: String,
      default: "https://i.ibb.co.com/ttdtFnR/default-avatar.png",
    },

    deliveryAddress: {
      type: String,
      trim: true,
    },

    orders: [
      {
        type: Schema.Types.ObjectId,
        ref: "Order",
      },
    ],

    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    isPhoneVerified: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: ["pending", "active", "inactive", "suspended"],
      default: "active",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
