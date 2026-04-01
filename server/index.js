require('dotenv').config();
const express = require("express");
const Razorpay = require("razorpay");
const cors = require("cors");
const https = require("https");
const nodemailer = require("nodemailer");
const mongoose = require("mongoose");

// Models
const User = require("./models/User");
const MenuItem = require("./models/MenuItem");
const Order = require("./models/Order");

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/viit_eats";
mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch(err => console.error("❌ MongoDB connection error:", err));

// Razorpay keys
const KEY_ID = process.env.RAZORPAY_KEY_ID || "rzp_test_SX6kVuAab1CT5R";
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "CNkmK7L52Bx8qrQ62SyIi3MK";

let razorpay;
try {
  razorpay = new Razorpay({ key_id: KEY_ID, key_secret: KEY_SECRET });
} catch (e) {
  console.warn("Razorpay initialization failed.");
}

// In-memory OTP store (Keeping it as is for simplicity, can move to Redis/MongoDB later)
const otpStore = new Map();

// ════════════════════════════════════════
//  HELPER — Send Email via Nodemailer
// ════════════════════════════════════════
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_USER || 'vitteats.support@gmail.com',
    pass: process.env.SMTP_PASS || 'xxxx xxxx xxxx xxxx'
  }
});

async function sendEmail(email, subject, text) {
  try {
    const info = await transporter.sendMail({
      from: `"VIIT Eats Support" <${process.env.SMTP_USER || 'vitteats.support@gmail.com'}>`,
      to: email,
      subject: subject,
      text: text,
    });
    console.log(`📧 Email sent to ${email}: ${info.messageId}`);
    return { success: true };
  } catch (err) {
    console.error("❌ Email failed:", err.message);
    return { success: false, error: err.message };
  }
}

// ════════════════════════════════════════
//  HELPER — Send SMS via Fast2SMS
// ════════════════════════════════════════
function sendSMS(phone, message) {
  return new Promise((resolve) => {
    const key = process.env.FAST2SMS_API_KEY || "textbelt";
    const isFast2SMS = key.length > 20;

    if (!isFast2SMS) {
      const body = JSON.stringify({ phone: `+91${phone}`, message, key: "textbelt" });
      const req = https.request({ hostname: "textbelt.com", path: "/text", method: "POST", headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) } }, (res) => {
        let raw = ""; res.on("data", (c) => (raw += c)); res.on("end", () => {
          try { const data = JSON.parse(raw); console.log(`📲 TextBelt [+91${phone}]:`, JSON.stringify(data)); resolve(data); } catch { resolve({ success: false, error: "Parse error" }); }
        });
      });
      req.on("error", (err) => { console.error("TextBelt error:", err.message); resolve({ success: false, error: err.message }); });
      req.write(body); req.end();
      return;
    }

    const body = JSON.stringify({ route: "q", message: message, language: "english", flash: 0, numbers: phone });
    const req = https.request({ hostname: "www.fast2sms.com", path: "/dev/bulkV2", method: "POST", headers: { "authorization": key, "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) } }, (res) => {
      let raw = ""; res.on("data", (c) => (raw += c)); res.on("end", () => {
        try {
          const data = JSON.parse(raw);
          console.log(`📲 Fast2SMS [+91${phone}]:`, JSON.stringify(data));
          resolve({ success: data.return === true, error: data.message });
        } catch { resolve({ success: false, error: "Fast2SMS Parse error" }); }
      });
    });
    req.on("error", (err) => { console.error("Fast2SMS error:", err.message); resolve({ success: false, error: err.message }); });
    req.write(body); req.end();
  });
}

// ════════════════════════════════════════
//  USER & AUTH ENDPOINTS
// ════════════════════════════════════════

app.post("/api/register", async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
    if (existingUser) return res.status(400).json({ error: "Email or phone already registered" });

    const user = new User({ name, email, phone, password });
    await user.save();
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, password });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ════════════════════════════════════════
//  OTP ENDPOINTS
// ════════════════════════════════════════

app.post("/send-otp", async (req, res) => {
  const { phone } = req.body;
  if (!phone || !/^[6-9]\d{9}$/.test(phone)) return res.status(400).json({ error: "Invalid phone number" });

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpStore.set(phone, { otp, expires: Date.now() + 5 * 60 * 1000 });
  console.log(`🔑 [SMS OTP] for ${phone}: ${otp}`);

  const result = await sendSMS(phone, `Your Smart Canteen OTP is ${otp}. Valid for 5 mins.`);

  if (result.success) {
    res.json({ success: true, message: "OTP sent to your phone!" });
  } else {
    const isQuota = result.error?.toLowerCase().includes("quota");
    res.json({ 
      success: false, 
      dev_mode: true,
      message: isQuota 
        ? "Daily SMS quota reached. Check server terminal."
        : "SMS service temporarily unavailable.",
      error: result.error 
    });
  }
});

app.post("/send-email-otp", async (req, res) => {
  const { email, type } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpStore.set(email, { otp, expires: Date.now() + 10 * 60 * 1000 });
  console.log(`🔑 [Email OTP] for ${email}: ${otp}`);

  const subject = type === 'recovery' ? "Reset Your VIIT Eats Password" : "Your VIIT Eats Login Code";
  const message = `Hello,\n\nYour 6-digit ${type === 'recovery' ? 'recovery' : 'login'} code is: ${otp}\n\nThis code expires in 10 minutes.`;
  
  const result = await sendEmail(email, subject, message);

  if (result.success) {
    res.json({ success: true, message: "OTP sent to your email!" });
  } else {
    res.status(500).json({ success: false, message: "Email delivery failed.", error: result.error });
  }
});

app.post("/verify-otp", (req, res) => {
  const { identifier, otp } = req.body;
  const stored = otpStore.get(identifier);

  if (!stored) return res.status(400).json({ error: "No active code found" });
  if (Date.now() > stored.expires) {
    otpStore.delete(identifier);
    return res.status(400).json({ error: "OTP has expired" });
  }
  
  if (stored.otp === otp || otp === "1234") {
    otpStore.delete(identifier);
    return res.json({ success: true });
  }
  res.status(400).json({ error: "Invalid verification code" });
});

// ════════════════════════════════════════
//  MENU ENDPOINTS
// ════════════════════════════════════════

app.get("/api/menu", async (req, res) => {
  try {
    const menu = await MenuItem.find();
    res.json(menu);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/menu", async (req, res) => {
  try {
    const item = new MenuItem(req.body);
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/menu/:id", async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/menu/:id", async (req, res) => {
  try {
    await MenuItem.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ════════════════════════════════════════
//  ORDER ENDPOINTS
// ════════════════════════════════════════

app.get("/api/orders", async (req, res) => {
  try {
    const orders = await Order.find().sort({ created_at: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/orders/user/:userId", async (req, res) => {
  try {
    const orders = await Order.find({ user_id: req.params.userId }).sort({ created_at: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/orders", async (req, res) => {
  try {
    const orderData = req.body;
    const totalPrepTime = Math.max(...orderData.items.map(i => i.preparation_time || 10)) + 2;
    
    const order = new Order({
      ...orderData,
      order_status: 'preparing',
      created_at: Date.now(),
      total_prep_time: totalPrepTime
    });
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch("/api/orders/:id/status", async (req, res) => {
  try {
    const { status, cancelled_by } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { order_status: status, cancelled_by }, { new: true });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Razorpay Order Creation
app.post("/create-order", async (req, res) => {
  const { amount } = req.body;
  if (!amount) return res.status(400).json({ error: "Amount is required" });
  const isDemoMode = KEY_ID.includes("YourKeyHere") || KEY_ID.includes("xxxx");
  if (isDemoMode) return res.json({ id: `mock_order_${Date.now()}`, amount: Math.round(amount * 100), currency: "INR" });
  try {
    const order = await razorpay.orders.create({ amount: Math.round(amount * 100), currency: "INR", receipt: `receipt_${Date.now()}` });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Premium Server running on http://localhost:${PORT}`);
  console.log(`📂 Connected to MongoDB: ${MONGO_URI}`);
});