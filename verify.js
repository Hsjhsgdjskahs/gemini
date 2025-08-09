// pages/verify.js  (Next.js page)
import { useEffect, useState } from "react";
import { initializeApp } from "firebase/app";
import { getDatabase, ref, get, update } from "firebase/database";
import { useRouter } from "next/router";

const firebaseConfig = {
  apiKey: "AIzaSyDOtOntPLh5CKMtPJfYAczLH8dAH3xaub8",
  authDomain: "silverbayani-9fe6a.firebaseapp.com",
  databaseURL: "https://silverbayani-9fe6a-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "silverbayani-9fe6a",
  storageBucket: "silverbayani-9fe6a.appspot.com",
  messagingSenderId: "331220894310",
  appId: "1:331220894310:web:7003e85b6a903f2e4f63a7"
};

let firebaseApp;
try {
  firebaseApp = initializeApp(firebaseConfig);
} catch (e) {
  // ignore if already initialized
}
const db = getDatabase(firebaseApp);

export default function VerifyPage() {
  const router = useRouter();
  const [statusText, setStatusText] = useState("در حال بررسی پرداخت...");
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    if (!router.isReady) return;
    const { Status, Authority, orderId } = router.query;

    if (!orderId) {
      setStatusText("شناسه سفارش (orderId) یافت نشد.");
      setBusy(false);
      return;
    }

    (async () => {
      try {
        // خواندن سفارش از Firebase
        const orderSnap = await get(ref(db, `orders/${orderId}`));
        if (!orderSnap.exists()) {
          setStatusText("سفارش پیدا نشد یا منقضی شده است.");
          setBusy(false);
          return;
        }
        const order = orderSnap.val();
        const amount = order.total; // مقدار باید به ریال ذخیره شده باشد

        if (Status !== "OK") {
          // کاربر انصراف داده یا پرداخت ناموفق بوده
          await update(ref(db, `orders/${orderId}`), { status: "cancelled" });
          setStatusText("پرداخت لغو شد یا ناموفق بود.");
          setBusy(false);
          return;
        }

        // تماس به سرور برای Verify
        const resp = await fetch("/api/verify-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ Authority, Amount: amount })
        });
        const data = await resp.json();

        // بررسی پاسخ زرین پال (v4 response)
        if (data && data.data && (data.data.code === 100 || data.data.code === 101)) {
          // 100 => پرداخت موفق، 101 => پرداخت قبلاً تایید شده (بسته به مستندات)
          await update(ref(db, `orders/${orderId}`), {
            status: "paid",
            paidAt: new Date().toISOString(),
            refId: data.data.ref_id || data.data.refId || null,
            zp_verify: data
          });
          setStatusText("پرداخت با موفقیت انجام شد. متشکریم! در حال انتقال...");
          setBusy(false);
          // هدایت به صفحه موفقیت (می‌تونی صفحه سفارش یا success.html خودت را قرار دهی)
          setTimeout(() => router.push(`/success?orderId=${orderId}&ref=${data.data.ref_id || ""}`), 1700);
        } else {
          // ناموفق در تایید
          await update(ref(db, `orders/${orderId}`), { status: "failed_verify", zp_verify: data });
          setStatusText("پرداخت ناموفق یا تأیید نشده است. لطفاً با پشتیبانی تماس بگیرید.");
          setBusy(false);
        }
      } catch (err) {
        console.error("verify page error:", err);
        setStatusText("خطا در بررسی پرداخت. بعداً تلاش کنید یا با پشتیبانی تماس بگیرید.");
        setBusy(false);
      }
    })();
  }, [router.isReady, router.query]);

  return (
    <div style={{ minHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ textAlign: "center", maxWidth: 720, background: "rgba(255,255,255,0.9)", padding: "2rem", borderRadius: 14, boxShadow: "0 8px 30px rgba(0,0,0,0.08)" }}>
        <h2 style={{ color: "#a8824f", marginBottom: 12 }}>نتیجه پرداخت</h2>
        <p style={{ fontSize: 18, color: "#333" }}>{statusText}</p>
        {busy && <p style={{ marginTop: 12, color: "#666" }}>لطفا تا پایان فرآیند صبر کنید...</p>}
      </div>
    </div>
  );
}
