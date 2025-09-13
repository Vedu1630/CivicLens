import React, { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import Layout from '../components/Layout';
import ReportTable from '../components/ReportTable';
import { FileText, Database, Bug } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { checkReportStructure, addTestReport, trimReportsToEight } from '../utils/debugReport';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchReports();
  }, []);

  const handleDebugCheck = async () => {
    console.log('=== Debug Check Started ===');
    await checkReportStructure();
    console.log('=== Debug Check Complete ===');
  };

  const handleAddTestReport = async () => {
    try {
      console.log('Adding test report...');
      await addTestReport();
      await fetchReports(); // Refresh the list
      console.log('Test report added successfully');
    } catch (error) {
      console.error('Failed to add test report:', error);
    }
  };

  const handleTrimToEight = async () => {
    const confirmTrim = window.confirm('This will delete all but the most recent 8 reports. Continue?');
    if (!confirmTrim) return;
    try {
      const result = await trimReportsToEight();
      console.log(`Trimmed reports: kept ${result.kept}, deleted ${result.deleted}, from total ${result.total}`);
      await fetchReports();
      alert(`Done. Kept ${result.kept}, deleted ${result.deleted}.`);
    } catch (error) {
      console.error('Failed to trim reports:', error);
      alert('Failed to trim reports. See console for details.');
    }
  };

  const fetchReports = async () => {
    try {
      const reportsRef = collection(db, 'reports');
      const snapshot = await getDocs(reportsRef);
      const reportsData = snapshot.docs.map(doc => {
        const data = doc.data();
        console.log('Fetched report:', { id: doc.id, ...data }); // Debug log
        return {
          id: doc.id,
          ...data
        };
      });
      console.log('Total reports fetched:', reportsData.length);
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
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">All Reports</h1>
            <p className="text-gray-600 mt-1">Manage and track all civic issue reports</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-primary-100 text-primary-700 px-4 py-2 rounded-lg">
              <FileText className="h-5 w-5" />
              <span className="font-medium">{reports.length} Total Reports</span>
            </div>
          </div>
        </div>
        
        {/* Debug Controls - Remove these in production */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bug className="h-5 w-5 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-800">Debug Tools (Remove in Production)</span>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={handleDebugCheck}
                className="px-3 py-1 bg-yellow-600 text-white text-sm rounded hover:bg-yellow-700"
              >
                Check Data Structure
              </button>
              <button
                onClick={handleAddTestReport}
                className="px-3 py-1 bg-yellow-600 text-white text-sm rounded hover:bg-yellow-700"
              >
                Add Test Report
              </button>
              <button
                onClick={handleTrimToEight}
                className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
              >
                Trim to 8 Reports
              </button>
              <button
                onClick={() => navigate('/setup')}
                className="px-3 py-1 bg-primary-600 text-white text-sm rounded hover:bg-primary-700"
              >
                Add Sample Data
              </button>
            </div>
          </div>
        </div>

        {reports.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <FileText className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Reports Found</h3>
            <p className="text-gray-500 mb-6">There are no civic issue reports in the system yet.</p>
            <button
              onClick={() => navigate('/setup')}
              className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              <Database className="h-5 w-5 mr-2" />
              Add Sample Data
            </button>
          </div>
        ) : (
          <ReportTable reports={reports} onUpdate={fetchReports} />
        )}
      </div>
    </Layout>
  );
};

export default Reports;
