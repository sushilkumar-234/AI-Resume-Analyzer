import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    // User Name
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    // Email
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    // Password
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 8,
    },

    // User Role
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },

    // Forgot Password - OTP Hash
    resetOtpHash: {
      type: String,
      default: null,
    },

    // OTP Expiry Time
    resetOtpExpiry: {
      type: Date,
      default: null,
    },

    // OTP Verification Attempts
    resetOtpAttempts: {
      type: Number,
      default: 0,
    },

    // Last OTP Sent Time
    resetOtpLastSentAt: {
      type: Date,
      default: null,
    },

    // Password Reset Token Hash
    resetTokenHash: {
      type: String,
      default: null,
    },

    // Password Reset Token Expiry
    resetTokenExpiry: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Password Hashing
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 12);
});

// Password Comparison
userSchema.methods.comparePassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// Export User Model
const User =
  mongoose.models.User ||
  mongoose.model("User", userSchema);

export default User;