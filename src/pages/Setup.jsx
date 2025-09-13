import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addSampleData } from '../utils/addSampleData';
import Layout from '../components/Layout';
import { Database, CheckCircle, AlertCircle } from 'lucide-react';

const Setup = () => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleAddSampleData = async () => {
    setLoading(true);
    setError(null);
    try {
      await addSampleData();
      setSuccess(true);
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Setup & Sample Data</h1>
        
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center mb-4">
            <Database className="h-6 w-6 text-primary-600 mr-2" />
            <h2 className="text-xl font-semibold">Add Sample Data</h2>
          </div>
          
          <p className="text-gray-600 mb-6">
            Click the button below to populate your database with sample civic issue reports. 
            This will add 8 sample reports with different statuses, categories, and locations around Shirpur, Maharashtra.
          </p>
          
          {!success && !error && (
            <button
              onClick={handleAddSampleData}
              disabled={loading}
              className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Adding Sample Data...' : 'Add Sample Data'}
            </button>
          )}
          
          {success && (
            <div className="flex items-center text-green-600">
              <CheckCircle className="h-5 w-5 mr-2" />
              <span>Sample data added successfully! Redirecting to dashboard...</span>
            </div>
          )}
          
          {error && (
            <div className="flex items-center text-red-600">
              <AlertCircle className="h-5 w-5 mr-2" />
              <span>Error: {error}</span>
            </div>
          )}
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">What the sample data includes:</h3>
          <ul className="space-y-2 text-blue-800">
            <li>• <strong>8 Reports</strong> with various issue types (Pothole, Streetlight, Sanitation, etc.)</li>
            <li>• <strong>Different Statuses</strong>: New, In-Progress, and Resolved</li>
            <li>• <strong>Shirpur Locations</strong> with real coordinates including Bus Stand, Market, Hospital Road, etc.</li>
            <li>• <strong>Department Assignments</strong>: Public Works, Sanitation, Transportation, Parks & Recreation</li>
            <li>• <strong>Timestamps</strong> spanning the last two weeks for realistic analytics</li>
          </ul>
        </div>
      </div>
    </Layout>
  );
};

export default Setup;
