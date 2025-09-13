// This script adds sample data to your Firestore database
// Run this in your browser console after logging in

import { collection, addDoc, Timestamp, GeoPoint } from 'firebase/firestore';
import { db } from '../config/firebase';

const sampleReports = [
  {
    category: "Pothole",
    description: "Large pothole near Shirpur Bus Stand causing traffic issues",
    address: "MH SH 4, near Bus Stand, Shirpur, Maharashtra 425405",
    location: new GeoPoint(21.3498, 74.8802),
    status: "New",
    assignedTo: "Public Works",
    imageUrl: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=400",
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now()
  },
  {
    category: "Streetlight",
    description: "Broken streetlight at Vaidya Colony intersection",
    address: "Vaidya Colony, Shirpur, Maharashtra 425405",
    location: new GeoPoint(21.3520, 74.8790),
    status: "In-Progress",
    assignedTo: "Public Works",
    imageUrl: "https://images.unsplash.com/photo-1543525238-54e3d131f7ca?w=400",
    createdAt: Timestamp.fromDate(new Date(Date.now() - 86400000)),
    updatedAt: Timestamp.now()
  },
  {
    category: "Sanitation",
    description: "Overflowing garbage bins near Shirpur Market",
    address: "Main Market Road, Shirpur, Maharashtra 425405",
    location: new GeoPoint(21.3485, 74.8825),
    status: "New",
    assignedTo: "Sanitation",
    imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400",
    createdAt: Timestamp.fromDate(new Date(Date.now() - 172800000)),
    updatedAt: Timestamp.fromDate(new Date(Date.now() - 172800000))
  },
  {
    category: "Graffiti",
    description: "Graffiti on Municipal Office wall needs removal",
    address: "Municipal Office, Station Road, Shirpur, Maharashtra 425405",
    location: new GeoPoint(21.3510, 74.8810),
    status: "Resolved",
    assignedTo: "Parks & Recreation",
    imageUrl: "https://images.unsplash.com/photo-1529651795107-e5a141e34843?w=400",
    createdAt: Timestamp.fromDate(new Date(Date.now() - 604800000)),
    updatedAt: Timestamp.fromDate(new Date(Date.now() - 259200000))
  },
  {
    category: "Pothole",
    description: "Multiple potholes on Hospital Road",
    address: "Hospital Road, Shirpur, Maharashtra 425405",
    location: new GeoPoint(21.3475, 74.8785),
    status: "In-Progress",
    assignedTo: "Public Works",
    imageUrl: "https://images.unsplash.com/photo-1586892478025-2b5472316f22?w=400",
    createdAt: Timestamp.fromDate(new Date(Date.now() - 432000000)),
    updatedAt: Timestamp.fromDate(new Date(Date.now() - 86400000))
  },
  {
    category: "Streetlight",
    description: "Flickering streetlight near R.C. Patel College",
    address: "College Road, near R.C. Patel College, Shirpur, Maharashtra 425405",
    location: new GeoPoint(21.3460, 74.8830),
    status: "New",
    assignedTo: "Transportation",
    imageUrl: "https://images.unsplash.com/photo-1543525238-54e3d131f7ca?w=400",
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now()
  },
  {
    category: "Sanitation",
    description: "Illegal dumping site near Railway Station",
    address: "Railway Station Road, Shirpur, Maharashtra 425405",
    location: new GeoPoint(21.3530, 74.8770),
    status: "Resolved",
    assignedTo: "Sanitation",
    imageUrl: "https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=400",
    createdAt: Timestamp.fromDate(new Date(Date.now() - 1209600000)),
    updatedAt: Timestamp.fromDate(new Date(Date.now() - 604800000))
  },
  {
    category: "Other",
    description: "Damaged bench in Gandhi Park",
    address: "Gandhi Park, Shirpur, Maharashtra 425405",
    location: new GeoPoint(21.3505, 74.8795),
    status: "In-Progress",
    assignedTo: "Parks & Recreation",
    imageUrl: "https://images.unsplash.com/photo-1575997970666-8b9348d9d515?w=400",
    createdAt: Timestamp.fromDate(new Date(Date.now() - 345600000)),
    updatedAt: Timestamp.fromDate(new Date(Date.now() - 172800000))
  }
];

export const addSampleData = async () => {
  try {
    const reportsRef = collection(db, 'reports');
    
    for (const report of sampleReports) {
      await addDoc(reportsRef, report);
      console.log('Added report:', report.category);
    }
    
    console.log('✅ Sample data added successfully!');
    console.log('Refresh the page to see the new data.');
  } catch (error) {
    console.error('Error adding sample data:', error);
  }
};

// To use this, call: addSampleData()
