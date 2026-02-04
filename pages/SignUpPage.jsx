import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SignUpPage.css";
import api from "../APIservices/api";

const SignUpPage = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [confirmEmail, setConfirmEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [studentNumber, setStudentNumber] = useState(""); // NEW: Added student number state
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();
  
  const handleSignUp = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      setMessage("Passwords do not match!");
      return;
    }
    if (email !== confirmEmail) {
      setMessage("Emails do not match!");
      return;
    }
    if (!agreedToTerms) {
      setMessage("Please agree to the Terms and Conditions!");
      return;
    }
    if (!firstName || !lastName || !email || !password || !studentNumber) {
      setMessage("All fields are required!");
      return;
    }

    try {
      const response = await api.post("/register", {
        Fname: firstName,
        Lname: lastName,
        email: email,
        password: password,
        student_number: studentNumber
      });

      setMessage(
        `Registration successful! Your student number is: ${response.data.student_number}`
      );

      // Clear form
      setFirstName("");
      setLastName("");
      setEmail("");
      setConfirmEmail("");
      setPassword("");
      setConfirmPassword("");
      setStudentNumber(""); // NEW: Clear student number
      setAgreedToTerms(false);

      navigate("/login");
    } catch (error) {
      console.error("Registration error:", error);
      setMessage(
        error.response?.data?.error || "Registration failed. Please try again."
      );
    }
  };

  const handleClear = () => {
    setFirstName("");
    setLastName("");
    setEmail("");
    setConfirmEmail("");
    setPassword("");
    setConfirmPassword("");
    setStudentNumber(""); // NEW: Clear student number
    setAgreedToTerms(false);
    setMessage("");
  };

  // --- Password validation checks ---
  const isLengthValid = password.length >= 7;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  return (
    <div className="signup-page">
      <div className="signup-card">
        <div className="signup-left">
          <div className="logo-box">
            <img src="/Eduguage-logo.jpg" alt="EduGauge Logo" />
          </div>
          <div className="terms-box">
            <h3>Terms & Conditions</h3>
            <p>Please read and agree to continue registration.</p>
            <div className="checkbox-container">
              <input
                type="checkbox"
                id="agreeTerms"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
              />
              <label htmlFor="agreeTerms">I agree to the T&C</label>
            </div>
          </div>
        </div>

        <div className="signup-right">
          <h2 className="signup-title">Create Your Account</h2>
          <p className="signup-subtitle">
            Fill in the details below to get started.
          </p>

          {message && (
            <div
              className={`message ${
                message.includes("successful") ? "success" : "error"
              }`}
            >
              {message}
            </div>
          )}

          <form className="signup-form" onSubmit={handleSignUp}>
            <div className="input-group">
              <label>First Name</label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label>Last Name</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>

            {/* NEW: Student Number Field */}
            <div className="input-group">
              <label>Student Number</label>
              <input
                type="text"
                value={studentNumber}
                onChange={(e) => setStudentNumber(e.target.value)}
                required
                placeholder="e.g., 0120250927"
              />
            </div>

            <div className="input-group">
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label>Confirm Email</label>
              <input
                type="email"
                value={confirmEmail}
                onChange={(e) => setConfirmEmail(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label>Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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

              <ul className="password-requirements">
                <li className={isLengthValid ? "valid" : ""}>
                  At least 7 characters
                </li>
                <li className={hasUpperCase ? "valid" : ""}>
                  At least 1 uppercase letter
                </li>
                <li className={hasNumber ? "valid" : ""}>
                  At least 1 number
                </li>
                <li className={hasSpecialChar ? "valid" : ""}>
                  At least 1 special character
                </li>
              </ul>
            </div>

            <div className="input-group">
              <label>Confirm Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                >
                  {showConfirmPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <button type="submit" className="signup-btn">
              Sign Up
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="clear-btn"
            >
              Clear
            </button>

            <button
              type="button"
              onClick={() => navigate("/login")}
              className="return-btn"
            >
              Return to Login
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;