// src/pages/DigitalLiteracyBeginAssessment.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from "../APIservices/api";
import './DigitalLiteracyBeginAssessment.css';

  function DigitalLiteracyBeginAssessment() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAttempts = async () => {
      try {
        const response = await api.get('/student/grades');
      } catch (err) {
        console.error("Failed to fetch attempts:", err);
        // Don't disable access even if fetch fails
      } finally {
        setIsLoading(false);
      }
    };

    fetchAttempts();
  }, []);

  const handleBegin = () => {
    navigate('/digitalLiteracyTest');
  };

  const handleCancel = () => {
    navigate(-1);
  };

  return (
    <div className="begin-assessment-page">
      <h1 className="page-title">Begin Assessment</h1>
      
      <h2 className="assessment-title">"Digital Literacy Test"</h2>

      <div className="info-box">
        <p>
          This assessment has a <strong>time limit of 30 minutes</strong>.
        </p>
        <p>
          Once you click "Begin Assessment," you will have 30 minutes to complete this assessment. It will be submitted at that time, regardless of whether you have answered all the questions.
        </p>
        <p>
          This assessment is <strong> not linear</strong>, which means you will <strong> be able to go back</strong> to a previous question after clicking Next.
        </p>
        <p>
          Your highest score will be recorded.
        </p>
        <p>
          Any saved work will be <strong>automatically submitted</strong> after 30 minutes.
        </p>
      </div>

      <div className="warning-box">
        <p>
          To prevent issues, open only one assessment at a time. Opening multiple assessments or reviewing older assessments at the same time may cause issues with your current submission.
        </p>
      </div>

      <div className="button-group">
        {isLoading ? (
          <p>Loading...</p>
        ) : (
          <>
            <button className="begin-btn" onClick={handleBegin}>
              Begin Assessment
            </button>
            <button className="cancel-btn" onClick={handleCancel}>
              Cancel
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default DigitalLiteracyBeginAssessment;