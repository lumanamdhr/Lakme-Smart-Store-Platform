import { useEffect, useState } from "react";

const GREEN = "#60bb46";

function EsewaMockPayment({ amount, onCancel, onSuccess }) {
  const [step, setStep] = useState("login"); // login | otp | confirm | processing | done
  const [esewaId, setEsewaId] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [txnId] = useState(
    () => "ESW" + Math.floor(10000000 + Math.random() * 90000000)
  );

  const total = Number(amount || 0).toFixed(2);

  // behave like a separate website: own tab title
  useEffect(() => {
    const oldTitle = document.title;
    document.title = "eSewa Payment";
    return () => {
      document.title = oldTitle;
    };
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    if (!/^\d{10}$/.test(esewaId)) {
      setError("Please enter a valid 10-digit eSewa ID (mobile number).");
      return;
    }
    if (password.length < 4) {
      setError("Please enter your password / MPIN.");
      return;
    }
    setError("");
    setStep("otp");
  };

  const handleOtp = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter the 6-digit verification code.");
      return;
    }
    setError("");
    setStep("confirm");
  };

  const handlePay = () => {
    setStep("processing");
    setTimeout(() => setStep("done"), 2000);
  };

  useEffect(() => {
    if (step === "done") {
      const t = setTimeout(() => onSuccess(), 2500);
      return () => clearTimeout(t);
    }
  }, [step]);

  const input =
    "w-full rounded border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#60bb46] focus:ring-1 focus:ring-[#60bb46]";
  const btn =
    "w-full rounded py-3 text-sm font-semibold text-white transition hover:opacity-90 cursor-pointer";
  const link =
    "w-full text-center text-sm text-slate-500 hover:underline cursor-pointer";

  return (
    // full-screen layer: covers the store header, footer and chat widget
    <div className="fixed inset-0 z-[9999] overflow-y-auto bg-[#eef1f4]">
      {/* Top bar */}
      <div className="bg-white shadow-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
          <span className="text-3xl font-extrabold italic tracking-tight" style={{ color: GREEN }}>
            eSewa
          </span>
          <span className="text-sm text-slate-500">Online Payment</span>
        </div>
        <div className="h-1" style={{ background: GREEN }} />
      </div>

      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-10 md:grid-cols-5">
        {/* Left: steps */}
        <div className="md:col-span-3">
          <div className="rounded-lg bg-white p-7 shadow">
            {step === "login" && (
              <form onSubmit={handleLogin} className="space-y-4">
                <h2 className="text-xl font-semibold text-slate-800">Login to your eSewa account</h2>
                <p className="text-sm text-slate-500">Enter your eSewa ID and password / MPIN to continue.</p>
                <input className={input} placeholder="eSewa ID (mobile number)" value={esewaId}
                  onChange={(e) => setEsewaId(e.target.value.replace(/\D/g, "").slice(0, 10))} />
                <input className={input} type="password" placeholder="Password / MPIN" value={password}
                  onChange={(e) => setPassword(e.target.value)} />
                {error && <p className="text-sm text-red-600">{error}</p>}
                <button type="submit" className={btn} style={{ background: GREEN }}>LOGIN</button>
                <button type="button" onClick={onCancel} className={link}>Cancel and return to merchant</button>
              </form>
            )}

            {step === "otp" && (
              <form onSubmit={handleOtp} className="space-y-4">
                <h2 className="text-xl font-semibold text-slate-800">Verification code</h2>
                <p className="text-sm text-slate-500">
                  We sent a 6-digit code to {esewaId.slice(0, 3)}XXXX{esewaId.slice(-3)}.
                </p>
                <input className={input + " text-center text-lg tracking-[0.6em]"} placeholder="------" value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} />
                {error && <p className="text-sm text-red-600">{error}</p>}
                <button type="submit" className={btn} style={{ background: GREEN }}>VERIFY</button>
                <button type="button" onClick={onCancel} className={link}>Cancel and return to merchant</button>
              </form>
            )}

            {step === "confirm" && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-slate-800">Confirm your payment</h2>
                <div className="rounded border border-slate-200 p-4 text-sm">
                  <p className="text-slate-500">Paying from</p>
                  <p className="font-semibold text-slate-800">eSewa ID: {esewaId}</p>
                </div>
                <button onClick={handlePay} className={btn} style={{ background: GREEN }}>PAY Rs. {total}</button>
                <button onClick={onCancel} className={link}>Cancel and return to merchant</button>
              </div>
            )}

            {step === "processing" && (
              <div className="py-12 text-center">
                <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-slate-200" style={{ borderTopColor: GREEN }} />
                <p className="mt-5 text-sm text-slate-500">Processing your payment. Please do not refresh or close this page.</p>
              </div>
            )}

            {step === "done" && (
              <div className="py-8 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-4xl text-white" style={{ background: GREEN }}>✓</div>
                <h2 className="mt-5 text-xl font-semibold text-slate-800">Payment Successful</h2>
                <p className="mt-1 text-sm text-slate-500">Your payment of Rs. {total} was completed.</p>
                <p className="mt-4 text-xs text-slate-400">Transaction ID: {txnId}</p>
                <p className="mt-5 text-xs text-slate-400">Redirecting you back to the merchant...</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: payment details */}
        <div className="md:col-span-2">
          <div className="rounded-lg bg-white p-6 shadow">
            <h3 className="text-base font-semibold text-slate-800">Payment Details</h3>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Merchant</span><span className="font-medium text-slate-800">Lakmé Smart Store</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Amount</span><span className="text-slate-800">Rs. {total}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Service charge</span><span className="text-slate-800">Rs. 0.00</span></div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base">
                <span className="font-semibold text-slate-800">Total</span>
                <span className="font-bold" style={{ color: GREEN }}>Rs. {total}</span>
              </div>
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-slate-400">Secure payment. Your details are protected.</p>
        </div>
      </div>

      <p className="pb-8 text-center text-xs text-slate-400">Simulated eSewa payment for demonstration</p>
    </div>
  );
}

export default EsewaMockPayment;