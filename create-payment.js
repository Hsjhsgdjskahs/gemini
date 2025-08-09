// api/create-payment.js
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { amount, description, callbackUrl } = req.body;
    if (!amount || !callbackUrl) return res.status(400).json({ error: 'missing fields' });

    const MERCHANT_ID = process.env.ZARINPAL_MERCHANT_ID;
    if (!MERCHANT_ID) return res.status(500).json({ error: 'Merchant ID not configured' });

    const ZP_API = "https://www.zarinpal.com/pg/rest/WebGate/PaymentRequest.json";
    const payload = {
      MerchantID: MERCHANT_ID,
      Amount: amount,
      Description: description || 'سفارش از Silver Bayani',
      CallbackURL: callbackUrl
    };

    const r = await fetch(ZP_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await r.json();
    return res.status(200).json(data);
  } catch (err) {
    console.error('create-payment error', err);
    return res.status(500).json({ error: 'create payment failed' });
  }
}
