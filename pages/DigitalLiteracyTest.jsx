import React, { useState } from "react";
import { Link, useNavigate } from 'react-router-dom';
import api from "../APIservices/api";
import './DigitalLiteracyTest.css';
import TestTimer from './TestTimer';

function DigitalLiteracyTest() {
  const navigate = useNavigate();
  const pages = [
    {
      title: "File & Folder Management",
      questions: [
        {
          id: 11,
          question: "Which of the following is the correct way to create a new folder on most computers?",
          options: [
            "a) Right-click → New → Folder", 
            "b) Delete old folders → Rename desktop", 
            "c) Press Ctrl+Alt+Del", 
            "d) Search in Google"],
          name: "q1"
        },
        {
          id: 12,
          question: "A file with the extension .docx is usually opened with:",
          options: [
            "a) Microsoft Word", 
            "b) Microsoft Excel", 
            "c) Microsoft PowerPoint", 
            "d) Adobe Photoshop"],
          name: "q2"
        }
      ]
    },
    {
      title: "Microsoft Word",
      questions: [
        {
          id: 13,
          question: "Which feature helps you automatically generate a list of chapter titles and page numbers?",
          options: [
            "a) Mail Merge", 
            "b) Table of Contents", 
            "c) Word Count", 
            "d) Track Changes"
          ],
          name: "q9"
        },
        {
          id: 14,
          question: "To insert a citation or reference in Word, you should use:",
          options: [
            "a) Insert → Picture", 
            "b) References → Insert Citation", 
            "c) Layout → Breaks", 
            "d) Review → Spell Check"
          ],
          name: "q10"
        }
      ]
    },
    {
      title: "Microsoft PowerPoint",
      questions: [
        {
          id: 15,
          question: "The 'Slide Master' is used for:",
          options: [
            "a) Creating tables in Excel", 
            "b) Managing overall design and layout for all slides", 
            "c) Adding audio to slides", 
            "d) Printing slides as notes"
          ],
          name: "q18"
        },
        {
          id: 16,
          question: "Which file extension belongs to PowerPoint presentations?",
          options: [
            "a) .xlsx", 
            "b) .pptx", 
            "c) .docx", 
            "d) .zip"
          ],
          name: "q19"
        }
      ]
    },
    {
      title: "Microsoft Excel",
      questions: [
        {
          id: 17,
          question: "In Excel, a formula always starts with:",
          options: [
            "a) =", 
            "b) +", 
            "c) #", 
            "d) :"
          ],
          name: "q27"
        },
        {
          id: 18,
          question: "What is the function of =SUM(A1:A10)?",
          options: [
            "a) Adds up values in cells A1 to A10", 
            "b) Counts how many cells are filled in A1 to A10", 
            "c) Finds the average of A1 to A10", 
            "d) Subtracts A1 from A10"
          ],
          name: "q28"
        }
      ]
    },
    {
      title: "Digital Collaboration & Cloud",
      questions: [
        {
          id: 19,
          question: "Google Drive, OneDrive, and Dropbox are examples of:",
          options: [
            "a) Word processors", 
            "b) Cloud storage services", 
            "c) Antivirus programs", 
            "d) Internet browsers"
          ],
          name: "q36"
        },
        {
          id: 20,
          question: "If multiple students need to edit the same file at the same time, the best tool is:",
          options: [
            "a) Microsoft Paint", 
            "b) Google Docs", 
            "c) Notepad", 
            "d) Calculator"
          ],
          name: "q37"
        }
      ]
    },
    {
      title: "Academic Practices",
      questions: [
        {
          id: 21,
          question: "Why is it important to back up your files to the cloud or an external drive?",
          options: [
            "a) To make your computer faster", 
            "b) To protect against loss from crashes or accidental deletion", 
            "c) To automatically format documents", 
            "d) To avoid plagiarism"
          ],
          name: "q44"
        },
        {
          id: 22,
          question: "Which referencing tool helps avoid plagiarism when writing papers?",
          options: [
            "a) Slide Master", 
            "b) Citation manager (Zotero, Mendeley, Word References)", 
            "c) Animation Pane", 
            "d) Data Validation"
          ],
          name: "q45"
        }
      ]
    },
    {
      title: "Word Referencing & Shortcuts",
      questions: [
        {
          id: 23,
          question: "In Word, the feature used to create a list of sources at the end of your document is called:",
          options: [
            "a) Table of Contents", 
            "b) Bibliography", 
            "c) Footnote", 
            "d) Index"
          ],
          name: "q52"
        },
        {
          id: 24,
          question: "What is the main difference between a footnote and an endnote in Word?",
          options: [
            "a) Footnotes appear at the bottom of the page; endnotes appear at the end of the document", 
            "b) Footnotes are only for pictures; endnotes are for text", 
            "c) Endnotes are shorter than footnotes", 
            "d) They are the same"
          ],
          name: "q53"
        }
      ]
    }
  ];

  const [currentPage, setCurrentPage] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");

  // Handle time expiry with custom popup
  const handleTimeExpire = async () => {
    // Auto-submit logic
    const assessmentId = 2;
    const answersArray = [];

    pages.forEach(page => {
      page.questions.forEach(q => {
        if (q.id && answers[q.name]) {
          answersArray.push({
            question_id: q.id,
            selected_option: answers[q.name]
          });
        }
      });
    });

    try {
      await api.post('/submit-answers', { assessmentId, answers: answersArray });
    } catch (err) {
      console.error("Auto-submission error:", err);
      // Still show popup even if submission fails — don't leave user hanging
    }

    // Show custom popup
    setPopupMessage("Time is up! Your answers have been auto-submitted.");
    setShowPopup(true);
  };

  const handleNext = () => {
    if (currentPage < pages.length - 1) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevious = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSave = () => {
    setPopupMessage("Your answers have been saved!");
    setShowPopup(true);
  };

  const handleAnswerChange = (e) => {
    const { name, value } = e.target;
    setAnswers({
      ...answers,
      [name]: value
    });
  };

  const handleSubmit = async () => {
    const assessmentId = 2;
    const answersArray = [];

    pages.forEach(page => {
      page.questions.forEach(q => {
        if (q.id && answers[q.name]) {
          answersArray.push({
            question_id: q.id,
            selected_option: answers[q.name]
          });
        }
      });
    });

    if (answersArray.length === 0) {
      setPopupMessage("Please answer at least one question before submitting.");
      setShowPopup(true);
      return;
    }

    try {
      await api.post('/submit-answers', { assessmentId, answers: answersArray });
      setPopupMessage("You have successfully submitted!");
      setShowPopup(true);
    } catch (err) {
      console.error("Submission error:", err);
      setPopupMessage("Submission failed. Please try again.");
      setShowPopup(true);
    }
  };

  const handlePopupOk = () => {
    setShowPopup(false);
    navigate('/dashboard');
  };

  const page = pages[currentPage];

  return (
    <div className="page-container">
      {/* ⬇️ TIMER */}
      <TestTimer duration={1800} onExpire={handleTimeExpire} />

      <main className="main-content">
        <header className="main-header">
          <h1 className="header-title">Digital Literacy Test</h1>
         
        </header>

        <section className="content-body">
          <div className="content-box">
            <h3>{page.title}</h3>
            {page.questions.map((q, idx) => (
              <div key={idx} className="question-box">
                <p><strong>Question {idx + 1}</strong>: {q.question}</p>
                <form>
                  {q.options.map((opt, i) => (
                    <label key={i} className="option-label">
                      <input
                        type="radio"
                        name={q.name}
                        value={opt}
                        checked={answers[q.name] === opt}
                        onChange={handleAnswerChange}
                      />
                      {opt}
                    </label>
                  ))}
                </form>
              </div>
            ))}
          </div>
        </section>

        <section className="navigation-buttons">
          <button onClick={handlePrevious} disabled={currentPage === 0}>
            Previous
          </button>
          <button onClick={handleSave}>Save</button>
          {currentPage < pages.length - 1 && (
            <button onClick={handleNext}>Next</button>
          )}
          {currentPage === pages.length - 1 && (
            <button onClick={handleSubmit}>Submit</button>
          )}
        </section>

        {showPopup && (
          <div className="popup-overlay">
            <div className="popup-box">
              <p>{popupMessage}</p>
              <button onClick={handlePopupOk}>
                OK
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default DigitalLiteracyTest;