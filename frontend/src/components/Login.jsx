import { useState } from "react";

export default function Login({ onForgot, onRegister, onResult }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  const login = async () => {
    setMsg("Logging in...");

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (res.ok) {
        setMsg("");          // clear message
        onResult(true);      // ✅ go to success page
      } else {
        setMsg(data.message || "Login failed");
        onResult(false);     // ❌ go to failure page
      }
    } catch (error) {
      console.error(error);
      setMsg("Server not reachable");
      onResult(false);       // ❌ fail safely
    }
  };

  return (
    <>
      <h2>Login</h2>

      <input
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button onClick={login}>Login</button>

      {msg && <p>{msg}</p>}

      <div className="link" onClick={onForgot}>
        Forgot Password?
      </div>

      <div
        className="link"
        onClick={onRegister}
        style={{ marginTop: "12px" }}
      >
        Create Account
      </div>
    </>
  );
}
