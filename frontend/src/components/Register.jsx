import { useState } from "react";

export default function Register({ onForgot, onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  const register = async () => {
    setMsg("Registering...");
    const res = await fetch("http://localhost:5000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    setMsg(data.message);
  };

  return (
    <>
      <h2>Register</h2>
      <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
      <button onClick={register}>Register</button>
      <p>{msg}</p>
      <div className="link" onClick={onForgot}>Forgot Password?</div>
      <div className="link" onClick={onLogin} style={{ marginTop: "12px" }}>Already have an account? Login</div>

    </>
  );
}
