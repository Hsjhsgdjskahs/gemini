import { useState } from "react";

export default function Checkout() {
  const [loading, setLoading] = useState(false);

  const handlePay = async () => {
    setLoading(true);
    const res = await fetch("/api/payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: 1000, // مبلغ به تومان
        description: "خرید از فروشگاه Silver Bayani",
        email: "user@example.com",
        mobile: "09123456789",
      }),
    });
    const data = await res.json();
    setLoading(false);

    if (data.link) {
      window.location.href = data.link;
    } else {
      alert("خطا در ایجاد تراکنش");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white text-black">
      <h1 className="text-2xl font-bold mb-4">پرداخت</h1>
      <button
        onClick={handlePay}
        disabled={loading}
        className="px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg shadow-lg"
      >
        {loading ? "در حال اتصال..." : "پرداخت آنلاین"}
      </button>
    </div>
  );
}
