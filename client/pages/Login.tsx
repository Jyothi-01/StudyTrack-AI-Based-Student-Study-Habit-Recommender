import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Extract username from email
    const username = email.split("@")[0] || email;
    localStorage.setItem("userName", username);
    localStorage.setItem("userEmail", email);
    
    // Store login data for admin dashboard
    if (!email.includes("admin")) {
      const studentLogins = JSON.parse(localStorage.getItem("studentLogins") || "[]");
      const loginData = {
        id: Date.now(),
        name: username.charAt(0).toUpperCase() + username.slice(1),
        email: email,
        loginTime: new Date().toLocaleString(),
        recommendationMatch: Math.floor(Math.random() * 20) + 75,
        stressLevel: Math.floor(Math.random() * 10) + 1,
        progress: Math.floor(Math.random() * 30) + 60,
      };
      studentLogins.unshift(loginData);
      localStorage.setItem("studentLogins", JSON.stringify(studentLogins));
    }
    
    // Simulate login - in real app would validate
    if (email.includes("admin")) {
      navigate("/admin-dashboard");
    } else {
      navigate("/student-details");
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
          <p className="text-muted-foreground mt-2">
            Student AI Recommendation & Wellness Platform
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-foreground mb-6">Login</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full px-4 py-3 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-foreground mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-4 py-3 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>

            {/* Remember & Forgot */}
            <div className="flex justify-between items-center text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-border" />
                <span className="text-muted-foreground">Remember me</span>
              </label>
              <a href="#" className="text-primary hover:text-primary-dark transition-colors">
                Forgot password?
              </a>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-lg hover:shadow-lg transition-all duration-300 transform hover:scale-105"
            >
              Sign In
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-border"></div>
            <span className="text-xs text-muted-foreground">OR</span>
            <div className="flex-1 h-px bg-border"></div>
          </div>

          {/* Sign Up Link */}
          <p className="text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link to="/signup" className="text-primary font-semibold hover:text-primary-dark transition-colors">
              Create Account
            </Link>
          </p>

          {/* Admin Login Link */}
          <p className="text-center text-xs text-muted-foreground mt-4">
            Admin?{" "}
            <Link to="/admin-login" className="text-secondary font-semibold hover:text-secondary-light transition-colors">
              Admin Login
            </Link>
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          This is a simulation platform for educational purposes
        </p>
      </div>
    </div>
  );
}
