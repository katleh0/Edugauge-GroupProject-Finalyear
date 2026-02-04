// src/pages/EFundiTest.js
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from "react-router-dom";
import api from "../APIservices/api";
import './EFundiTest.css';
import TestTimer from './TestTimer'; 

function EFundiTest() {
  const navigate = useNavigate();

  const pages = [
    { question_id: 1, question: "Select the option to which one can access files, videos and etc provided by lecturers", options: ["1) Test & Quizzes", "2) Resources", "3) Profile Icon", "4) eFundi Icon"], name: "q1", image: "/question1.png" },
    { question_id: 2, question: "Select the option to which one can locate the lecturer's contact information on site?", options: ["1) eFundi Icon", "2) Profile Icon", "3) Site Info", "4) View All Modules"], name: "q2", image: "/question2.png" },
    { question_id: 3, question: "Which option allows a student to view and access their results?", options: ["1) View All Modules", "2) Study Guide", "3) Gradebook", "4) New Messages"], name: "q3", image: "/question3.png" },
    { question_id: 4, question: "Select the option which allows a student to complete their Tests and Quizzes?", options: ["1) Assignments", "2) Test & Quizzes", "3) Site Info", "4) Contact Us"], name: "q4", image: "/question4.png" },
    { question_id: 5, question: "Where can students find messages and announcements posted by their lecturers?", options: ["1) Announcements", "2) Module Tab", "3) Recent Announcements", "4) Gradebook", "5) Option 1) and 3)"], name: "q5", image: "/question5.png" },
    { question_id: 6, question: "In the image above, which button would one submit their answers to a test and quiz?", options: ["1) Submit for Grading", "2) Previous", "3) Exit", "4) Save"], name: "q6", image: "/question6.png" },
    { question_id: 7, question: "Where can one view all their modules?", options: ["1) Recent Announcements", "2) Module Tab", "3) View All Modules", "4) Help"], name: "q7", image: "/question7.png" },
    { question_id: 8, question: "If a student is having trouble with eFundi, where can they find assistance?", options: ["1) Recent Announcements", "2) Module Tab", "3) View All Modules", "4) Help"], name: "q8", image: "/question8.png" },
    { question_id: 9, question: "For a student to save their progress on a test and quiz, which button would they select?", options: ["1) Submit for Grading", "2) Previous", "3) Exit", "4) Save"], name: "q9", image: "/question6.png" },
    { question_id: 10, question: "For a student to toggle or go backward and forward between questions, which button would they select?", options: ["1) Submit for Grading", "2) Both Option 2) and 3)", "3) Previous", "4) Next", "5) Save"], name: "q10", image: "/question10.png" }
  ];

  const [currentPage, setCurrentPage] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const STORAGE_KEY = `efundi_answers_${localStorage.getItem('student_number')}`;

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return navigate('/login');
    
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setAnswers(JSON.parse(saved));
    setLoading(false);
  }, [navigate]);

  useEffect(() => {
    if (!loading) localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
  }, [answers, loading]);

  const handleNext = () => setCurrentPage(p => p < pages.length - 1 ? p + 1 : p);
  const handlePrevious = () => setCurrentPage(p => p > 0 ? p - 1 : p);

  const handleAnswerChange = (value) => {
    setAnswers(prev => ({ ...prev, [pages[currentPage].name]: value }));
  };

  const handleSubmit = async () => {
    try {
      const answersArray = pages.map(q => ({
        question_id: q.question_id,
        selected_option: answers[q.name] || ''
      })).filter(a => a.selected_option);

      await api.post('/submit-answers', { assessmentId: 1, answers: answersArray });
      localStorage.removeItem(STORAGE_KEY);
      setShowSuccessModal(true);
    } catch (err) {
      console.error("Submission error:", err);
      alert("Submission failed. Please try again.");
    }
  };

  const handleTimeExpire = () => {
    alert("Time is up! Your answers will be auto-submitted.");
    handleSubmit();
  };

  if (loading) return <div className="efundi-test-page">Loading...</div>;
  const currentQ = pages[currentPage];

  return (
    <div className="efundi-test-page">
      {/* ⬇️ TIMER ADDED HERE ⬇️ */}
      <TestTimer duration={900} onExpire={handleTimeExpire} />

      <div className="layout">
        <main className="main">
          <header className="main-header">
            <h1 className="header-title">eFundi Readiness Test</h1>
           
          </header>

          <div className="content">
            <div className="content-body">
              <div className="content-box">
                <h2>Question {currentPage + 1}</h2>
                {currentQ.image && (
                  <img 
                    src={currentQ.image} 
                    alt={`Question ${currentPage + 1}`} 
                    className="calendar-image" 
                    onError={(e) => e.target.style.display = "none"} 
                  />
                )}
                <p>{currentQ.question}</p>
                <div className="options-container">
                  {currentQ.options.map((opt, i) => (
                    <div key={i} className="option-item">
                      <input
                        type="radio"
                        id={`${currentQ.name}-${i}`}
                        name={currentQ.name}
                        value={opt}
                        checked={answers[currentQ.name] === opt}
                        onChange={() => handleAnswerChange(opt)}
                      />
                      <label htmlFor={`${currentQ.name}-${i}`}>{opt}</label>
                    </div>
                  ))}
                </div>

                
              </div>
            </div>
            <section className="button-section">
                  <button className="btn previous-btn" onClick={handlePrevious} disabled={currentPage === 0}>Previous</button>
                  <div className="center-buttons">
                    {currentPage < pages.length - 1 ? (
                      <button className="btn next-btn" onClick={handleNext}>Next</button>
                    ) : (
                      <button className="btn submit-btn" onClick={handleSubmit}>Submit</button>
                    )}
                     {currentPage < pages.length - 1 && (
                    <button className="btn save-btn" onClick={() => alert("Answers saved locally")}>Save</button>
                  )}
                  </div>
                </section>
          </div>

          {showSuccessModal && (
            <div className="popup-overlay">
              <div className="popup-box">
                <p>You have successfully submitted!</p>
                <button 
                  className="btn submit-btn" 
                  onClick={() => {
                    setShowSuccessModal(false);
                    navigate('/dashboard');
                  }}
                >
                  OK
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default EFundiTest;