import axios from "axios";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { amount, description, email, mobile } = req.body;

  try {
    const response = await axios.post(
      "https://api.zarinpal.com/pg/v4/payment/request.json",
      {
        merchant_id: process.env.ZARINPAL_MERCHANT_ID, // مرچنت کد در env
        amount: amount,
        description: description || "خرید از فروشگاه Silver Bayani",
        callback_url: "https://silverbayani.ir/verify",
        metadata: {
          email: email || "",
          mobile: mobile || "",
        },
      }
    );

    if (response.data.data && response.data.data.code === 100) {
      return res.status(200).json({
        link: `https://www.zarinpal.com/pg/StartPay/${response.data.data.authority}`,
      });
    } else {
      return res.status(400).json({ message: "خطا در ایجاد تراکنش", data: response.data });
    }
  } catch (error) {
    return res.status(500).json({ message: "خطای سرور", error: error.message });
  }
}
