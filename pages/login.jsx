import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './login.css';
import api from '../APIservices/api';

const Login = () => {
  const [formData, setFormData] = useState({
    identifier: '', // This will be either student number or email
    password: '',
  });

  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleClear = () => {
    setFormData({
      identifier: '',
      password: '',
    });
    setMessage('');
    setShowPassword(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    const { identifier, password } = formData;

    // Determine user type based on identifier
    let userType;
    if (/^\d+$/.test(identifier)) {
      // Only digits → assume student number
      userType = 'student';
    } else if (identifier.endsWith('@edu')) {
      userType = 'admin';
    } else if (identifier.endsWith('@lec')) {
      userType = 'lecturer';
    } else {
      setMessage('Invalid identifier. Student numbers must be numeric. Admin emails must end with @edu. Lecturer emails must end with @lec.');
      return;
    }

    try {
      let response;

      if (userType === 'student') {
        response = await api.post('/login', {
          student_number: identifier,
          password,
        });
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('student', JSON.stringify(response.data.student));
        localStorage.setItem('userType', 'student');
        localStorage.setItem('userRole', 'Student');
        navigate('/dashboard');

      } else if (userType === 'admin') {
        response = await api.post('/login/admin', {
          email: identifier,
          password,
        });
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('admin', JSON.stringify(response.data.admin));
        localStorage.setItem('userType', 'admin');
        localStorage.setItem('userRole', 'Admin');
        navigate('/Stats');

      } else if (userType === 'lecturer') {
        response = await api.post('/login/lecturer', {
          email: identifier,
          password,
        });
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('lecturer', JSON.stringify(response.data.lecture));
        localStorage.setItem('userType', 'lecturer');
        localStorage.setItem('userRole', 'Lecturer');
        navigate('/Stats');
      }
    } catch (error) {
      const errorMsg =
        error.response?.data?.error ||
        'Login failed. Please check your credentials and try again.';

      let validationMessage = 'Login failed. Invalid credentials.';

      if (
        errorMsg.toLowerCase().includes('not found') ||
        errorMsg.toLowerCase().includes('not registered')
      ) {
        validationMessage =
          userType === 'student'
            ? 'Student number does not exist.'
            : 'Email not registered.';
      } else if (
        errorMsg.toLowerCase().includes('password') ||
        errorMsg.toLowerCase().includes('incorrect')
      ) {
        validationMessage = 'Incorrect password.';
      }

      setMessage(validationMessage);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-left">
          <div className="logo-box">
            <img src="/Eduguage-logo.jpg" alt="EduGauge Logo" />
          </div>
          <div className="adverts-box">
            <h3>Adverts for First Year</h3>
            <p>Discover events, study tools, and campus life updates here!</p>
          </div>
        </div>

        <div className="login-right">
          <h2 className="login-title">Welcome to Edugauge</h2>
          <p className="login-subtitle">
            Please sign in to access your EduGauge account.
          </p>

          {message && (
            <div className={`message error`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            {/* Unified identifier field */}
            <label>Username</label>
            <input
              type="text"
              name="identifier"
              value={formData.identifier}
              onChange={handleChange}
              placeholder="Enter student number or email (@edu or @lec)"
              required
            />

            <label>Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter password"
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>

            <button type="submit" className="login-btn">
              Login
            </button>
            <button type="button" onClick={handleClear} className="clear-btn">
              Clear
            </button>
            

            <div className="login-links">
              
              {/* Show sign-up only if input looks like a student number */}
              <p>
                <Link to="/forgotPassword" className="turquoise-link">
                Forgot Password?
              </Link>
                New to EduGauge?{' '}
                <Link to="/SignUpPage" className="turquoise-link">
                  Sign Up
                </Link>
              </p>
              
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;