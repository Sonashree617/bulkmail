const express = require("express");
const app = express();
const cors = require("cors");
const nodemailer = require("nodemailer");
const mongoose = require("mongoose");

app.use(cors());
app.use(express.json());

// ---------- MongoDB ----------
mongoose
  .connect("mongodb://127.0.0.1:27017/passkey")
  .then(() => console.log("Connected to DB"))
  .catch((err) => console.log("DB Connection Failed", err));

// ---------- Schema & Model ----------
const credentialSchema = new mongoose.Schema({
  user: String,
  pass: String
});

const Credential = mongoose.model("Credential", credentialSchema, "bulkmail");

// ---------- API ----------
app.post("/sendemail", async (req, res) => {
  const { msg, emails } = req.body;

  if (!emails || emails.length === 0) {
    return res.send(false);
  }

  try {
    // 1️⃣ Get credentials from DB
    const cred = await Credential.findOne();

    if (!cred) {
      console.log("No credentials found in DB");
      return res.send(false);
    }

    console.log("Using email:", cred.user);

    // 2️⃣ Create transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: cred.user,
        pass: cred.pass   // APP PASSWORD ONLY
      }
    });

    // 3️⃣ Verify Gmail login
    await transporter.verify();
    console.log("SMTP LOGIN OK ✅");

    // 4️⃣ Send mails one by one
    for (let i = 0; i < emails.length; i++) {
      await transporter.sendMail({
        from: cred.user,
        to: emails[i],
        subject: "A message from Bulk Mail App",
        text: msg
      });

      console.log("Email sent to:", emails[i]);
    }

    res.send(true);
  } catch (error) {
    console.error("MAIL ERROR ❌", error);
    res.send(false);
  }
});



// ---------- Server ----------
app.listen(5003, () => {
  console.log("Server Started on port 5000...");
});
