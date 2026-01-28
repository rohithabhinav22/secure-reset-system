import { useEffect } from "react";
import successCat from "../assets/cat-success.jpg";
import failCat from "../assets/cat-fail.gif";

export default function LoginResult({ success, onBack }) {
  useEffect(() => {
    if (success) {
      launchConfetti();
    }
  }, [success]);

  return (
    <div className={`result-container ${success ? "" : "shake"}`}>
      <h2 className="result-title">
        {success ? "✅ Login Successful" : "❌ Login Failed"}
      </h2>

      <div className="result-image-wrapper">
        <img
          src={success ? successCat : failCat}
          alt="Login Result"
          className="result-image"
        />
      </div>

      <button className="result-btn" onClick={onBack}>
        Back to Login
      </button>
    </div>
  );
}

/* 🎉 CONFETTI (PURE JS) */
function launchConfetti() {
  const count = 120;
  for (let i = 0; i < count; i++) {
    const confetti = document.createElement("div");
    confetti.className = "confetti";
    confetti.style.left = Math.random() * 100 + "vw";
    confetti.style.animationDelay = Math.random() * 2 + "s";
    confetti.style.backgroundColor = `hsl(${Math.random() * 360}, 100%, 50%)`;
    document.body.appendChild(confetti);

    setTimeout(() => confetti.remove(), 4000);
  }
}
