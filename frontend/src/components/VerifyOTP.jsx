import { useState } from "react";

export default function VerifyOTP({ email, onVerified }) {
  const [otp, setOtp] = useState("");
  const [msg, setMsg] = useState("");

  const verify = async () => {
    setMsg("Verifying...");
    const res = await fetch("http://localhost:5000/api/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp })
    });
    const data = await res.json();
    setMsg(data.message);
    if (res.ok) onVerified(data.resetToken);
  };

  return (
    <>
      <h2>Verify OTP</h2>
      <input placeholder="Enter OTP" value={otp} onChange={e => setOtp(e.target.value)} />
      <button onClick={verify}>Verify OTP</button>
      <p>{msg}</p>
    </>
  );
}
