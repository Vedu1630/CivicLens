# CivicLens - Municipal Issue Management Dashboard

A full-stack admin dashboard web application for municipal staff to manage, track, and analyze civic issue reports submitted by citizens.

## Features

- 🔐 **Secure Authentication**: Firebase-based staff login system
- 📊 **Dashboard Overview**: Real-time metrics and visualizations
- 🗺️ **Interactive Map**: Visualize all reports with color-coded status markers
- 📋 **Report Management**: Sortable table with inline editing capabilities
- 📈 **Analytics**: Data-driven insights with charts and AI-powered recommendations
- 📱 **Responsive Design**: Works seamlessly on desktop and mobile devices

## Technology Stack

- **Frontend**: React (Vite)
- **Styling**: Tailwind CSS
- **Backend**: Firebase (Authentication, Firestore, Storage)
- **Maps**: MapTiler API
- **Charts**: Recharts
- **Icons**: Lucide React

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Firebase account
- MapTiler account

## Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/civiclens.git
cd civiclens
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Add your Firebase configuration
   - Add your MapTiler API key

```bash
cp .env.example .env
```

4. Firebase Setup:
   - Create a new Firebase project
   - Enable Authentication (Email/Password)
   - Create a Firestore database
   - Enable Storage
   - Copy configuration keys to `.env`

5. Create a test user in Firebase Authentication:
   - Email: admin@civiclens.com
   - Password: [your secure password]

## Firebase Data Structure

Create a `reports` collection with the following document schema:

```javascript
{
  "id": "string",           // auto-generated
  "category": "string",     // e.g., 'Pothole', 'Streetlight', 'Sanitation'
  "description": "string",
  "imageUrl": "string",     // URL from Firebase Storage
  "location": "GeoPoint",   // Firebase GeoPoint
  "address": "string",
  "status": "string",       // 'New', 'In-Progress', 'Resolved'
  "assignedTo": "string",   // e.g., 'Public Works', 'Sanitation'
  "createdAt": "Timestamp",
  "updatedAt": "Timestamp"
}
```

## Sample Data

To populate your database with sample data, add documents to the `reports` collection with:

```javascript
{
  category: "Pothole",
  description: "Large pothole on Main Street causing traffic issues",
  address: "123 Main St, New York, NY 10001",
  location: new GeoPoint(40.7128, -74.0060),
  status: "New",
  assignedTo: "Public Works",
  createdAt: Timestamp.now(),
  updatedAt: Timestamp.now()
}
```

## Running the Application

Development mode:
```bash
npm run dev
```

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

## Application Structure

```
civiclens/
├── src/
│   ├── components/       # Reusable components
│   ├── config/          # Firebase configuration
│   ├── contexts/        # React contexts (Auth)
│   ├── pages/           # Page components
│   ├── utils/           # Utility functions
│   └── App.jsx          # Main application component
├── public/              # Static assets
└── .env                 # Environment variables
```

## Pages

- **Login** (`/login`): Authentication page
- **Dashboard** (`/`): Overview with metrics and charts
- **Map View** (`/map`): Interactive map with filters
- **Reports** (`/reports`): Table view with editing
- **Analytics** (`/analytics`): Data insights and trends

## Features by Page

### Dashboard
- Active issues count
- In-progress count
- Resolved count
- Reports by category chart
- Recent reports list

### Map View
- Color-coded markers (Red: New, Yellow: In-Progress, Green: Resolved)
- Filter panel for status, category, and department
- Popup details on marker click

### Reports Table
- Sortable columns
- Inline editing for status and assignment
- Real-time updates to Firestore

### Analytics
- Average resolution time
- Resolution rate percentage
- Reports over time chart
- Resolution time by department
- AI-powered insights (placeholder)

## Deployment

The application can be deployed to various platforms:

### Firebase Hosting
```bash
npm run build
firebase init hosting
firebase deploy
```

### Vercel
```bash
npm run build
vercel
```

### Netlify
```bash
npm run build
netlify deploy --dir=dist
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## License

MIT License

## Support

For issues and questions, please create an issue in the repository.

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
