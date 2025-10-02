import React from "react";
import "./Home.css";

// Images
import aiImg from "../assets/images/ai.png";
import alertImg from "../assets/images/app.png";
import car1 from "../assets/images/car1.jpg";
import car2 from "../assets/images/car2.jpg";
import dashboardImg from "../assets/images/web.png";
import iotImg from "../assets/images/iot.png";

// Benefits data
const benefits = [
  { image: iotImg, alt: "IoT", text: "Seeing the invisible with IoT" },
  { image: aiImg, alt: "AI", text: "Intelligent Artificial Intelligence Analysis" },
  { image: dashboardImg, alt: "Dashboard", text: "Actionable Web Dashboard" },
  { image: alertImg, alt: "Alert", text: "On-the-Go Mobile Alerts" }
];

// Components
const BenefitCard = ({ benefit }) => (
  <div className="home-card">
    <img src={benefit.image} alt={benefit.alt} />
    <p>{benefit.text}</p>
  </div>
);

const Home = () => {
  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <h1>Making the Invisible Visible</h1>
        <div className="hero-image">
          <img src={car1} alt="Polluting car" />
        </div>
      </section>

      {/* Benefits Section */}
      <section className="benefits">
        <h2>We've cracked the code.</h2>
        <div className="benefit-cards">
          {benefits.map((benefit, index) => (
            <BenefitCard key={index} benefit={benefit} />
          ))}
        </div>
      </section>

      {/* Mission Section */}
      <section className="goal">
        <div className="container">
          <div className="goal-content">
            <div className="goal-text">
              <h2>Our Mission</h2>
              <p>
                Nishash is a cutting-edge IoT and AI platform dedicated to making
                Dhaka's air cleaner and safer. By deploying advanced sensors and
                real-time AI analytics, we monitor pollution levels and identify
                high-emission vehicles—displaying live data on public billboards
                and user-friendly dashboards.
              </p>
              <p>
                Our system empowers citizens with actionable health alerts and helps 
                authorities shape cleaner urban policies. Together, we turn invisible 
                threats into visible solutions.
              </p>
            </div>
            
            <div className="goal-image">
              <img src={car2} alt="Pollution monitoring in action" />
              <div className="image-overlay"></div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;