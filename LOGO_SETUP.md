# Logo Setup Instructions

## Current Logo Implementation

The CivicLens logo has been recreated as an exact SVG replica matching your design:
- Teal to blue gradient location pin shape
- White bar chart elements inside
- Curved trend line with circle indicator
- Dark swoosh at the bottom
- "CivicLens" text in dark color

## How to Use Your Actual Logo Image

### Option 1: Using Your Logo Image File (Recommended)

1. **Save your logo image** as `civiclens-logo.png`

2. **Place the logo file** in: `public/images/civiclens-logo.png`

3. **Update the Logo component** (`src/components/Logo.jsx`):
   - Replace the SVG code with an image tag:

```jsx
const Logo = ({ className = "h-10 w-auto", showText = true, textClassName = "" }) => {
  return (
    <div className="flex items-center">
      <img 
        src="/images/logo.png" 
        alt="CivicLens Logo"
        className={className}
      />
      
      {showText && (
        <span className={`ml-3 text-2xl font-bold text-gray-900 ${textClassName}`}>
          CivicLens
        </span>
      )}
    </div>
  );
};
```

### Option 2: Keep the Current SVG Design

The current logo is a custom SVG that represents CivicLens with:
- A location pin shape (representing civic/location tracking)
- Bar charts inside (representing analytics)
- Gradient colors matching your brand

### Favicon Setup

1. Create multiple sizes of your logo for better browser support:
   - `logo-16x16.png` (16x16 pixels)
   - `logo-32x32.png` (32x32 pixels)
   - `logo-192x192.png` (192x192 pixels)
   - `logo-512x512.png` (512x512 pixels)

2. Place all favicon files in `public/images/`

3. Update `index.html` to include all favicon sizes:

```html
<link rel=\"icon\" type=\"image/png\" sizes=\"16x16\" href=\"/images/logo-16x16.png\">
<link rel=\"icon\" type=\"image/png\" sizes=\"32x32\" href=\"/images/logo-32x32.png\">
<link rel=\"apple-touch-icon\" sizes=\"192x192\" href=\"/images/logo-192x192.png\">
```

## Current Logo Usage

The logo appears in the following locations:
1. **Sidebar** - Top left corner (desktop and mobile)
2. **Login Page** - Center of the form and on the left visual panel
3. **Browser Tab** - As favicon

## Logo Component Props

- `className`: Controls the size of the logo (default: "h-10 w-auto")
- `showText`: Whether to show "CivicLens" text next to logo (default: true)
- `textClassName`: Additional classes for the text styling

## Examples

```jsx
// Large logo with text
<Logo className="h-16 w-auto" showText={true} />

// Small logo without text
<Logo className="h-8 w-auto" showText={false} />

// Custom text size
<Logo className="h-12 w-auto" showText={true} textClassName="text-4xl" />
```
