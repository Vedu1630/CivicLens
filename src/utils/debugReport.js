// Debug utility helpers for reports
import { collection, addDoc, Timestamp, GeoPoint, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../config/firebase';

export const addTestReport = async () => {
  try {
    const testReport = {
      category: "Pothole",
      description: "Test pothole report for debugging",
      address: "Test Street, Shirpur, Maharashtra",
      location: new GeoPoint(21.3498, 74.8802),
      status: "New",
      assignedTo: "Public Works",
      imageUrl: "",
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    };
    
    const docRef = await addDoc(collection(db, 'reports'), testReport);
    console.log('Test report added with ID:', docRef.id);
    console.log('Test report data:', testReport);
    return docRef.id;
  } catch (error) {
    console.error('Error adding test report:', error);
    throw error;
  }
};

// Function to check what fields exist in current reports
export const checkReportStructure = async () => {
  try {
    const { getDocs, collection } = await import('firebase/firestore');
    const snapshot = await getDocs(collection(db, 'reports'));
    
    if (snapshot.empty) {
      console.log('No reports found in database');
      return;
    }
    
    snapshot.docs.forEach((doc, index) => {
      const data = doc.data();
      console.log(`Report ${index + 1} (ID: ${doc.id}):`, data);
      console.log('Fields present:', Object.keys(data));
      
      // Check for expected fields
      const expectedFields = ['category', 'description', 'address', 'status', 'assignedTo', 'createdAt'];
      const missingFields = expectedFields.filter(field => !(field in data));
      
      if (missingFields.length > 0) {
        console.warn('Missing fields:', missingFields);
      }
    });
  } catch (error) {
    console.error('Error checking report structure:', error);
  }
};

// Helper to normalize various date shapes to milliseconds since epoch
const toMillis = (value) => {
  if (!value) return 0;
  try {
    if (typeof value.toDate === 'function') return value.toDate().getTime();
    if (value instanceof Date) return value.getTime();
    if (typeof value === 'string') return new Date(value).getTime() || 0;
    if (typeof value === 'number') return value;
    if (value.seconds) return value.seconds * 1000;
  } catch (_) {
    return 0;
  }
  return 0;
};

// Delete all reports except the most recent 8 (by createdAt, falling back to updatedAt, then ID)
export const trimReportsToEight = async () => {
  const snapshot = await getDocs(collection(db, 'reports'));
  const docs = snapshot.docs.map(d => ({ id: d.id, data: d.data() }));

  if (docs.length <= 8) {
    return { kept: docs.length, deleted: 0, total: docs.length };
  }

  // Sort by createdAt desc, fallback to updatedAt, then by id as last resort
  docs.sort((a, b) => {
    const aTime = toMillis(a.data.createdAt) || toMillis(a.data.updatedAt) || 0;
    const bTime = toMillis(b.data.createdAt) || toMillis(b.data.updatedAt) || 0;
    if (aTime === bTime) {
      return a.id < b.id ? 1 : -1; // consistent desc order
    }
    return bTime - aTime;
  });

  const toKeep = docs.slice(0, 8);
  const toDelete = docs.slice(8);

  for (const d of toDelete) {
    await deleteDoc(doc(db, 'reports', d.id));
    console.log('Deleted report:', d.id, d.data.category || d.data.title || '(no category)');
  }

  return { kept: toKeep.length, deleted: toDelete.length, total: docs.length };
};
