// Contact.js
import React, { useState } from 'react';
import './Contact.css';
import contactImage from './contact.png'; // Import your image here

const Contact = () => {
    const [formData, setFormData] = useState({
        email: '',
        message: '',
    });

    // Handle form field changes
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Handle form submission and open WhatsApp Web
    const sendToWhatsApp = (e) => {
        e.preventDefault();

        // Admin's phone number (including country code, without + sign)
        const adminPhoneNumber = '7569001096';  // Replace with admin's phone number
        const message = encodeURIComponent(`New message from contact form: \n\nEmail: ${formData.email} \nMessage: ${formData.message}`);

        // WhatsApp Web URL
        const whatsappUrl = `https://wa.me/${adminPhoneNumber}?text=${message}`;

        // Open WhatsApp Web with the message pre-filled
        window.open(whatsappUrl, '_blank');

        // Clear form fields after submission
        setFormData({ email: '', message: '' });
    };

    return (
        <div className="contact-container">
            <div className="contact-box">
                <h1>Contact Us</h1> {/* Heading moved here */}
                <div className="contact-content">
                    <div className="contact-image">
                        <img src={contactImage} alt="Contact Us" />
                    </div>
                    <form onSubmit={sendToWhatsApp}>
                        <div className="input-group">
                            <label>Email</label>
                            <input 
                                type="email" 
                                name="email" 
                                placeholder="Enter your email" 
                                value={formData.email} 
                                onChange={handleChange} 
                                required 
                            />
                        </div>

                        <div className="input-group">
                            <label>Message</label>
                            <textarea 
                                name="message" 
                                placeholder="Type your message..." 
                                value={formData.message} 
                                onChange={handleChange} 
                                required 
                            />
                        </div>

                        <button type="submit" className="contact-btn">Send Message</button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Contact;