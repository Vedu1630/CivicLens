import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import Layout from '../components/Layout';
import MetricCard from '../components/MetricCard';
import RecentReports from '../components/RecentReports';
import { 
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
  AlertCircle, 
  Clock, 
  CheckCircle, 
  FileText 
} from 'lucide-react';

const Dashboard = () => {
  const [metrics, setMetrics] = useState({
    active: 0,
    inProgress: 0,
    resolved: 0,
    total: 0
  });
  const [recentReports, setRecentReports] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch all reports for metrics
      const reportsRef = collection(db, 'reports');
      const allReportsSnapshot = await getDocs(reportsRef);
      
      let activeCount = 0;
      let inProgressCount = 0;
      let resolvedCount = 0;
      const categoryCount = {};

      allReportsSnapshot.forEach((doc) => {
        const data = doc.data();
        
        // Count by status
        if (data.status === 'New' || data.status === 'In-Progress') {
          activeCount++;
        }
        if (data.status === 'In-Progress') {
          inProgressCount++;
        }
        if (data.status === 'Resolved') {
          resolvedCount++;
        }

        // Count by category
        if (data.category) {
          categoryCount[data.category] = (categoryCount[data.category] || 0) + 1;
        }
      });

      setMetrics({
        active: activeCount,
        inProgress: inProgressCount,
        resolved: resolvedCount,
        total: allReportsSnapshot.size
      });

      // Prepare category data for chart
      const chartData = Object.entries(categoryCount).map(([category, count]) => ({
        category,
        count
      }));
      setCategoryData(chartData);

      // Fetch recent reports
      const recentQuery = query(
        reportsRef,
        orderBy('createdAt', 'desc'),
        limit(5)
      );
      const recentSnapshot = await getDocs(recentQuery);
      const recent = recentSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setRecentReports(recent);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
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
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Overview of civic issue reports</p>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Active Issues"
            value={metrics.active}
            icon={AlertCircle}
            color="danger"
          />
          <MetricCard
            title="In Progress"
            value={metrics.inProgress}
            icon={Clock}
            color="warning"
          />
          <MetricCard
            title="Resolved"
            value={metrics.resolved}
            icon={CheckCircle}
            color="success"
          />
          <MetricCard
            title="Total Reports"
            value={metrics.total}
            icon={FileText}
            color="primary"
          />
        </div>

        {/* Charts and Recent Reports */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Category Chart */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Reports by Category</h3>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="category" 
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#2563eb" name="Reports" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-gray-500">
                <div className="text-center">
                  <AlertCircle className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                  <p>No data available</p>
                </div>
              </div>
            )}
          </div>

          {/* Recent Reports */}
          <RecentReports reports={recentReports} />
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
