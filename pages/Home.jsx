import React from "react";
import { Link } from "react-router-dom";
import "./home.css";

const Home = () => {
  return (
    <div className="home">
      {/* --- Hero Section --- */}
      <div className="hero-section">
        <div className="hero-text">
          <h1>Welcome to EduGauge</h1>
          <h2>Empowering Students for Success in a Digital Learning World</h2>
          <p>
            In today’s rapidly evolving educational landscape, digital readiness is essential. EduGauge helps incoming university students assess and improve their digital skills, ensuring they are fully prepared to engage with Learning Management Systems (LMS) like eFundi, Moodle, or Blackboard.
          </p>
          <Link to="/login" className="login-cta">
            Go to Login
          </Link>
        </div>
        <div className="hero-image">
          <img src="/Eduguage-logo.jpg" alt="EduGauge App" />
        </div>
      </div>

      {/* --- Info Section --- */}
      <div className="info-section">
        <div className="info-card">
          <h2>Why EduGauge?</h2>
          <p>
            EduGauge bridges the gap between students and lecturers, providing insights into digital literacy levels and academic readiness. It ensures students are confident and capable of navigating university LMS platforms.
          </p>
        </div>
        <div className="info-card">
          <h2>When to Use</h2>
          <p>
            EduGauge is ideal at the start of each semester to assess readiness, during coursework for tracking progress, or anytime students wish to strengthen their digital competencies.
          </p>
        </div>
        <div className="info-card">
          <h2>Our Mission</h2>
          <p>
            To empower students with essential digital skills, helping them succeed in online and blended learning environments while promoting institutional resilience.
          </p>
        </div>
        <div className="info-card">
          <h2>Our Vision</h2>
          <p>
            To create a sustainable, student-led platform that enhances digital literacy, fosters practical experience in software development, and prepares students for the demands of the modern educational ecosystem.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;
