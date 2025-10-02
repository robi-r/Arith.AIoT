import React from 'react';
import './Footer.css';

// Assets
import bakerImg from '../assets/images/team/baker.jpg';
import ananyaImg from '../assets/images/team/ananya.jpg';
import robiImg from '../assets/images/team/robi.jpg';
import raziurImg from '../assets/images/team/raziur.jpg';
import sanzidaImg from '../assets/images/team/sanzida.jpg';

// Constants
const TEAM_MEMBERS = [
  {
    name: "Md Baker Hossen",
    role: "Team Leader & IoT Developer",
    email: "mdbaker243@gmail.com",
    avatar: bakerImg
  },
  {
    name: "Ananya Rayhan",
    role: "Content Writer & App Developer",
    email: "ananna017122@gmail.com",
    avatar: ananyaImg
  },
  {
    name: "Robi Roy",
    role: "Data Scientist",
    email: "robiroy585@gmail.com",
    avatar: robiImg
  },
  {
    name: "Muhammad Raziur Alam",
    role: "Web Developer",
    email: "muhammad.razi.x11@gmail.com",
    avatar: raziurImg
  },
  {
    name: "Sanzida Tazin Arafa",
    role: "UI/UX Designer",
    email: "sanzidatazinarafa@gmail.com",
    avatar: sanzidaImg
  }
];

const PARTNERS = ["NASA", "IoT", "AI Tech"];

// Footer Column Component
const FooterColumn = ({ title, children, align = "left" }) => (
  <div className={`footer-column ${align}`}>
    <h3>{title}</h3>
    {children}
  </div>
);

// Team Member Component
const TeamMember = ({ member, index }) => {
  // Handle image loading errors
  const handleImageError = (e) => {
    console.log(`Image failed to load: ${member.name}`);
    e.target.style.backgroundColor = '#FF5E00';
    e.target.style.display = 'flex';
    e.target.style.alignItems = 'center';
    e.target.style.justifyContent = 'center';
    e.target.style.color = 'white';
    e.target.style.fontWeight = 'bold';
    e.target.style.fontSize = '16px';
    e.target.innerHTML = member.name.charAt(0);
  };

  return (
    <div className="team-member-mini">
      <div className={`member-avatar-mini avatar${index + 1}`}>
        <img 
          src={member.avatar} 
          alt={member.name}
          onError={handleImageError}
        />
      </div>
      <div className="member-tooltip">
        <h4>{member.name}</h4>
        <div className="role">{member.role}</div>
        <div className="email">{member.email}</div>
      </div>
    </div>
  );
};

// Main Footer Component
const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        
        {/* Main Footer Content */}
        <div className="footer-content">
          
          {/* About Section */}
          <FooterColumn title="About Arith.AIoT" align="left">
            <p>Making Dhaka's air cleaner and safer through IoT and AI technology.</p>
            <div className="footer-social">
              <a href="#" aria-label="Facebook"><i className="fab fa-facebook-f"></i></a>
              <a href="#" aria-label="Twitter"><i className="fab fa-twitter"></i></a>
              <a href="#" aria-label="Instagram"><i className="fab fa-instagram"></i></a>
              <a href="#" aria-label="LinkedIn"><i className="fab fa-linkedin-in"></i></a>
            </div>
          </FooterColumn>

          {/* Newsletter Section */}
          <FooterColumn title="Newsletter" align="center">
            <p>Subscribe to get updates on air quality data and project developments.</p>
            <div className="footer-newsletter">
              <input type="email" placeholder="Your Email Address" />
              <button>Subscribe</button>
            </div>
          </FooterColumn>

          {/* Quick Links Section */}
          <FooterColumn title="Quick Links" align="right">
            <ul className="footer-links">
              <li><a href="#">Home</a></li>
              <li><a href="#">Alerts</a></li>
              <li><a href="#">Community</a></li>
              <li><a href="#">Sensors</a></li>
              <li><a href="#">Settings</a></li>
            </ul>
          </FooterColumn>
        </div>

        {/* Team Section */}
        <div className="footer-team">
          <h3>Our Team</h3>
          <div className="team-members-mini">
            {TEAM_MEMBERS.map((member, index) => (
              <TeamMember key={member.name} member={member} index={index} />
            ))}
          </div>
        </div>

        {/* Partners Section */}
        <div className="footer-partners">
          {PARTNERS.map((partner) => (
            <div key={partner} className="partner-logo">
              {partner}
            </div>
          ))}
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <p>© 2025 Nishash - NASA Space Apps Challenge. All rights reserved.</p>
          <p>Designed with ❤️ for a cleaner planet</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;