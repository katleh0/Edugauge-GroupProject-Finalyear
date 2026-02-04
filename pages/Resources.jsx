import React, { useState, useEffect, useRef } from "react";
import "./Resources.css";
import api from '../APIservices/api';

const ResourcePage = () => {
  const [worldBasedOnly, setWorldBasedOnly] = useState(true); // Default to student view
  const [efundiResources, setEfundiResources] = useState([]);

  // --- eFundi states ---
  const [efundiFile, setEfundiFile] = useState(null);
  const [efundiLinkName, setEfundiLinkName] = useState("");
  const [efundiLinkUrl, setEfundiLinkUrl] = useState("");
  const [efundiFileDescription, setEfundiFileDescription] = useState("");
  const [efundiLinkDescription, setEfundiLinkDescription] = useState("");
  const efundiFileRef = useRef(null);

  // --- Set worldBasedOnly based on user role ---
  useEffect(() => {
    const role = localStorage.getItem("userRole") || "Student";
    setWorldBasedOnly(role === "Student");
  }, []);

  // --- Load resources ---
  useEffect(() => {
    const fetchResources = async () => {
      try {
        const response = await api.get("/resources");
        const allResources = Array.isArray(response.data) ? response.data : (response.data.resources || []);
        const normalized = allResources.map(res => ({
          ...res,
          name: res.name || res.resource_name,
          type: res.url && res.url.startsWith('/resources/file/') ? 'file' : 'link',
          description: res.description || ""
        }));
        setEfundiResources(normalized.filter(r => r.category === "efundi" || !r.category));
      } catch (err) {
        alert("Failed to load resources: " + (err.response?.data?.error || err.message));
      }
    };
    fetchResources();
  }, []);

  // --- Upload file ---
  const handleUpload = async (category) => {
    if (worldBasedOnly) return; // Safety check
    const file = efundiFile;
    const description = efundiFileDescription;

    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("resource_name", file.name);
    formData.append("description", description);
    formData.append("category", category);
    formData.append("date", new Date().toISOString().split("T")[0]);

    try {
      const response = await api.post("/resources/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const newResource = {
        ...response.data,
        name: response.data.resource_name || file.name,
        type: "file",
        description,
        date: new Date().toLocaleDateString(),
        url: response.data.url || URL.createObjectURL(file),
        category,
      };

      setEfundiResources(prev => [newResource, ...prev]);

      // Clear inputs
      setEfundiFile(null);
      setEfundiFileDescription("");
      if (efundiFileRef.current) efundiFileRef.current.value = null;
    } catch (err) {
      alert("Upload failed: " + (err.response?.data?.error || err.message));
    }
  };

  // --- Add link ---
  const handleLinkUpload = async (category) => {
    if (worldBasedOnly) return; // Safety check
    const linkName = efundiLinkName;
    const linkUrl = efundiLinkUrl;
    const description = efundiLinkDescription;

    if (!linkName || !linkUrl) return;

    const payload = { 
      resource_name: linkName, 
      url: linkUrl, 
      description, 
      category, 
      date: new Date().toISOString().split("T")[0] 
    };

    try {
      const response = await api.post("/resources", payload);
      const newResource = {
        ...response.data,
        name: linkName,
        type: "link",
        url: linkUrl,
        description,
        date: new Date().toLocaleDateString(),
        category,
      };

      setEfundiResources(prev => [newResource, ...prev]);

      // Clear inputs
      setEfundiLinkName(""); 
      setEfundiLinkUrl(""); 
      setEfundiLinkDescription("");
    } catch (err) {
      alert("Failed to add link: " + (err.response?.data?.error || err.message));
    }
  };

  // --- Delete resource ---
  const handleDelete = async (id) => {
    if (worldBasedOnly) return; // Students cannot delete
    try {
      await api.delete(`/resources/${id}`);
      setEfundiResources(prev => prev.filter(res => res.resource_id !== id));
    } catch (err) {
      alert("Delete failed: " + (err.response?.data?.error || err.message));
    }
  };

  // --- Render resource table ---
  const renderTable = (resources) => (
    <div className="resource-table-container">
      <table className="resource-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Description</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {resources.length === 0 ? (
            <tr>
              <td colSpan="4" className="no-resources">No resources available yet</td>
            </tr>
          ) : resources.map((res, idx) => (
            <tr key={res.resource_id || idx}>
              <td>{res.name}</td>
              <td>{res.description}</td>
              <td>{res.date?.split('T')[0] || res.date}</td>
              <td>
                {res.type === "file" ? (
                  <a
                    href={res.url}
                    download={res.name}
                    className="table-btn download-btn"
                  >
                    Download
                  </a>
                ) : (
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="table-btn open-link-btn"
                  >
                    Open Link
                  </a>
                )}
                {!worldBasedOnly && (
                  <button
                    onClick={() => handleDelete(res.resource_id)}
                    className="table-btn delete-btn"
                  >
                    Delete
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  // --- Render upload section ---
  const renderUploadSection = () => (
    <>
      <div className="upload-section">
        <input 
          type="file" 
          ref={efundiFileRef} 
          onChange={(e) => setEfundiFile(e.target.files?.[0] || null)} 
        />
        <input
          type="text"
          placeholder="File Description"
          value={efundiFileDescription}
          onChange={(e) => setEfundiFileDescription(e.target.value)}
        />
        <button onClick={() => handleUpload("efundi")} className="upload-btn">
          Upload File
        </button>
        <button
          onClick={() => {
            setEfundiFile(null);
            setEfundiFileDescription("");
            if (efundiFileRef.current) efundiFileRef.current.value = null;
          }}
          className="upload-btn clear-btn"
        >
          Clear
        </button>
      </div>
      <div className="upload-section">
        <input
          type="text"
          placeholder="Link Title"
          value={efundiLinkName}
          onChange={(e) => setEfundiLinkName(e.target.value)}
        />
        <input
          type="url"
          placeholder="https://example.com"
          value={efundiLinkUrl}
          onChange={(e) => setEfundiLinkUrl(e.target.value)}
        />
        <input
          type="text"
          placeholder="Link Description"
          value={efundiLinkDescription}
          onChange={(e) => setEfundiLinkDescription(e.target.value)}
        />
        <button onClick={() => handleLinkUpload("efundi")} className="upload-btn">
          Add Link
        </button>
        <button
          onClick={() => {
            setEfundiLinkName("");
            setEfundiLinkUrl("");
            setEfundiLinkDescription("");
          }}
          className="upload-btn clear-btn"
        >
          Clear
        </button>
      </div>
    </>
  );

  return (
    <div className="page-container">
      <main className="main-content">
        <header className="main-header">
          <h1 className="header-title">Helpful Resources</h1>
        </header>
        <div className="content-body">
          <div className="resource-panel">
            <h2>Resources</h2>
            {!worldBasedOnly && renderUploadSection()}
            {renderTable(efundiResources)}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ResourcePage;