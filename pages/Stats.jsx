import React, { useEffect, useState } from "react";
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

import api from "../APIservices/api";
import "./Stats.css";

const Stats = () => { // Removed { students = [] }
  // Digital Literacy Test headings
  const headings = [
    "File & Folder Management",
    "Microsoft Word",
    "Microsoft PowerPoint",
    "Microsoft Excel",
    "Digital Collaboration & Cloud",
    "Academic Practices",
    "Word Referencing & Shortcuts"
  ];

  const [studentsList, setStudents] = useState([]);
  const [headingAverages, setHeadingAverages] = useState([]);

useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get("/students"); // all students endpoint
        setStudents(response.data);
      } catch (error) {
        console.error("Error fetching stats:", error);
      }
    };
    fetchStats();
  }, []);
  useEffect(() => {
  const fetchHeadingStats = async () => {
    try {
      const response = await api.get("/stats/digital-headings");
      setHeadingAverages(response.data);
    } catch (error) {
      console.error("Error fetching heading stats:", error);
    }
  };
  fetchHeadingStats();
}, []);

  // Extract grades - CORRECTED to use studentsList
  const digitalGrades = studentsList.map(s => s.digitalGrade || 0);
  const efundiGrades = studentsList.map(s => s.eFundiGrade || 0);

  // Helper functions (omitted for brevity, they remain unchanged)
  const average = (grades) =>
    grades.length ? (grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(2) : 0;

  const median = (grades) => {
    if (!grades.length) return 0;
    const sorted = [...grades].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 !== 0
      ? sorted[mid]
      : ((sorted[mid - 1] + sorted[mid]) / 2).toFixed(2);
  };

  const stdDev = (grades) => {
    if (!grades.length) return 0;
    const mean = grades.reduce((a, b) => a + b, 0) / grades.length;
    const variance = grades.reduce((acc, g) => acc + (g - mean) ** 2, 0) / grades.length;
    return Math.sqrt(variance).toFixed(2);
  };

  const passThreshold = 50;
  const passRate = (grades) =>
    grades.length
      ? ((grades.filter((g) => g >= passThreshold).length / grades.length) * 100).toFixed(1)
      : 0;

  const gradeDistribution = (grades) => {
    const ranges = [0, 20, 40, 60, 80, 100];
    const counts = ranges.slice(0, -1).map(() => 0);
    grades.forEach((g) => {
      for (let i = 0; i < ranges.length - 1; i++) {
        if (g >= ranges[i] && g < ranges[i + 1]) {
          counts[i]++;
          break;
        }
      }
    });
    return counts.map((count, i) => ({
      range: `${ranges[i]}-${ranges[i + 1]}%`,
      count,
      percent: grades.length ? ((count / grades.length) * 100).toFixed(1) : 0,
    }));
  };

  const correlation = (x, y) => {
    const n = x.length;
    if (n === 0) return 0;
    const meanX = x.reduce((a, b) => a + b, 0) / n;
    const meanY = y.reduce((a, b) => a + b, 0) / n;
    const numerator = x.map((xi, i) => (xi - meanX) * (y[i] - meanY)).reduce((a, b) => a + b, 0);
    const denominator = Math.sqrt(
      x.map((xi) => (xi - meanX) ** 2).reduce((a, b) => a + b, 0) *
      y.map((yi) => (yi - meanY) ** 2).reduce((a, b) => a + b, 0)
    );
    return denominator ? (numerator / denominator).toFixed(2) : 0;
  };

  // Calculations
  const digitalAverage = average(digitalGrades);
  const efundiAverage = average(efundiGrades);

  const digitalMedian = median(digitalGrades);
  const efundiMedian = median(efundiGrades);

  const digitalStdDev = stdDev(digitalGrades);
  const efundiStdDev = stdDev(efundiGrades);

  const digitalPassRate = passRate(digitalGrades);
  const efundiPassRate = passRate(efundiGrades);

  const digitalDistribution = gradeDistribution(digitalGrades);
  const efundiDistribution = gradeDistribution(efundiGrades);

  

  const worstHeadings = [...headingAverages].sort((a, b) => a.average - b.average).slice(0, 3);
  const bestHeadings = [...headingAverages].sort((a, b) => b.average - a.average).slice(0, 3);

  const digitalEfundiCorrelation = correlation(digitalGrades, efundiGrades);

 // ... (all your imports and data fetching remain the same)

return (
  <div className="page-container">
    <main className="main-content">
      <header className="main-header">
        <h1 className="header-title">Student Statistics</h1>
      </header>

      {/* KPI Summary Row */}
      <div className="kpi-row">
        <div className="kpi-card">📊 Digital Avg: {digitalAverage}%</div>
        <div className="kpi-card">📊 eFundi Avg: {efundiAverage}%</div>
        <div className="kpi-card">✅ Digital Pass Rate: {digitalPassRate}%</div>
        <div className="kpi-card">✅ eFundi Pass Rate: {efundiPassRate}%</div>
      </div>

      {/* TOP SECTION: Fits FULLY in viewport — NO SCROLL */}
      <div className="stats-top-section">
        <div className="stat-card">
          <h2>Digital Literacy Test</h2>
          <ResponsiveContainer width="100%" height="70%">
            <BarChart data={digitalDistribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="range" />
              <YAxis label={{ value: "Students", angle: -90, position: "insideLeft" }} />
              <Tooltip formatter={(value) => [`${value} students`, 'Count']} />
              <Legend />
              <Bar dataKey="count" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="stat-card">
          <h2>eFundi Readiness Test</h2>
          <ResponsiveContainer width="100%" height="70%">
            <BarChart data={efundiDistribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="range" />
              <YAxis label={{ value: "Students", angle: -90, position: "insideLeft" }} />
              <Tooltip formatter={(value) => [`${value} students`, 'Count']} />
              <Legend />
              <Bar dataKey="count" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="stat-card">
          <h2>Average Score per Heading</h2>
          <table className="stats-table">
            <thead>
              <tr>
                <th>Heading</th>
                <th>Average Score</th>
              </tr>
            </thead>
            <tbody>
              {headingAverages.map((h) => (
                <tr key={h.heading}>
                  <td>{h.heading}</td>
                  <td>{h.average.toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* BOTTOM SECTION: Scrollable if needed */}
      <div className="stats-bottom-section">
        <div className="stat-card performance-card">
          <h2>Worst Performing Headings</h2>
          <ul>
            {worstHeadings.map((h, index) => (
              <li key={index}>{h.heading}: {h.average.toFixed(2)}%</li>
            ))}
          </ul>
        </div>

        <div className="stat-card performance-card">
          <h2>Best Performing Headings</h2>
          <ul>
            {bestHeadings.map((h, index) => (
              <li key={index}>{h.heading}: {h.average.toFixed(2)}%</li>
            ))}
          </ul>
        </div>
        <div className="stat-card">
          <h2>Median & Spread</h2>
          <p><strong>Digital:</strong> Median: {digitalMedian}% | Std Dev: {digitalStdDev}</p>
          <p><strong>eFundi:</strong> Median: {efundiMedian}% | Std Dev: {efundiStdDev}</p>
        </div>
      </div>
    </main>
  </div>
);

};

export default Stats;