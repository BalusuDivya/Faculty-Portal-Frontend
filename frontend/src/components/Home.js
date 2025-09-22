import React, { useState, useEffect, useCallback } from 'react';
import './Home.css';
import conferenceImg from './conferences.jpg';
import booksImg from './books.avif';
import journalsImg from './journals.jpg';
import patentsImg from './patents.jpeg';
import bookChaptersImg from './book-chapters.jpg';
import sliderImg5 from './slider5.avif';
import sliderImg1 from './slider1.jpg';
import sliderImg2 from './imgpub.jpg';
import sliderImg3 from './slider3.webp';
import sliderImg4 from './slider4.webp';

const Home = () => {
    const [sliderIndex, setSliderIndex] = useState(0);
    const slides = [
        { type: "Conferences", description: "Participate and present your research in top global conferences!", image: conferenceImg },
        { type: "Books", description: "Publish books that contribute to academic and professional fields.", image: booksImg },
        { type: "Journals", description: "Contribute to renowned journals in your research area.", image: journalsImg },
        { type: "Patents", description: "Innovate and patent your research ideas to make a real-world impact.", image: patentsImg },
        { type: "Book Chapters", description: "Contribute chapters to influential books in your field.", image: bookChaptersImg }
    ];

    const sliderImages = [sliderImg5, sliderImg2, sliderImg3, sliderImg4, sliderImg1];

    const goToNextSlide = useCallback(() => {
        setSliderIndex((prevIndex) => (prevIndex + 1) % sliderImages.length);
    }, [sliderImages.length]);

    const goToPrevSlide = useCallback(() => {
        setSliderIndex((prevIndex) => (prevIndex - 1 + sliderImages.length) % sliderImages.length);
    }, [sliderImages.length]);

    // Auto slide effect
    useEffect(() => {
        const interval = setInterval(() => {
            goToNextSlide();
        }, 3000); // Change slide every 3 seconds

        return () => clearInterval(interval); // Clean up interval on component unmount
    }, [goToNextSlide]); // Include goToNextSlide in dependencies

    return (
        <div className="home-page">
            <header className="home-header">
                <h1>Track Faculty Research Progress</h1>
                <p>Our platform helps track the progress of faculty research papers, books, book chapters, conferences, journals, patents, and more!</p>
            </header>

            {/* Image Slider Section */}
            <section className="image-slider">
                <div className="slider-container">
                    <button className="prev-button" onClick={goToPrevSlide}>←</button>
                    <div className="slider">
                        <img src={sliderImages[sliderIndex]} alt="Slider" className="slider-image" />
                    </div>
                    <button className="next-button" onClick={goToNextSlide}>→</button>
                </div>
            </section>

            {/* Research Areas Section */}
            <section className="content">
                <h2>Our Research Areas</h2>
                <div className="content-cards">
                    {slides.map((slide, index) => (
                        <div key={index} className="content-card">
                            <img src={slide.image} alt={slide.type} className="card-image" />
                            <h3>{slide.type}</h3>
                            <p>{slide.description}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Research Impact Section */}
            <section className="research-impact">
                <h2>Research Impact</h2>
                <p>Our platform is designed to amplify the impact of research. With cutting-edge tools and resources, we ensure that your contributions reach the widest audience possible.</p>
            </section>

            <footer className="home-footer">
                <p>&copy; 2025 Faculty Research Platform | All Rights Reserved</p>
            </footer>
        </div>
    );
};

export default Home;