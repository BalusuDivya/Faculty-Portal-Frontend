import React, { useState, useRef, useEffect } from "react";
import "./Dashboard.css";
import axios from 'axios';

// Import sample files
import sampleJournal from '../sample/sample_journal.pdf';
import sampleConference from '../sample/sample_conference.pdf';
import sampleBookChapter from '../sample/sample_book_chapter.pdf';
import sampleBook from '../sample/sample_book.pdf';
import samplePatent from '../sample/sample_patent.pdf';

const Dashboard = () => {
    const [author, setAuthor] = useState("");
    const [coAuthor, setCoAuthor] = useState("");
    const [registrationNumber, setRegistrationNumber] = useState("");
    const [title, setTitle] = useState("");
    const [publicationType, setPublicationType] = useState("");
    const [journalType, setJournalType] = useState("");
    const [patentType, setPatentType] = useState("");
    const [patentPublisher, setPatentPublisher] = useState("");
    const [status, setStatus] = useState("");
    const [publishedYear, setPublishedYear] = useState("");
    const [publishedDate, setPublishedDate] = useState("");
    const [paperFile, setPaperFile] = useState(null);
    const [password, setPassword] = useState("");
    const [papers, setPapers] = useState([]);
    const [activeSection, setActiveSection] = useState("upload");
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [verificationPassword, setVerificationPassword] = useState("");
    const [selectedPaper, setSelectedPaper] = useState(null);
    const browsePapersRef = useRef(null);

    useEffect(() => {
        const fetchPapers = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/papers');
                setPapers(response.data);
            } catch (error) {
                console.error('Error fetching papers:', error);
            }
        };

        fetchPapers();
    }, []);

    const resetForm = () => {
        setAuthor("");
        setCoAuthor("");
        setRegistrationNumber("");
        setTitle("");
        setPublicationType("");
        setJournalType("");
        setPatentType("");
        setPatentPublisher("");
        setStatus("");
        setPublishedYear("");
        setPublishedDate("");
        setPaperFile(null);
        setPassword("");
        setSelectedPaper(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!author || !coAuthor) {
            alert('Author and Co-Author fields are required');
            return;
        }

        const formData = new FormData();
        formData.append("author", author);
        formData.append("coAuthor", coAuthor);
        formData.append("registrationNumber", registrationNumber);
        formData.append("title", title);
        formData.append("publicationType", publicationType);
        formData.append("journalType", journalType);
        formData.append("patentType", patentType);
        formData.append("patentPublisher", patentPublisher);
        formData.append("status", status);
        formData.append("publishedYear", publishedYear);
        formData.append("publishedDate", publishedDate);
        formData.append("password", password);
        if (paperFile) {
            formData.append("paperFile", paperFile);
        }

        try {
            let response;
            if (selectedPaper) {
                response = await axios.put(
                    `http://localhost:5000/api/papers/${selectedPaper._id}`,
                    formData,
                    {
                        headers: {
                            "Content-Type": "multipart/form-data",
                        },
                    }
                );
                const updatedPapers = papers.map(paper => 
                    paper._id === selectedPaper._id ? response.data : paper
                );
                setPapers(updatedPapers);
            } else {
                response = await axios.post(
                    'http://localhost:5000/api/papers',
                    formData,
                    {
                        headers: {
                            "Content-Type": "multipart/form-data",
                        },
                    }
                );
                setPapers([...papers, response.data]);
            }

            resetForm();
            setActiveSection("browse");
            if (browsePapersRef.current) {
                browsePapersRef.current.scrollIntoView({ behavior: 'smooth' });
            }
        } catch (error) {
            console.error('Error submitting paper:', error.response?.data || error.message);
            alert('Failed to submit paper. Please check all required fields and try again.');
        }
    };

    const handleEdit = (paper) => {
        setSelectedPaper(paper);
        setShowEditModal(true);
    };

    const confirmEdit = async () => {
        if (!selectedPaper) {
            alert('Paper not found.');
            return;
        }

        try {
            const response = await axios.post('http://localhost:5000/api/papers/verify', {
                _id: selectedPaper._id,
                author: selectedPaper.author,
                coAuthor: selectedPaper.coAuthor,
                title: selectedPaper.title,
                publicationType: selectedPaper.publicationType,
                password: verificationPassword
            });

            if (response.data.verified) {
                // Pre-fill the form with the paper details
                setAuthor(selectedPaper.author);
                setCoAuthor(selectedPaper.coAuthor || "");
                setRegistrationNumber(selectedPaper.registrationNumber || "");
                setTitle(selectedPaper.title);
                setPublicationType(selectedPaper.publicationType);
                setJournalType(selectedPaper.journalType || "");
                setPatentType(selectedPaper.patentType || "");
                setPatentPublisher(selectedPaper.patentPublisher || "");
                setStatus(selectedPaper.status);
                setPublishedYear(selectedPaper.publishedYear || "");
                setPublishedDate(selectedPaper.publishedDate || "");
                setPassword(selectedPaper.password);

                setActiveSection("upload");
                setShowEditModal(false);
                setVerificationPassword("");
            } else {
                alert('Verification failed. Please check all details and password.');
            }
        } catch (error) {
            console.error('Error verifying paper:', error);
            alert('Verification failed. Please try again.');
        }
    };

    const handleDelete = (paper) => {
        setSelectedPaper(paper);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!selectedPaper) return;

        try {
            const response = await axios.post('http://localhost:5000/api/papers/verify', {
                _id: selectedPaper._id,
                author: selectedPaper.author,
                coAuthor: selectedPaper.coAuthor,
                title: selectedPaper.title,
                publicationType: selectedPaper.publicationType,
                password: verificationPassword
            });

            if (response.data.verified) {
                const deleteResponse = await axios.delete(`http://localhost:5000/api/papers/${selectedPaper._id}`, {
                    data: { 
                        password: verificationPassword
                    }
                });

                if (deleteResponse.status === 200) {
                    const updatedPapers = papers.filter(paper => paper._id !== selectedPaper._id);
                    setPapers(updatedPapers);
                    setShowDeleteModal(false);
                    setVerificationPassword("");
                    setSelectedPaper(null);
                    alert('Paper deleted successfully');
                }
            } else {
                alert('Verification failed. Please check all details and password.');
            }
        } catch (error) {
            console.error('Error deleting paper:', error);
            alert('Failed to delete paper. Please try again.');
        }
    };

    const handleDownload = async (paper) => {
        try {
            const response = await axios.get(
                `http://localhost:5000/api/papers/download/${paper._id}`,
                { responseType: 'blob' }
            );
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", paper.paperFile || "paper.pdf");
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } catch (error) {
            console.error('Error downloading file:', error);
            alert('Failed to download file. Please try again.');
        }
    };

    const categorizePapers = (papers) => {
        const categorizedPapers = {
            Book: [],
            "Book Chapter": [],
            Patent: [],
            Conference: [],
            Journal: [],
        };

        papers.forEach((paper) => {
            if (paper.publicationType && categorizedPapers[paper.publicationType]) {
                categorizedPapers[paper.publicationType].push(paper);
            }
        });

        return categorizedPapers;
    };

    const categorizedPapers = categorizePapers(papers);

    const sampleFiles = {
        Journal: sampleJournal,
        Conference: sampleConference,
        "Book Chapter": sampleBookChapter,
        Book: sampleBook,
        Patent: samplePatent,
    };

    return (
        <div className="dashboard-container">
            <nav className="dashboard-nav">
                <button onClick={() => {
                    resetForm();
                    setActiveSection("upload");
                }}>Upload Paper</button>
                <button onClick={() => {
                    setActiveSection("browse");
                    if (browsePapersRef.current) {
                        browsePapersRef.current.scrollIntoView({ behavior: 'smooth' });
                    }
                }}>
                    Browse Papers
                </button>
                <button onClick={() => setActiveSection("view sample publications")}>
                    Sample Publications
                </button>
            </nav>

            {activeSection === "upload" && (
                <section className="dashboard-section">
                    <h2>{selectedPaper ? "Edit Paper" : "Submit Your Paper"}</h2>
                    <br />
                    <p>Upload any type of publication here. If you need to edit an existing details, you can update the details in browse section.</p>
                    <br />
                    <form className="upload-form" onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Author Name (Faculty Name)</label>
                            <input
                                type="text"
                                placeholder="Author Name"
                                required
                                value={author}
                                onChange={(e) => setAuthor(e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label>Co-Author</label>
                            <select
                                required
                                value={coAuthor}
                                onChange={(e) => setCoAuthor(e.target.value)}
                            >
                                <option value="">Select Co-Author</option>
                                <option value="Scholar">Scholar</option>
                                <option value="Student">Student</option>
                            </select>
                        </div>
                        {coAuthor === "Student" && (
                            <div className="form-group">
                                <label>Student Registration Number</label>
                                <input
                                    type="text"
                                    placeholder="Registration Number"
                                    required
                                    value={registrationNumber}
                                    onChange={(e) => setRegistrationNumber(e.target.value)}
                                />
                            </div>
                        )}
                        <div className="form-group">
                            <label>Title</label>
                            <input
                                type="text"
                                placeholder="Title"
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label>Type of Publication</label>
                            <select
                                required
                                value={publicationType}
                                onChange={(e) => setPublicationType(e.target.value)}
                            >
                                <option value="">Select Type</option>
                                <option value="Journal">Journal</option>
                                <option value="Conference">Conference</option>
                                <option value="Book Chapter">Book Chapter</option>
                                <option value="Book">Book</option>
                                <option value="Patent">Patent</option>
                            </select>
                        </div>
                        {publicationType === "Journal" && (
                            <div className="form-group">
                                <label>Journal Type</label>
                                <select
                                    required
                                    value={journalType}
                                    onChange={(e) => setJournalType(e.target.value)}
                                >
                                    <option value="">Select Journal Type</option>
                                    <option value="SCI">SCI</option>
                                    <option value="ESCI">ESCI</option>
                                    <option value="SCOPUS">SCOPUS</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                        )}
                        {publicationType === "Patent" && (
                            <>
                                <div className="form-group">
                                    <label>Patent Type</label>
                                    <select
                                        required
                                        value={patentType}
                                        onChange={(e) => setPatentType(e.target.value)}
                                    >
                                        <option value="">Select Patent Type</option>
                                        <option value="Published">Published</option>
                                        <option value="Granted">Granted</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Patent Publisher</label>
                                    <select
                                        required
                                        value={patentPublisher}
                                        onChange={(e) => setPatentPublisher(e.target.value)}
                                    >
                                        <option value="">Select Publisher</option>
                                        <option value="IEEE">IEEE</option>
                                        <option value="Scopus">Scopus</option>
                                    </select>
                                </div>
                            </>
                        )}
                        <div className="form-group">
                            <label>Status</label>
                            <select
                                required
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                            >
                                <option value="">Select Status</option>
                                <option value="Published">Published</option>
                                <option value="Accepted">Accepted</option>
                                <option value="Rejected">Rejected</option>
                                <option value="In Progress">In Progress</option>
                            </select>
                        </div>
                        {status === "Published" && (
                            <>
                                <div className="form-group">
                                    <label>Published Year</label>
                                    <input
                                        type="number"
                                        placeholder="Published Year"
                                        required
                                        value={publishedYear}
                                        onChange={(e) => setPublishedYear(e.target.value)}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Published Date</label>
                                    <input
                                        type="date"
                                        placeholder="Published Date"
                                        required
                                        value={publishedDate}
                                        onChange={(e) => setPublishedDate(e.target.value)}
                                    />
                                </div>
                            </>
                        )}
                        <div className="form-group">
                            <label>Upload Paper</label>
                            <input
                                type="file"
                                onChange={(e) => setPaperFile(e.target.files[0])}
                                required={!selectedPaper}
                            />
                        </div>
                        <div className="form-group">
                            <label>{selectedPaper ? "Update Password" : "Set Password"}</label>
                            <input
                                type="password"
                                placeholder="Password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                        <button type="submit" className="submit-button">
                            {selectedPaper ? "Update Paper" : "Upload Paper"}
                        </button>
                    </form>
                </section>
            )}

            {activeSection === "browse" && (
                <section className="dashboard-section" ref={browsePapersRef}>
                    <h2>Browse Papers</h2>
                    <br />
                    <p>Here, you can view and manage the papers you've uploaded. Manage your papers freely, download others' with ease!</p>
                    <br />
                    <div className="papers-grid">
                        {Object.keys(categorizedPapers).map((type) => (
                            <div key={type} className="category-section">
                                <h3>{type}</h3>
                                <div className="papers-list">
                                    {categorizedPapers[type].map((paper) => (
                                        <div className="paper-card" key={paper._id}>
                                            <h4>{paper.title}</h4>
                                            <p><strong>Author:</strong> {paper.author}</p>
                                            <p><strong>Co-Author:</strong> {paper.coAuthor}</p>
                                            <p><strong>Type:</strong> {paper.publicationType}</p>
                                            {paper.journalType && <p><strong>Journal Type:</strong> {paper.journalType}</p>}
                                            {paper.status && <p><strong>Status:</strong> {paper.status}</p>}
                                            <div className="paper-actions">
                                                <button onClick={() => handleEdit(paper)}>Edit</button>
                                                <button onClick={() => handleDelete(paper)}>Delete</button>
                                                <button onClick={() => handleDownload(paper)}>Download</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {showDeleteModal && selectedPaper && (
                <div className="modal-overlay">
                    <div className="delete-modal">
                        <div className="delete-modal-content">
                            <h3>Verify Paper Details to Delete</h3>
                            <div className="verification-details">
                                <p><strong>Author:</strong> {selectedPaper.author}</p>
                                <p><strong>Co-Author:</strong> {selectedPaper.coAuthor}</p>
                                <p><strong>Title:</strong> {selectedPaper.title}</p>
                                <p><strong>Publication Type:</strong> {selectedPaper.publicationType}</p><br></br>
                            </div>
                            <input
                                type="password"
                                placeholder="Enter password to confirm deletion"
                                value={verificationPassword}
                                onChange={(e) => setVerificationPassword(e.target.value)}
                            />
                            <div className="modal-buttons">
                                <button onClick={confirmDelete}>Confirm Delete</button>
                                <button onClick={() => {
                                    setShowDeleteModal(false);
                                    setVerificationPassword("");
                                }}>Cancel</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showEditModal && selectedPaper && (
                <div className="modal-overlay">
                    <div className="edit-modal">
                        <div className="edit-modal-content">
                            <h3>Verify Paper Details to Edit</h3>
                            <div className="verification-details">
                                <p><strong>Author:</strong> {selectedPaper.author}</p>
                                <p><strong>Co-Author:</strong> {selectedPaper.coAuthor}</p>
                                <p><strong>Title:</strong> {selectedPaper.title}</p>
                                <p><strong>Publication Type:</strong> {selectedPaper.publicationType}</p><br></br>
                            </div>
                            <input
                                type="password"
                                placeholder="Enter password to confirm edit"
                                value={verificationPassword}
                                onChange={(e) => setVerificationPassword(e.target.value)}
                            />
                            <div className="modal-buttons">
                                <button onClick={confirmEdit}>Confirm Edit</button>
                                <button onClick={() => {
                                    setShowEditModal(false);
                                    setVerificationPassword("");
                                }}>Cancel</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeSection === "view sample publications" && (
                <section className="dashboard-section">
                    <h2>Publication Guidelines & Sample Files</h2>
                    <br />
                    <p>This section provides information on how to submit papers to various types of publications, including journals, conferences, book chapters, and patents. Click on the appropriate type to access sample files and detailed submission guidelines.</p>
                    <br />
                    <div className="sample-files-grid">
                        {Object.keys(sampleFiles).map((type) => (
                            <div className="sample-file-card" key={type}>
                                <h3>{type}</h3>
                                <p>Download the sample file to understand the format and guidelines for {type} submissions.</p>
                                <a href={sampleFiles[type]} download className="download-button">
                                    Download Sample
                                </a>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
};

export default Dashboard;