import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Admin.css';

const Admin = () => {
    const [selectedYear, setSelectedYear] = useState('');
    const [selectedType, setSelectedType] = useState('');
    const [selectedAuthor, setSelectedAuthor] = useState('');
    const [years, setYears] = useState([]);
    const [publicationTypes, setPublicationTypes] = useState([]);
    const [authors, setAuthors] = useState([]);
    const [publications, setPublications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentView, setCurrentView] = useState('all');
    const [authorPublications, setAuthorPublications] = useState([]);
    const [showAuthorView, setShowAuthorView] = useState(false);

    useEffect(() => {
        fetchPaperMetadata();
        fetchAllPublications();
    }, []);

    const fetchPaperMetadata = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/papers');
            const uniqueYears = [...new Set(response.data.map(paper => paper.publishedYear))].filter(year => year);
            const uniqueTypes = [...new Set(response.data.map(paper => paper.publicationType))];
            const uniqueAuthors = [...new Set(response.data.map(paper => paper.author))];
            
            setYears(uniqueYears);
            setPublicationTypes(uniqueTypes);
            setAuthors(uniqueAuthors);
        } catch (error) {
            console.error('Error fetching paper metadata:', error);
        }
    };

    const fetchAllPublications = async () => {
        setLoading(true);
        try {
            const response = await axios.get('http://localhost:5000/api/papers');
            setPublications(response.data);
            setCurrentView('all');
            setShowAuthorView(false);
        } catch (error) {
            console.error('Error fetching publications:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchYearWisePublications = async () => {
        if (!selectedYear) {
            alert('Please select a year');
            return;
        }
        setLoading(true);
        try {
            const response = await axios.get(`http://localhost:5000/api/papers/year/${selectedYear}`);
            setPublications(response.data);
            setCurrentView('year');
            setShowAuthorView(false);
        } catch (error) {
            console.error('Error fetching year-wise papers:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchTypeWisePublications = async () => {
        if (!selectedType) {
            alert('Please select a publication type');
            return;
        }
        setLoading(true);
        try {
            const response = await axios.get(`http://localhost:5000/api/papers/type/${selectedType}`);
            setPublications(response.data);
            setCurrentView('type');
            setShowAuthorView(false);
        } catch (error) {
            console.error('Error fetching type-wise papers:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchAuthorWisePublications = async () => {
        if (!selectedAuthor) {
            alert('Please select an author');
            return;
        }
        setLoading(true);
        try {
            const response = await axios.get(`http://localhost:5000/api/papers/author/${encodeURIComponent(selectedAuthor)}`);
            setPublications(response.data);
            setCurrentView('author');
            setShowAuthorView(false);
        } catch (error) {
            console.error('Error fetching author-wise papers:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchAuthorPublications = async (authorName) => {
        setLoading(true);
        try {
            const response = await axios.get(`http://localhost:5000/api/papers/author/${encodeURIComponent(authorName)}`);
            setAuthorPublications(response.data);
            setShowAuthorView(true);
        } catch (error) {
            console.error('Error fetching author publications:', error);
        } finally {
            setLoading(false);
        }
    };

    const groupPublicationsByType = (publicationList) => {
        return publicationList.reduce((acc, paper) => {
            const type = paper.publicationType;
            if (!acc[type]) {
                acc[type] = [];
            }
            acc[type].push(paper);
            return acc;
        }, {});
    };

    const renderPublicationTable = (publicationList) => {
        return (
            <table className="publication-table">
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Author(s)</th>
                        <th>Year</th>
                        <th>Type</th>
                        <th>Journal/Conference</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {publicationList.map((paper) => (
                        <tr key={paper._id}>
                            <td>{paper.title}</td>
                            <td>
                                <span 
                                    className="author-link" 
                                    onClick={() => fetchAuthorPublications(paper.author)}
                                >
                                    {paper.author}
                                </span>
                            </td>
                            <td>{paper.publishedYear}</td>
                            <td>{paper.publicationType}</td>
                            <td>
                                {paper.journalName || paper.conferenceName || 'N/A'}
                            </td>
                            <td className={`status ${paper.status || 'published'}`}>
                                {paper.status || 'Published'}
                            </td>
                            <td>
                                {paper.paperfile && (
                                    <a 
                                        href={`http://localhost:5000/${paper.paperfile}`} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="view-btn"
                                    >
                                        View PDF
                                    </a>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        );
    };

    const renderAuthorPublications = () => {
        const groupedPublications = groupPublicationsByType(authorPublications);
        const publicationTypes = Object.keys(groupedPublications);

        return (
            <div className="author-publications">
                {publicationTypes.map((type) => (
                    <div key={type} className="publication-type-group">
                        <h3 className="publication-type-header">{type} Publications</h3>
                        {renderPublicationTable(groupedPublications[type])}
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="admin-container">
            <h1 className="admin-header">Publication Management Dashboard</h1>

            <div className="filter-section">
                <h2>Publication Reports</h2>
                <div className="filter-controls">
                    <button className="filter-btn primary" onClick={fetchAllPublications}>
                        Show All Publications
                    </button>

                    <div className="filter-group">
                        <label>Filter by Year: </label>
                        <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
                            <option value="">Select Year</option>
                            {years.map((year, index) => (
                                <option key={index} value={year}>{year}</option>
                            ))}
                        </select>
                        <button className="filter-btn" onClick={fetchYearWisePublications}>
                            Apply Year Filter
                        </button>
                    </div>

                    <div className="filter-group">
                        <label>Filter by Type: </label>
                        <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)}>
                            <option value="">Select Publication Type</option>
                            {publicationTypes.map((type, index) => (
                                <option key={index} value={type}>{type}</option>
                            ))}
                        </select>
                        <button className="filter-btn" onClick={fetchTypeWisePublications}>
                            Apply Type Filter
                        </button>
                    </div>

                    <div className="filter-group">
                        <label>Filter by Author: </label>
                        <select value={selectedAuthor} onChange={(e) => setSelectedAuthor(e.target.value)}>
                            <option value="">Select Author</option>
                            {authors.map((author, index) => (
                                <option key={index} value={author}>{author}</option>
                            ))}
                        </select>
                        <button className="filter-btn" onClick={fetchAuthorWisePublications}>
                            Apply Author Filter
                        </button>
                    </div>
                </div>
            </div>

            <div className="publications-container">
                {showAuthorView ? (
                    <>
                        <div className="publications-header">
                            <h2>
                                Publications by: {authorPublications.length > 0 ? authorPublications[0].author : ''}
                                <button 
                                    className="back-btn" 
                                    onClick={() => setShowAuthorView(false)}
                                >
                                    Back to all publications
                                </button>
                            </h2>
                            <p>Total: {authorPublications.length} publications</p>
                        </div>
                        {loading ? (
                            <div className="loading">Loading publications...</div>
                        ) : authorPublications.length === 0 ? (
                            <div className="no-results">No publications found for this author</div>
                        ) : (
                            renderAuthorPublications()
                        )}
                    </>
                ) : (
                    <>
                        <div className="publications-header">
                            <h2>
                                {currentView === 'all' && 'All Publications'}
                                {currentView === 'year' && `Publications for Year: ${selectedYear}`}
                                {currentView === 'type' && `Publications of Type: ${selectedType}`}
                                {currentView === 'author' && `Publications by Author: ${selectedAuthor}`}
                            </h2>
                            <p>Total: {publications.length} publications</p>
                        </div>
                        {loading ? (
                            <div className="loading">Loading publications...</div>
                        ) : publications.length === 0 ? (
                            <div className="no-results">No publications found</div>
                        ) : (
                            renderPublicationTable(publications)
                        )}
                    </>
                )}
            </div>

            <div className="info-section">
                <h2>About This Dashboard</h2>
                <p>This admin dashboard allows you to view and filter all publications in the system.</p>
                <ul>
                    <li><strong>All Publications:</strong> View complete list of all publications</li>
                    <li><strong>Year Filter:</strong> Filter publications by publication year</li>
                    <li><strong>Type Filter:</strong> Filter publications by type (Journal, Conference, etc.)</li>
                    <li><strong>Author Filter:</strong> Filter publications by specific author</li>
                    <li><strong>Author View:</strong> Click on any author name to view all their publications grouped by type</li>
                </ul>
            </div>
        </div>
    );
};

export default Admin;