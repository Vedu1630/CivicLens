import React from 'react';

// This component uses the actual logo image file
// Place your logo image as: public/images/civiclens-logo.png
const LogoImage = ({ className = "h-12 w-auto", showText = false }) => {
  return (
    <div className="flex items-center">
      <img 
        src="/images/civiclens-logo.png" 
        alt="CivicLens"
        className={className}
        onError={(e) => {
          // Fallback if image doesn't exist
          console.log('Logo image not found. Please add your logo to public/images/civiclens-logo.png');
        }}
      />
    </div>
  );
};

export default LogoImage;
