// pages/api/verify-payment.js
import fetch from "node-fetch";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { Authority, Amount } = req.body;
  if (!Authority || !Amount) return res.status(400).json({ error: "Missing fields" });

  const MERCHANT_ID = process.env.ZARINPAL_MERCHANT_ID;
  if (!MERCHANT_ID) return res.status(500).json({ error: "Merchant ID not configured" });

  const ZP_VERIFY = "https://api.zarinpal.com/pg/v4/payment/verify.json";
  try {
    const r = await fetch(ZP_VERIFY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        merchant_id: MERCHANT_ID,
        amount: Amount,
        authority: Authority
      })
    });

    const data = await r.json();
    // مثال پاسخ: { data: { code: 100, ref_id: 12345678 }, errors: null }
    return res.status(200).json(data);
  } catch (err) {
    console.error("verify-payment error", err);
    return res.status(500).json({ error: "verify payment failed", details: err.message });
  }
}
