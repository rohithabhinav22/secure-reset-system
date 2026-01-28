import { useState } from "react";

export default function ResetPassword({ resetToken }) {
  const [pwd, setPwd] = useState("");
  const [msg, setMsg] = useState("");

  const reset = async () => {
    setMsg("Resetting...");
    const res = await fetch("http://localhost:5000/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resetToken, newPassword: pwd })
    });
    const data = await res.json();
    setMsg(data.message);
  };

  return (
    <>
      <h2>Reset Password</h2>
      <input type="password" placeholder="New Password" value={pwd} onChange={e => setPwd(e.target.value)} />
      <button onClick={reset}>Reset Password</button>
      <p>{msg}</p>
    </>
  );
}
