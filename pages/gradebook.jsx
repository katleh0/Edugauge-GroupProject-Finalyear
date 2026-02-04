import React, { useEffect, useState, useCallback } from 'react';
import "./gradebook.css";
import { Link, useNavigate } from 'react-router-dom';
import api from "../APIservices/api";

const Gradebook = () => { 
    const [grades, setGrades] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [role, setRole] = useState(null);
    const [studentName, setStudentName] = useState('');
    const [digitalResources, setDigitalResources] = useState([]);
    const [efundiResources, setEfundiResources] = useState([]);
    const navigate = useNavigate();

    const formatGradesByStudent = (rawGrades) => {
        const studentsMap = {};
        const MAX_MARKS = {
            'Digital Literacy Test': 14,
            'eFundi Readiness Test': 10,
        };
        
        rawGrades.forEach(grade => {
            const { student_name, assessment_title, highest_marks, grade_id } = grade;
            
            if (!studentsMap[student_name]) {
                studentsMap[student_name] = { student_name: student_name, records: [] };
            }
            
            studentsMap[student_name].records.push({
                grade_id,
                assessment_title,
                marks: highest_marks,
                max: MAX_MARKS[assessment_title] || 'N/A'
            });
        });
        
        return Object.values(studentsMap);
    };

    const getDigitalLiteracyGrade = useCallback(() => grades.find(grade => grade.assessment_id === 2), [grades]);
    const getEFundiReadinessGrade = useCallback(() => grades.find(grade => grade.assessment_id === 1), [grades]);

    useEffect(() => {
        let token = null;
        let API_URL = null;
        let currentRole = null;
        let studentNumber = null;

        const studentToken = localStorage.getItem('token');
        const adminToken = localStorage.getItem('adminToken');
        const studentData = localStorage.getItem('student'); 

        if (adminToken) {
            currentRole = 'admin';
            token = adminToken;
            API_URL = `http://localhost:5000/admin/grades/all`;
        } else if (studentToken && studentData) {
            try {
                const student = JSON.parse(studentData);
                studentNumber = student.student_number;
                setStudentName(`${student.Fname} ${student.Lname}`); 

                if (!studentNumber) throw new Error('Student number missing in data.');

                currentRole = 'student';
                token = studentToken;
                API_URL = `http://localhost:5000/student/grades`;
            } catch (err) {
                console.error('Error parsing student data:', err);
                setError('Invalid student data format. Redirecting to login.');
                setLoading(false);
                navigate('/login');
                return;
            }
        }

        if (!token) {
            setError('Missing login credentials. Redirecting.');
            setLoading(false);
            navigate('/login');
            return;
        }

        setRole(currentRole);

        fetch(API_URL, {
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        })
        .then(res => {
            if (!res.ok) {
                 return res.json().then(errorData => {
                    throw new Error(`HTTP error! Status: ${res.status}. ${errorData.message || 'Failed to fetch grades'}`);
                });
            }
            return res.json();
        })
        .then(data => {
            setGrades(data.grades || []);
            // Clear error if grades loaded successfully
            setError(null);
        })
        .catch(err => {
            console.error('Grades error:', err);
            // Only set error for actual errors, not missing grades
            if (!err.message.includes('No grades found')) {
                setError(err.message || 'Could not load grades');
            }
        })
        .finally(() => setLoading(false));

    }, [navigate]); 

    useEffect(() => {
        if (role !== 'student') return;

        const fetchResourcesAndPerformance = async () => {
            const token = localStorage.getItem('token');
            if (!token) return;

            try {
                const headers = { Authorization: `Bearer ${token}` };
                const resResp = await api.get("/resources", { headers });
                const allResourcesNormalized = (Array.isArray(resResp.data) ? resResp.data : (resResp.data.resources || [])).map(res => ({
                    ...res,
                    name: res.name || res.resource_name,
                    description: res.description || "",
                    category: res.category || ""
                }));

                let digRecs = [];
                let efRecs = [];

                const digGrade = getDigitalLiteracyGrade();
                if (digGrade) {
                    try {
                        const perfResp = await api.get('/api/student/topic-performance/2', { headers });
                        const weak = perfResp.data.weakTopics || [];
                        if (weak.length > 0) {
                            // Get topic names from weak topics
                            const weakTopicNames = weak.map(w => w.topic);
                            // Filter resources that match weak topic descriptions
                            digRecs = allResourcesNormalized.filter(r => 
                                weakTopicNames.includes(r.description)
                            );
                        }
                    } catch (perfErr) {
                        console.error('Error fetching topic performance for Digital Literacy:', perfErr);
                        // Still proceed, digRecs remains empty
                    }
                }

                const efGrade = getEFundiReadinessGrade();
                if (efGrade) {
                    const total = efGrade.total_possible || 10;
                    const perc = total > 0 ? (efGrade.highest_marks / total) * 100 : 0;
                    // ADDED: Changed threshold to 60% and search by "efundi" keyword
                    if (perc < 60) {
                        efRecs = allResourcesNormalized
                            .filter(r => {
                                const nameMatch = (r.name || r.resource_name || '').toLowerCase().includes('efundi');
                                const descMatch = (r.description || '').toLowerCase().includes('efundi');
                                return nameMatch || descMatch;
                            })
                            .sort((a, b) => a.resource_id - b.resource_id)
                            .slice(0, 10);
                    }
                }

                setDigitalResources(digRecs);
                setEfundiResources(efRecs);
            } catch (e) {
                console.error('Error fetching resources or performance:', e);
            }
        };

        fetchResourcesAndPerformance();
    }, [role, grades, getDigitalLiteracyGrade, getEFundiReadinessGrade]);

    if (loading) { return ( <div className="gb-page"><main className="gb-main"><div className="gb-loading">Loading grades...</div></main></div> ); }
    // Removed error return - show table even if no grades exist yet
    if (error && !error.includes('No grades found')) {
        return ( <div className="gb-page"><main className="gb-main"><div className="gb-error">Error: {error}</div></main></div> );
    }

    

    const adminGradeData = role === 'admin' ? formatGradesByStudent(grades) : [];
    const digGrade = role === 'student' ? getDigitalLiteracyGrade() : null;
    const efGrade = role === 'student' ? getEFundiReadinessGrade() : null;

    const renderResourceTable = (resources, assessmentName) => (
        <>
            <div className="gb-test-title">Recommended Resources for {assessmentName}</div>
            <table className="gb-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Link</th>
                    </tr>
                </thead>
                <tbody>
                    {resources.length > 0 ? resources.map(res => (
                        <tr key={res.resource_id}>
                            <td>{res.name || res.resource_name}</td>
                            <td>{res.description}</td>
                            <td>
                                {res.url && res.url.startsWith('/resources/file/') ? (
                                    <a href={res.url} download={res.name || res.resource_name} className="gb-resource-btn">Download</a>
                                ) : res.url ? (
                                    <a href={res.url} target="_blank" rel="noopener noreferrer" className="gb-resource-btn">Open Link</a>
                                ) : (
                                    'No URL'
                                )}
                            </td>
                        </tr>
                    )) : (
                        <tr>
                            <td colSpan="3" style={{ textAlign: 'center' }}>No recommended resources for this assessment at this time.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </>
    );

    return (
        <div className="gb-page">
            <main className="gb-main">
                <header className="gb-header">
                    <h2 className="gb-small-title">{role === 'admin' ? 'Administrator Gradebook 📚' : `Student Gradebook - ${studentName}`}</h2>
                
                </header>

                <section className="gb-content">
                    <div className="gb-test-title">Test Results</div>
                    <table className="gb-table">
                        <thead>
                            <tr>
                                <th>{role === 'admin' ? 'Student Name' : 'Test Item'}</th>
                                <th>{role === 'admin' ? 'Assessment' : 'Marks'}</th>
                                <th>{role === 'admin' ? 'Marks Scored' : 'Due Date'}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {role === 'admin' && adminGradeData.length > 0 && adminGradeData.map(student => (
                                student.records.map((record, index) => (
                                    <tr key={record.grade_id || `${student.student_name}-${index}`}>
                                        {index === 0 && (
                                            <td className="left" rowSpan={student.records.length}>
                                                <strong>{student.student_name}</strong>
                                            </td>
                                        )}
                                        <td>{record.assessment_title}</td>
                                        <td style={{ textAlign: 'center' }}>{record.marks} / {record.max}</td>
                                    </tr>
                                ))
                            ))}
                            {role === 'student' && (
                                <>
                                    <tr>
                                        <td className="left">Digital Literacy Test</td>
                                        <td style={{ textAlign: 'center' }}> {digGrade ? 
                                            `${digGrade.highest_marks} /14` : 
                                            'No grade'
                                        }</td>
                                        <td style={{ textAlign: 'center' }}>01/03/2026</td>
                                    </tr>
                                    <tr>
                                        <td className="left">eFundi Readiness Test</td>
                                        <td style={{ textAlign: 'center' }}>  {efGrade ? 
                                            `${efGrade.highest_marks} /10` : 
                                            'No grade'
                                        }</td>
                                        <td style={{ textAlign: 'center' }}>01/03/2026</td>
                                    </tr>
                                </>
                            )}
                            
                            {(role === 'admin' && adminGradeData.length === 0) ? (
                                <tr>
                                    <td colSpan="3" style={{ textAlign: 'center' }}>No grades available yet. The table will update once assessments are completed.</td>
                                </tr>
                            ) : null}
                        </tbody>
                    </table>
                    {role === 'student' && digGrade && renderResourceTable(digitalResources, "Digital Literacy Test")}
                    {role === 'student' && efGrade && renderResourceTable(efundiResources, "eFundi Readiness Test")}
                </section>
            </main>
        </div>
    );
};

export default Gradebook;