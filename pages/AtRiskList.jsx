import React, { useState, useEffect } from "react";
import { Link } from 'react-router-dom';
import api from '../APIservices/api';
import "./AtRiskList.css";
import * as XLSX from 'xlsx'; // ← Add xlsx

const AtRiskList = () => {
  const [students, setStudents] = useState([]);
  const [filter, setFilter] = useState("");
  const passThreshold = 30; 

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await api.get("/students/at-risk"); 
        
        const parsePercentage = (gradeString) => {
          const match = gradeString.match(/(\d+\.?\d*)%/);
          return match ? parseFloat(match[1]) : 0;
        };

        const transformedStudents = response.data.atRiskStudents.map(student => {
          const numericAverage = parsePercentage(student['Average Grade']);
          
          return {
            name: student.Name,
            number: student['Student Number'],
            email: student.Email,
            digitalGradeDisplay: student['Digital Literacy Grade'],
            efundiGradeDisplay: student['eFundi Readiness Grade'],
            averageGradeDisplay: student['Average Grade'], 
            numericAverage: numericAverage,
            id: student['Student Number'],
          };
        });
        
        setStudents(transformedStudents);
      } catch (error) {
        console.error("Error fetching students:", error);
      }
    };
    fetchStudents();
  }, []);
  
  const filteredStudents = students.filter((student) => {
    const searchTerms = [
      student.name, 
      student.number, 
      student.email, 
      student.digitalGradeDisplay, 
      student.efundiGradeDisplay, 
      student.averageGradeDisplay
    ].join(" ").toLowerCase();
    
    return searchTerms.includes(filter.toLowerCase());
  });

  // ✅ Export function
  const exportToExcel = () => {
    if (filteredStudents.length === 0) {
      alert("No data to export.");
      return;
    }

    const worksheetData = filteredStudents.map(student => ({
      Name: student.name,
      "Student Number": student.number,
      Email: student.email,
      "Digital Literacy Grade": student.digitalGradeDisplay,
      "eFundi Readiness Grade": student.efundiGradeDisplay,
      "Average Grade": student.averageGradeDisplay,
    }));

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "At-Risk Students");
    XLSX.writeFile(workbook, "At-Risk_Students.xlsx");
  };

  return (
    <div className="page-container">
      <main className="main-content">
        <header className="main-header">
          <h1 className="header-title">At-risk Student List</h1>
          {/* ✅ Export Button */}
          <button 
            className="export-btn" 
            onClick={exportToExcel}
            disabled={filteredStudents.length === 0}
          >
            Export data
          </button>
        </header>
        <div className="content-body">
          <div className="content-box">
            <h2>Students Identified At-Risk</h2>

            <input
              type="text"
              placeholder="Search by name, student number, email, or grade..."
              className="filter-input"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />

            <table className="student-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Student Number</th>
                  <th>Email</th>
                  <th>eFundi Readiness Grade</th>
                  <th>Digital Literacy Grade</th>
                  <th>Average Grade</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((student) => {
                    const isBelowThreshold = student.numericAverage < passThreshold;
                    return (
                      <tr 
                        key={student.id} 
                        className={isBelowThreshold ? 'critical-risk' : ''} 
                      >
                        <td>{student.name}</td>
                        <td>{student.number}</td>
                        <td>{student.email}</td>
                        <td>{student.digitalGradeDisplay}</td>
                        <td>{student.efundiGradeDisplay}</td>
                        <td>{student.averageGradeDisplay}</td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", color: "#ccc" }}>
                      No students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AtRiskList;