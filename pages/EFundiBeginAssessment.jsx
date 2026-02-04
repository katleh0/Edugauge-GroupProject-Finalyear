// src/pages/EFundiBeginAssessment.js
import React from 'react';
import { useNavigate } from 'react-router-dom';
import './EFundiBeginAssessment.css'; // We'll create this next

function EFundiBeginAssessment() {
  const navigate = useNavigate();

  const handleBegin = () => {
    navigate('/eFundiTest'); // This takes user to your existing EFundiTest page
  };

  const handleCancel = () => {
    navigate(-1); // Go back to previous page (e.g., dashboard)
  };

  return (
    <div className="begin-assessment-page">
      <h1 className="page-title">Begin Assessment</h1>
      
      <h2 className="assessment-title">"eFundi Readiness Test"</h2>

      <div className="info-box">
        <p>
          This assessment has a <strong>time limit of 15 minutes</strong> and <strong>allows multiple attempts.</strong>
        </p>
        <p>
          Once you click "Begin Assessment," you will have 15 minutes to complete this assessment. It will be submitted at that time, regardless of whether you have answered all the questions.
        </p>
        <p>
          You can submit this assessment more than once(s). If multiple submissions are allowed, answers from previous attempts will not be available within the assessment during subsequent attempts. Your highest score will be recorded.
        </p>
        <p>
          Any saved work will be <strong>automatically submitted</strong> after 15 minutes.
        </p>
      </div>

      <div className="warning-box">
        <p>
          To prevent issues, open only one assessment at a time. Opening multiple assessments or reviewing older assessments at the same time may cause issues with your current submission.
        </p>
      </div>

      <div className="button-group">
        <button className="begin-btn" onClick={handleBegin}>
          Begin Assessment
        </button>
        <button className="cancel-btn" onClick={handleCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}

export default EFundiBeginAssessment;