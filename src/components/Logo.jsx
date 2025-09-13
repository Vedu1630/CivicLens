import React from 'react';

const Logo = ({ className = "h-10 w-auto", showText = true, textClassName = "", layout = "horizontal" }) => {
  const isHorizontal = layout === "horizontal" && showText;
  
  return (
    <div className={`flex ${isHorizontal ? 'items-center' : 'justify-center'}`}>
      <div className={`flex ${isHorizontal ? 'items-center' : 'flex-col items-center'}`}>
        <svg 
          className={className}
          viewBox="0 0 180 220"
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Gradient definitions matching the exact logo colors */}
          <defs>
            <linearGradient id="logoGradient" x1="0%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#14b8a6" /> {/* teal */}
              <stop offset="35%" stopColor="#0ea5e9" /> {/* light blue */}
              <stop offset="70%" stopColor="#3b82f6" /> {/* blue */}
              <stop offset="100%" stopColor="#1e3a8a" /> {/* dark blue */}
            </linearGradient>
            <linearGradient id="darkGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
          </defs>
          
          {/* Main location pin shape */}
          <path 
            d="M90 15 C50 15 18 47 18 87 C18 112 30 134 48 148 L90 195 L132 148 C150 134 162 112 162 87 C162 47 130 15 90 15 Z" 
            fill="url(#logoGradient)"
          />
          
          {/* Dark swoosh at bottom */}
          <path
            d="M48 148 C48 148 65 165 90 195 C75 185 55 168 45 155 C42 152 43 150 48 148 Z"
            fill="url(#darkGradient)"
            opacity="0.7"
          />
          
          {/* Bar chart elements */}
          <rect x="60" y="70" width="12" height="45" fill="white" opacity="0.95" rx="1"/>
          <rect x="78" y="55" width="12" height="60" fill="white" opacity="0.95" rx="1"/>
          <rect x="96" y="65" width="12" height="50" fill="white" opacity="0.95" rx="1"/>
          
          {/* Curved line with circle */}
          <path 
            d="M 50 90 Q 90 70 130 85" 
            stroke="white" 
            strokeWidth="3" 
            fill="none"
            opacity="0.9"
          />
          
          {/* Small circle at the end of the curve */}
          <circle cx="130" cy="85" r="8" fill="white" opacity="0.95"/>
          <circle cx="130" cy="85" r="5" fill="url(#logoGradient)"/>
        </svg>
        
        {showText && (
          <span className={`${isHorizontal ? 'ml-2' : 'mt-1'} text-2xl font-bold tracking-wide ${textClassName}`} style={{ color: '#1e293b' }}>
            CivicLens
          </span>
        )}
      </div>
    </div>
  );
};

export default Logo;
