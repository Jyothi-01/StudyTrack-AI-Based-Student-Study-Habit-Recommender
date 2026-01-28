import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function OTPVerification() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [verified, setVerified] = useState(false);
  const navigate = useNavigate();

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerify = () => {
    const otpString = otp.join("");
    if (otpString.length === 6) {
      setVerified(true);
      setTimeout(() => {
        navigate("/student-dashboard");
      }, 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-light via-background to-secondary-light flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo and Branding */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-2xl">AI</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground">EduAI</h1>
          <p className="text-muted-foreground mt-2">Verify Your Email</p>
        </div>

        {/* OTP Card */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          {!verified ? (
            <>
              <h2 className="text-2xl font-bold text-foreground mb-2">Enter OTP</h2>
              <p className="text-muted-foreground mb-8 text-sm">
                We've sent a 6-digit verification code to your email. Please enter it below.
              </p>

              {/* OTP Input Boxes */}
              <div className="flex justify-between gap-2 mb-8">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-${index}`}
                    type="text"
                    inputMode="numeric"
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    maxLength={1}
                    className="w-12 h-12 text-center text-2xl font-bold border-2 border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  />
                ))}
              </div>

              {/* Verify Button */}
              <button
                onClick={handleVerify}
                disabled={otp.some((d) => !d)}
                className="w-full py-3 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
              >
                Verify Email
              </button>

              {/* Resend Code */}
              <div className="text-center mt-6">
                <p className="text-sm text-muted-foreground">
                  Didn't receive the code?{" "}
                  <a href="#" className="text-primary font-semibold hover:text-primary-dark transition-colors">
                    Resend
                  </a>
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Code expires in 5 minutes
                </p>
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">✓</span>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Email Verified!</h3>
              <p className="text-muted-foreground text-sm">
                Your account has been verified. Redirecting to dashboard...
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          This is a simulation platform for educational purposes
        </p>
      </div>
    </div>
  );
}
