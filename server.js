require("dotenv").config();
const express = require("express");
const path = require("path");
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const courses = {
  "beginner-physical": { name: "6-Month Beginner Course (Physical)", amount: 400000 },
  "beginner-online": { name: "6-Month Beginner Course (Online)", amount: 250000 },
  "upgrade-physical": { name: "3-Month Upgrade Course (Physical)", amount: 250000 },
  "upgrade-online": { name: "Online Upgrade Course (3 Weeks)", amount: 120000 }
};

app.post("/api/paystack/initialize", async (req, res) => {
  try {
    const { fullName, email, phone, courseId } = req.body;
    const course = courses[courseId];
    if (!fullName || !email || !phone || !course) {
      return res.status(400).json({ message: "Please complete all fields and select a course." });
    }
    if (!process.env.PAYSTACK_SECRET_KEY) {
      return res.status(500).json({ message: "Payment setup is not complete. Please contact the institute." });
    }

    const reference = `ZVI_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        amount: course.amount,
        currency: "GHS",
        reference,
        callback_url: `${process.env.BASE_URL || "http://localhost:3000"}/payment-callback`,
        metadata: {
          institute: "ZAID VOGUE INSTITUTE",
          full_name: fullName,
          phone,
          course_id: courseId,
          course_name: course.name
        }
      })
    });
    const data = await response.json();
    if (!response.ok || !data.status) {
      return res.status(502).json({ message: data.message || "Could not start payment." });
    }
    res.json({ authorization_url: data.data.authorization_url, reference });
  } catch (err) {
    res.status(500).json({ message: "Something went wrong while starting payment." });
  }
});

app.get("/api/paystack/verify/:reference", async (req, res) => {
  try {
    if (!process.env.PAYSTACK_SECRET_KEY) {
      return res.status(500).json({ message: "Payment verification is not configured." });
    }
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(req.params.reference)}`,
      { headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` } }
    );
    const data = await response.json();
    if (!response.ok || !data.status) {
      return res.status(502).json({ message: data.message || "Could not verify payment." });
    }
    const tx = data.data;
    res.json({
      verified: tx.status === "success" && tx.currency === "GHS",
      status: tx.status,
      amount: tx.amount,
      currency: tx.currency,
      reference: tx.reference,
      course: tx.metadata?.course_name || null
    });
  } catch (err) {
    res.status(500).json({ message: "Payment verification failed." });
  }
});

app.get("/payment-callback", (req, res) => {
  const reference = req.query.reference || "";
  res.redirect(`/payment-result.html?reference=${encodeURIComponent(reference)}`);
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`ZAID VOGUE INSTITUTE site running on port ${port}`));
