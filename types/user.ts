
import mongoose from "mongoose";

export type UserRole = "admin" | "user" | "wholesale";

export type UserStatus = "pending" | "active" | "inactive" | "suspended";

export interface CreateUserInput {
  name: string;
  email?: string;
  password?: string;
  phone: string;
  deliveryAddress?: string;
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
  password?: string;
  phone?: string;
  avatar?: string;
  deliveryAddress?: string;
  status?: UserStatus;
}

export interface UserResponse {
  _id: mongoose.Types.ObjectId;
  name: string;
  email?: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  deliveryAddress?: string;
  orders: mongoose.Types.ObjectId[];
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  status: UserStatus;
  createdAt?: Date;
  updatedAt?: Date;
}
