import crypto from 'crypto';
import pool from '../db/database.js';
import nodemailer from 'nodemailer';

// Secure hash function using Node.js native crypto
const hashPassword = (password) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

// Send Email Helper
const sendEmail = async (email, otp) => {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  // If credentials are not set, fallback to console log
  if (!host || !user || !pass) {
    console.log(`
************************************************************
[MOCK EMAIL SERVICE - CONFIG NOT FOUND]
To: ${email}
Subject: Your Flipkart Account Verification Code
Your verification code is: ${otp}
************************************************************
`);
    return false;
  }

  const transporter = nodemailer.createTransport({
    host,
    port: parseInt(port),
    secure: parseInt(port) === 465, // true for 465, false for other ports
    auth: {
      user,
      pass,
    },
  });

  const mailOptions = {
    from: `"Flipkart Clone" <${user}>`,
    to: email,
    subject: "Your Flipkart Account Verification Code",
    text: `Your verification code is ${otp}. This code is valid for 5 minutes.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
        <h2 style="color: #2874f0; text-align: center;">Flipkart Clone</h2>
        <p>Hello,</p>
        <p>Thank you for signing up. Please use the following One-Time Password (OTP) to verify your email address. This code is valid for <strong>5 minutes</strong>.</p>
        <div style="font-size: 24px; font-weight: bold; text-align: center; margin: 30px 0; letter-spacing: 5px; color: #111; background-color: #f9f9f9; padding: 15px; border-radius: 5px; border: 1px dashed #2874f0;">
          ${otp}
        </div>
        <p>If you did not request this verification, please ignore this email.</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="font-size: 12px; color: #878787; text-align: center;">This is an automated message, please do not reply.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
  console.log(`Email successfully sent with OTP ${otp} to ${email}`);
  return true;
};

// Send OTP to User Email
export const sendOTP = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  let connection;
  try {
    connection = await pool.getConnection();

    // Check if user already exists
    const [existing] = await connection.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
      return res.status(400).json({ error: "Email is already registered" });
    }

    // Generate 6-digit random number
    const otp = crypto.randomInt(100000, 1000000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    // Store in database
    await connection.query(
      "INSERT INTO otp_verifications (email, otp, expires_at) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE otp = ?, expires_at = ?",
      [email, otp, expiresAt, otp, expiresAt]
    );

    // Try to send email
    let sent = false;
    try {
      sent = await sendEmail(email, otp);
    } catch (mailError) {
      console.error("Nodemailer failed to send email. Falling back to console log:", mailError.message);
      console.log(`
************************************************************
[MOCK EMAIL SERVICE - NODEMAILER ERROR FALLBACK]
To: ${email}
Subject: Your Flipkart Account Verification Code
Your verification code is: ${otp}
************************************************************
`);
    }

    return res.status(200).json({
      message: sent ? "Verification code sent to your email" : "Verification code logged to server console (SMTP not fully configured)",
      email
    });

  } catch (error) {
    console.error("Send OTP error:", error);
    return res.status(500).json({ error: "Internal server error: " + error.message });
  } finally {
    if (connection) connection.release();
  }
};

// User Registration
export const register = async (req, res) => {
  const { name, email, password, otp } = req.body;

  if (!name || !email || !password || !otp) {
    return res.status(400).json({ error: "Name, email, password, and OTP are required" });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters long" });
  }

  let connection;
  try {
    connection = await pool.getConnection();

    // Check if user already exists
    const [existing] = await connection.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
      return res.status(400).json({ error: "Email is already registered" });
    }

    // Verify OTP
    const [otpRecords] = await connection.query(
      "SELECT otp, expires_at FROM otp_verifications WHERE email = ?",
      [email]
    );

    if (otpRecords.length === 0) {
      return res.status(400).json({ error: "No verification code has been requested for this email" });
    }

    const { otp: storedOtp, expires_at } = otpRecords[0];

    // Check code match
    if (storedOtp !== otp) {
      return res.status(400).json({ error: "Invalid verification code" });
    }

    // Check expiry
    const expiryTime = new Date(expires_at).getTime();
    if (expiryTime < Date.now()) {
      return res.status(400).json({ error: "Verification code has expired. Please request a new one." });
    }

    // Delete OTP record
    await connection.query("DELETE FROM otp_verifications WHERE email = ?", [email]);

    // Hash password and insert
    const hashedPassword = hashPassword(password);
    const [insertResult] = await connection.query(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, email, hashedPassword]
    );

    const userId = insertResult.insertId;

    // Generate mock token
    const token = `token_usr_${userId}_${crypto.randomBytes(16).toString('hex')}`;

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: userId,
        name,
        email,
        is_admin: 0
      }
    });

  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Internal server error during registration: " + error.message });
  } finally {
    if (connection) connection.release();
  }
};

// User Login
export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  let connection;
  try {
    connection = await pool.getConnection();

    // Fetch user by email
    const [users] = await connection.query("SELECT * FROM users WHERE email = ?", [email]);
    if (users.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const user = users[0];

    // Compare passwords
    const hashedPassword = hashPassword(password);
    if (user.password !== hashedPassword) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Generate mock token
    const token = `token_usr_${user.id}_${crypto.randomBytes(16).toString('hex')}`;

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        is_admin: user.is_admin
      }
    });

  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal server error during login: " + error.message });
  } finally {
    if (connection) connection.release();
  }
};
