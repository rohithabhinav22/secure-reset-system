import { useState } from "react";

import Register from "./components/Register";
import Login from "./components/Login";
import LoginResult from "./components/LoginResult";
import RequestReset from "./components/RequestReset";
import VerifyOTP from "./components/VerifyOTP";
import ResetPassword from "./components/ResetPassword";

function App() {
  const [step, setStep] = useState("register");
  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [loginSuccess, setLoginSuccess] = useState(false);

  return (
    <div className="app-wrapper">
      <div className="card">

        {/* REGISTER */}
        {step === "register" && (
          <Register
            onForgot={() => setStep("request")}
            onLogin={() => setStep("login")}
          />
        )}

        {/* LOGIN */}
        {step === "login" && (
          <Login
            onRegister={() => setStep("register")}
            onForgot={() => setStep("request")}
            onResult={(success) => {
              setLoginSuccess(success);
              setStep("loginResult");
            }}
          />
        )}

        {/* LOGIN RESULT */}
        {step === "loginResult" && (
          <LoginResult
            success={loginSuccess}
            onBack={() => setStep("login")}
          />
        )}

        {/* REQUEST RESET */}
        {step === "request" && (
          <RequestReset
            onOTPSent={(emailValue) => {
              setEmail(emailValue);
              setStep("otp");
            }}
          />
        )}

        {/* VERIFY OTP */}
        {step === "otp" && (
          <VerifyOTP
            email={email}
            onVerified={(token) => {
              setResetToken(token);
              setStep("reset");
            }}
          />
        )}

        {/* RESET PASSWORD */}
        {step === "reset" && (
          <ResetPassword resetToken={resetToken} />
        )}

      </div>
    </div>
  );
}

export default App;
