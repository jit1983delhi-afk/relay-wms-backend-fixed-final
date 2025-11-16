// controllers/changePasswordController.js
import bcrypt from "bcryptjs";
import { sequelize } from "../models/index.js";
import { QueryTypes } from "sequelize";

export const changePassword = async (req, res) => {
  try {
    const { email, oldPassword, newPassword } = req.body;

    if (!email || !oldPassword || !newPassword) {
      return res.status(400).json({ error: "All fields are required" });
    }

    console.log("🔎 changePassword called for:", email);

    // Look up user (explicit public schema)
    const users = await sequelize.query(
      "SELECT * FROM public.users WHERE email = :email",
      {
        replacements: { email },
        type: QueryTypes.SELECT,
      }
    );

    if (!users || users.length === 0) {
      console.log("❌ User not found:", email);
      return res.status(404).json({ error: "User not found" });
    }

    const user = users[0];
    console.log("✅ Found user:", user.email, "id:", user.id);

    // NOTE: your column is password_hash (as shown in pgAdmin screenshot)
    const dbPasswordHash = user.password_hash ?? user.password ?? user.passwordHash;

    if (!dbPasswordHash) {
      console.log("⚠️ Password column not found on user record");
      return res.status(500).json({ error: "User password column missing" });
    }

    const isMatch = await bcrypt.compare(oldPassword, dbPasswordHash);
    if (!isMatch) {
      console.log("⚠️ Old password mismatch for:", email);
      return res.status(400).json({ error: "Incorrect old password" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await sequelize.query(
      "UPDATE public.users SET password_hash = :password WHERE email = :email",
      {
        replacements: { password: hashedPassword, email },
        type: QueryTypes.UPDATE
      }
    );

    console.log("✅ Password updated for:", email);
    res.json({ message: "Password changed successfully!" });
  } catch (err) {
    console.error("❌ changePassword error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
