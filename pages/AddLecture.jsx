import React, { useEffect, useState } from "react";
import { Link } from 'react-router-dom';
import "./AddLecture.css";
import api from '../APIservices/api';

function AddLecture({ initialLecturers = [], onSubmit, onDelete }) {
  const [lecturers, setLecturers] = useState(initialLecturers);
  // Removed duplicate filteredLecturers state
  const [selectedLecturer, setSelectedLecturer] = useState(null);
  
  const [formData, setFormData] = useState({
    lecturerNumber: "",
    name: "",
    title: "",
    email: "",
    password: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [editId, setEditId] = useState(null);
  const [token, setToken] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const adminData = localStorage.getItem('admin');

    if (!storedToken || !adminData) {
      setError('Missing token or admin data');
      setLoading(false);
      return;
    }

    setToken(storedToken);
    setLoading(false);

    // Fetch lecturers
    const fetchLecturers = async () => {
      const res = await fetch("http://localhost:5000/lecturers", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      });
      const data = await res.json();

      const normalized = data.map((lec) => ({
        id: lec.lecturer_id,
        name: lec.Fname,
        lecturerNumber: `LEC-${lec.lecturer_id}`,
        title: lec.title || "",
        email: lec.email
      }));
      setLecturers(normalized);
      //setFilteredLecturers(normalized); // Uncomment if needed
    };

    fetchLecturers();
  }, []);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email.includes("@") ) {
      setError("Please enter a valid email address");
      return;
    }

    if (!formData.name || !formData.lecturerNumber || !formData.email || (!editId && !formData.password)) {
      setError("Please fill in all required fields");
      return;
    }

    const Fname = formData.name.trim();


    const payload = {
      Fname,
      title: formData.title,
      email: formData.email,
      ...(formData.password && { password: formData.password })
    };

    try {
      let res;
      if (editId) {
        res = await fetch(`http://localhost:5000/update-user/${editId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch("http://localhost:5000/create-user", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ role: "lecturer", ...payload })
        });
      }

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Operation failed");

      const updatedLecturer = {
        id: result.lecturer_id || editId || Date.now(),
        lecturerNumber: result.lecturer_id || editId || Date.now(),
        name: formData.name,
        title: formData.title,
        email: formData.email
      };

      if (editId) {
        setLecturers((prev) =>
          prev.map((lec) => (lec.id === editId ? updatedLecturer : lec))
        );
        setSuccessMessage("Lecturer updated successfully!");
      } else {
        setLecturers((prev) => [...prev, updatedLecturer]);
        setSuccessMessage("Lecturer created successfully!");
      }

      setFormData({ lecturerNumber: "", name: "", title: "", email: "", password: "" });
      setEditId(null);
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      setError(err.message || "Something went wrong");
    }
  };

  const handleRowClick = (lec) => {
    setFormData({
      lecturerNumber: lec.id || "",
      name: lec.name || "",
      title: lec.title || "",
      email: lec.email || "",
      password: "",
    });
    setEditId(lec.id);
  };

  const handleCancelEdit = () => {
    setFormData({ lecturerNumber: "", name: "", title: "", email: "", password: "" });
    setEditId(null);
  };

const handleDelete = async (Fname) => {
  try {
    const res = await fetch(`http://localhost:5000/user/delete-by-name?role=lecturer&Fname=${encodeURIComponent(Fname)}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const deleteResult = await res.json();
    if (!res.ok) throw new Error(deleteResult.message || "Failed to delete lecturer");

    const updatedList = lecturers.filter((lec) => lec.name.split(" ")[0] !== Fname);
    setLecturers(updatedList);
    //setFilteredLecturers(updatedList);
    setSuccessMessage(`Lecturer ${Fname} deleted successfully`);
    setTimeout(() => setSuccessMessage(""), 3000);
  } catch (err) {
    console.error("Error deleting lecturer:", err);
    setError(err.message);
  }
};


  
  if (loading) return <p>Loading...</p>;
  if (error) return <p className="error-message">{error}</p>;


const filteredLecturers = lecturers.filter((lec) =>
  (lec.name?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
  (lec.lecturerNumber?.toLowerCase() || "").includes(searchTerm.toLowerCase())
);

  
  return (
    <div className="page-wrapper">
      <main className="main-content">
        <header className="main-header">
          <h1 className="header-title">{editId ? "Edit Lecturer" : "Add Lecturer"}</h1>
        </header>

        <div className="add-lecture-container">
          {/* Left Panel: Form */}
          <div className="add-lecture-form">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Lecturer Number:</label>
                <input
                  type="text"
                  name="lecturerNumber"
                  value={formData.lecturerNumber}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Full Name:</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Title:</label>
                <input type="text" name="title" value={formData.title} onChange={handleChange} />
              </div>

              <div className="form-group">
                <label>Email:</label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} />
              </div>

              <div className="form-group">
                <label>
                  {editId ? "New Password (leave blank to keep current)" : "Password:"}
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required={!editId}
                />
              </div>

              <div className="actions">
                <button type="submit">{editId ? "Update" : "Add"}</button>
                {editId && (
                  <button type="button" className="cancel-edit-btn" onClick={handleCancelEdit}>
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Right Panel: Table */}
          <div className="lecturer-table-panel">
            <input
              type="text"
              placeholder="Search by full name or lecturer number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            {successMessage && (
              <div className="success-message">{successMessage}</div>
            )}

            <div className="lecturer-list">
              <ul>
                 {filteredLecturers.map((lec) => (
                  <li key={lec.id}>
                    <span>
                      {lec.title} {lec.name} ({lec.lecturerNumber}) - {lec.email}
                    </span>
                  <div>
                    <button className="change-btn" onClick={() => handleRowClick(lec)}>
                      Change
                    </button>
                    <button className="delete-btn" onClick={() => handleDelete(lec.name.split(" ")[0])}>
                        Delete
                      </button>

                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default AddLecture;