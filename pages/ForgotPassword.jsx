import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ForgotPassword.css"; 
import api from "../APIservices/api";

export default function ForgotPasswordPage() {
  const [form, setForm] = useState({
    email: "",
    studentNumber: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (message) setMessage("");
  };

  const isValidEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.toLowerCase());
  const isValidStudentNumber = (num) => /^\d{8,10}$/.test(num);

  // --- Password validation checks ---
  const password = form.newPassword;
  const isLengthValid = password.length >= 7;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!form.email.trim()) return setMessage("Email is required.");
    if (!isValidEmail(form.email))
      return setMessage("Please enter a valid email address.");
    if (!form.studentNumber.trim()) return setMessage("Student number is required.");
    if (!isValidStudentNumber(form.studentNumber))
      return setMessage("Student number must be 8 to 10 digits.");
    if (!form.newPassword) return setMessage("New password is required.");
    if (form.newPassword.length < 6)
      return setMessage("Password must be at least 6 characters long.");
    if (form.newPassword !== form.confirmPassword)
      return setMessage("New password and confirmation do not match.");

    setLoading(true);
    try {
      await api.post("/forgotPassword", {
        email: form.email,
        studentNumber: form.studentNumber,
        newPassword: form.newPassword,
      });

      setMessage(
        "Password reset successful! You can now log in with your new password."
      );

      // Clear form
      setForm({ email: "", studentNumber: "", newPassword: "", confirmPassword: "" });

      // Redirect to login after success
      navigate("/login");
    } catch (error) {
      const errorMsg =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        "Failed to reset password. Please check your details and try again.";
      setMessage(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setForm({ email: "", studentNumber: "", newPassword: "", confirmPassword: "" });
    setMessage("");
  };

  return (
     <div className="forget-password-page">
      <div className="forget-password-card">
        <div className="forget-password-left">
          <div className="logo-box">
            <img src="/Eduguage-logo.jpg" alt="EduGauge Logo" />
          </div>
          <div className="extra-box">
            <h3>Forgot Password</h3>
            <p>Reset your password securely with your email and student number.</p>
          </div>
        </div>

        <div className="forget-password-right">
          <h2 className="forget-password-title">Reset Your Password</h2>
          <p className="forget-password-subtitle">
            Enter your email and student number to set a new password.
          </p>

          {message && (
            <div
              className={`message ${message.toLowerCase().includes("success") ? "success" : "error"}`}
            >
              {message}
            </div>
          )}

          <form className="forget-password-form" onSubmit={handleSubmit}>
            <div className="input-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="input-group">
              <label>Student Number</label>
              <input
                type="text"
                name="studentNumber"
                value={form.studentNumber}
                onChange={handleChange}
                placeholder="Enter your student number"
                required
              />
            </div>

            <div className="input-group">
              <label>New Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  name="newPassword"
                  value={form.newPassword}
                  onChange={handleChange}
                  placeholder="Enter new password"
                  required
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>

              {form.newPassword && (
                <ul className="password-requirements">
                  <li className={isLengthValid ? "valid" : ""}>At least 7 characters</li>
                  <li className={hasUpperCase ? "valid" : ""}>At least 1 uppercase letter</li>
                  <li className={hasNumber ? "valid" : ""}>At least 1 number</li>
                  <li className={hasSpecialChar ? "valid" : ""}>At least 1 special character</li>
                </ul>
              )}
            </div>

            <div className="input-group">
              <label>Confirm New Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm new password"
                  required
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? "Processing..." : "Reset Password"}
            </button>

            <button type="button" onClick={handleClear} className="clear-btn">
              Clear
            </button>

            <button type="button" onClick={() => navigate("/login")} className="return-btn">
              Return to Login
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
