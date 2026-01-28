import { useState } from "react";

export default function RequestReset({ onOTPSent }) {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(null);

  const sendOTP = async () => {
    const res = await fetch("http://localhost:5000/api/auth/request-reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });

    const data = await res.json();

    if (res.ok) {
      setOtp(data.otp); // 👈 STORE OTP
    }
  };

  return (
    <>
      <h2>Forgot Password</h2>

      <input
        placeholder="Registered Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <button onClick={sendOTP}>Send OTP</button>

      {/* OTP MODAL */}
      {otp && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>⚠ Critical Warning</h3>
            <p>Your OTP is:</p>
            <h2>{otp}</h2>
            <button onClick={() => {
              setOtp(null);
              onOTPSent(email);
            }}>
              OK
            </button>
          </div>
        </div>
      )}
    </>
  );
}
