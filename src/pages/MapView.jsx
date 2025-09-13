import React, { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import Layout from '../components/Layout';
import LeafletMapComponent from '../components/LeafletMapComponent';
import FilterPanel from '../components/FilterPanel';
import { Filter } from 'lucide-react';

const MapView = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: 'All',
    category: 'All',
    assignedTo: 'All'
  });

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const reportsRef = collection(db, 'reports');
      const snapshot = await getDocs(reportsRef);
      const reportsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setReports(reportsData);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="h-[calc(100vh-2rem)] relative">
        {/* Header */}
        <div className="absolute top-4 left-4 z-[500] bg-white rounded-lg shadow-md p-4">
          <h1 className="text-xl font-bold text-gray-900">Map View</h1>
          <p className="text-sm text-gray-600">Visualize all civic issue reports</p>
        </div>

        {/* Filter Button */}
        <button
          onClick={() => setFilterPanelOpen(!filterPanelOpen)}
          className="absolute top-4 right-4 z-[500] bg-white rounded-lg shadow-md p-3 hover:bg-gray-50 transition-colors"
        >
          <Filter className="h-5 w-5 text-gray-700" />
        </button>

        {/* Filter Panel */}
        <FilterPanel
          filters={filters}
          onFilterChange={setFilters}
          onClose={() => setFilterPanelOpen(false)}
          isOpen={filterPanelOpen}
        />

        {/* Map Legend */}
        <div className="absolute bottom-4 left-4 z-[500] bg-white rounded-lg shadow-md p-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-2">Legend</h3>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-red-500"></div>
              <span className="text-xs text-gray-600">New</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-yellow-500"></div>
              <span className="text-xs text-gray-600">In-Progress</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-green-500"></div>
              <span className="text-xs text-gray-600">Resolved</span>
            </div>
          </div>
        </div>

        {/* Map Container */}
        <div className="w-full h-full">
          <LeafletMapComponent reports={reports} filters={filters} />
        </div>
      </div>
    </Layout>
  );
};

export default MapView;
