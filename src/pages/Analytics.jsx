import React, { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import Layout from '../components/Layout';
import { 
  LineChart, 
  Line,
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  ResponsiveContainer 
} from 'recharts';
import { 
  TrendingUp, 
  Clock, 
  Brain,
  AlertCircle 
} from 'lucide-react';
import { format, startOfWeek, differenceInDays } from 'date-fns';

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [timeSeriesData, setTimeSeriesData] = useState([]);
  const [resolutionData, setResolutionData] = useState([]);
  const [insights, setInsights] = useState({
    avgResolutionTime: 0,
    topCategory: '',
    topDepartment: '',
    resolutionRate: 0
  });

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      const reportsRef = collection(db, 'reports');
      const snapshot = await getDocs(reportsRef);
      const reports = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Process time series data (reports over time)
      const weeklyData = {};
      reports.forEach(report => {
        if (report.createdAt) {
          const week = startOfWeek(report.createdAt.toDate());
          const weekKey = format(week, 'MMM dd');
          weeklyData[weekKey] = (weeklyData[weekKey] || 0) + 1;
        }
      });

      const timeData = Object.entries(weeklyData)
        .map(([week, count]) => ({ week, count }))
        .slice(-8); // Last 8 weeks
      setTimeSeriesData(timeData);

      // Process resolution time by department
      const departmentResolution = {};
      const departmentCount = {};
      let totalResolutionTime = 0;
      let resolvedCount = 0;

      reports.forEach(report => {
        if (report.status === 'Resolved' && report.createdAt && report.updatedAt) {
          const created = report.createdAt.toDate();
          const updated = report.updatedAt.toDate();
          const days = differenceInDays(updated, created);
          
          if (report.assignedTo) {
            departmentResolution[report.assignedTo] = 
              (departmentResolution[report.assignedTo] || 0) + days;
            departmentCount[report.assignedTo] = 
              (departmentCount[report.assignedTo] || 0) + 1;
          }
          
          totalResolutionTime += days;
          resolvedCount++;
        }
      });

      const resData = Object.entries(departmentResolution).map(([dept, totalDays]) => ({
        department: dept,
        avgDays: Math.round(totalDays / departmentCount[dept])
      }));
      setResolutionData(resData);

      // Calculate insights
      const categoryCount = {};
      const deptAssignments = {};
      
      reports.forEach(report => {
        if (report.category) {
          categoryCount[report.category] = (categoryCount[report.category] || 0) + 1;
        }
        if (report.assignedTo) {
          deptAssignments[report.assignedTo] = (deptAssignments[report.assignedTo] || 0) + 1;
        }
      });

      const topCat = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0];
      const topDept = Object.entries(deptAssignments).sort((a, b) => b[1] - a[1])[0];

      setInsights({
        avgResolutionTime: resolvedCount > 0 ? Math.round(totalResolutionTime / resolvedCount) : 0,
        topCategory: topCat ? topCat[0] : 'N/A',
        topDepartment: topDept ? topDept[0] : 'N/A',
        resolutionRate: reports.length > 0 ? 
          Math.round((resolvedCount / reports.length) * 100) : 0
      });

    } catch (error) {
      console.error('Error fetching analytics data:', error);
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
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600 mt-1">Data-driven insights and performance metrics</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Avg Resolution Time</h3>
              <Clock className="h-5 w-5 text-primary-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{insights.avgResolutionTime} days</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Resolution Rate</h3>
              <TrendingUp className="h-5 w-5 text-success" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{insights.resolutionRate}%</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Top Category</h3>
              <AlertCircle className="h-5 w-5 text-warning" />
            </div>
            <p className="text-lg font-bold text-gray-900">{insights.topCategory}</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Busiest Department</h3>
              <Brain className="h-5 w-5 text-primary-600" />
            </div>
            <p className="text-lg font-bold text-gray-900">{insights.topDepartment}</p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Time Series Chart */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Reports Over Time</h3>
            {timeSeriesData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={timeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    stroke="#2563eb" 
                    strokeWidth={2}
                    name="New Reports"
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-gray-500">
                <p>No time series data available</p>
              </div>
            )}
          </div>

          {/* Resolution Time by Department */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Resolution Time by Department</h3>
            {resolutionData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={resolutionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="department" 
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="avgDays" fill="#10b981" name="Avg Days to Resolve" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-gray-500">
                <p>No resolution data available</p>
              </div>
            )}
          </div>
        </div>

        {/* AI Insights Panel */}
        <div className="bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg shadow-md p-6">
          <div className="flex items-center mb-4">
            <Brain className="h-6 w-6 text-primary-600 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900">AI-Powered Insights</h3>
            <span className="ml-2 px-2 py-1 bg-primary-600 text-white text-xs rounded-full">Coming Soon</span>
          </div>
          
          <div className="bg-white rounded-lg p-4 space-y-3">
            <div className="border-l-4 border-primary-500 pl-4">
              <p className="text-sm text-gray-700">
                <strong>Prediction:</strong> Based on current trends, expect a 15% increase in pothole reports 
                over the next month due to seasonal weather patterns.
              </p>
            </div>
            
            <div className="border-l-4 border-warning pl-4">
              <p className="text-sm text-gray-700">
                <strong>Recommendation:</strong> Consider allocating additional resources to the Public Works 
                department to maintain the current resolution time during the expected surge.
              </p>
            </div>
            
            <div className="border-l-4 border-success pl-4">
              <p className="text-sm text-gray-700">
                <strong>Efficiency Tip:</strong> Reports in the downtown area cluster around specific blocks. 
                Scheduling batch resolutions could improve efficiency by 30%.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Analytics;
