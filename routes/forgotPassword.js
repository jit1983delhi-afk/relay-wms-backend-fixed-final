import express from "express";
import nodemailer from "nodemailer";
import User from "../models/User.js";

const router = express.Router();

router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: "Email not registered" });

    // ✅ Create mail transporter (Gmail)
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // ✅ 1️⃣ Send email to the user with reset info
    const mailToUser = {
      from: `"TWBP WMS Support" <${process.env.SMTP_USER}>`,
      to: email,
      subject: "TWBP Relay WMS Password Reset",
      html: `
        <h3>Hello ${user.warehouseName || "User"},</h3>
        <p>We received a request to reset your password for the TWBP WMS system.</p>
        <p>Your temporary password: <b>${user.password}</b></p>
        <p>Please login and change it immediately.</p>
        <p>Regards,<br/>TWBP IT Support</p>
      `,
    };

    // ✅ 2️⃣ Send notification to admin
    const mailToAdmin = {
      from: `"TWBP WMS Notification" <${process.env.SMTP_USER}>`,
      to: "jitender.singh@twbpinternational.com",
      subject: "TWBP WMS - Password Reset Alert",
      html: `
        <h3>Admin Notification</h3>
        <p>A password reset has been requested.</p>
        <p><b>User Email:</b> ${email}</p>
        <p><b>Warehouse:</b> ${user.warehouseName}</p>
        <p><b>Role:</b> ${user.role}</p>
        <p>Time: ${new Date().toLocaleString()}</p>
      `,
    };

    await transporter.sendMail(mailToUser);
    await transporter.sendMail(mailToAdmin);

    res.json({ message: "Password reset email sent successfully!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to send email", error: error.message });
  }
});

export default router;
