import React, { useState } from 'react';
import { updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { format } from 'date-fns';
import { ChevronUp, ChevronDown, Trash2, Loader2 } from 'lucide-react';

const ReportTable = ({ reports, onUpdate }) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [editingCell, setEditingCell] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const statusOptions = ['New', 'In-Progress', 'Resolved'];
  const departmentOptions = ['Public Works', 'Sanitation', 'Transportation', 'Parks & Recreation'];
  
  // Debug: Log the structure of the first report
  if (reports.length > 0) {
    console.log('First report structure:', reports[0]);
    console.log('Report keys:', Object.keys(reports[0]));
  }

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleStatusChange = async (reportId, newStatus) => {
    try {
      const reportRef = doc(db, 'reports', reportId);
      await updateDoc(reportRef, {
        status: newStatus,
        updatedAt: new Date()
      });
      onUpdate();
      setEditingCell(null);
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleAssignedToChange = async (reportId, newAssigned) => {
    try {
      const reportRef = doc(db, 'reports', reportId);
      await updateDoc(reportRef, {
        assignedTo: newAssigned,
        updatedAt: new Date()
      });
      onUpdate();
      setEditingCell(null);
    } catch (error) {
      console.error('Error updating assignment:', error);
    }
  };

  const handleDelete = async (reportId) => {
    const confirmed = window.confirm('Delete this report? This action cannot be undone.');
    if (!confirmed) return;
    try {
      setDeletingId(reportId);
      await deleteDoc(doc(db, 'reports', reportId));
      onUpdate();
    } catch (error) {
      console.error('Error deleting report:', error);
      alert('Failed to delete report. See console for details.');
    } finally {
      setDeletingId(null);
    }
  };

  const sortedReports = React.useMemo(() => {
    let sortableReports = [...reports];
    if (sortConfig.key) {
      sortableReports.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];

        // Handle timestamp fields
        if (sortConfig.key === 'createdAt' || sortConfig.key === 'updatedAt') {
          // Convert to Date object for comparison
          if (aValue?.toDate) aValue = aValue.toDate();
          else if (aValue?.seconds) aValue = new Date(aValue.seconds * 1000);
          else if (aValue) aValue = new Date(aValue);
          else aValue = new Date(0);
          
          if (bValue?.toDate) bValue = bValue.toDate();
          else if (bValue?.seconds) bValue = new Date(bValue.seconds * 1000);
          else if (bValue) bValue = new Date(bValue);
          else bValue = new Date(0);
        }

        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableReports;
  }, [reports, sortConfig]);

  const formatDate = (dateValue) => {
    if (!dateValue) return 'N/A';
    
    try {
      // Handle Firestore Timestamp
      if (dateValue && typeof dateValue.toDate === 'function') {
        return format(dateValue.toDate(), 'MMM dd, yyyy');
      }
      // Handle regular Date object
      if (dateValue instanceof Date) {
        return format(dateValue, 'MMM dd, yyyy');
      }
      // Handle date string
      if (typeof dateValue === 'string') {
        return format(new Date(dateValue), 'MMM dd, yyyy');
      }
      // Handle timestamp number
      if (typeof dateValue === 'number') {
        return format(new Date(dateValue), 'MMM dd, yyyy');
      }
      // Handle object with seconds (Firestore timestamp structure)
      if (dateValue.seconds) {
        return format(new Date(dateValue.seconds * 1000), 'MMM dd, yyyy');
      }
    } catch (error) {
      console.error('Date formatting error:', error, 'Value:', dateValue);
      return 'Invalid date';
    }
    
    return 'N/A';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'New':
        return 'bg-red-100 text-red-800';
      case 'In-Progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'Resolved':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const SortIcon = ({ column }) => {
    if (sortConfig.key !== column) {
      return <div className="w-4 h-4" />;
    }
    return sortConfig.direction === 'asc' ? 
      <ChevronUp className="h-4 w-4" /> : 
      <ChevronDown className="h-4 w-4" />;
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th 
                onClick={() => handleSort('category')}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              >
                <div className="flex items-center space-x-1">
                  <span>Category</span>
                  <SortIcon column="category" />
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Description
              </th>
              <th 
                onClick={() => handleSort('address')}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              >
                <div className="flex items-center space-x-1">
                  <span>Location</span>
                  <SortIcon column="address" />
                </div>
              </th>
              <th 
                onClick={() => handleSort('status')}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              >
                <div className="flex items-center space-x-1">
                  <span>Status</span>
                  <SortIcon column="status" />
                </div>
              </th>
              <th 
                onClick={() => handleSort('assignedTo')}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              >
                <div className="flex items-center space-x-1">
                  <span>Assigned To</span>
                  <SortIcon column="assignedTo" />
                </div>
              </th>
              <th 
                onClick={() => handleSort('createdAt')}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              >
                <div className="flex items-center space-x-1">
                  <span>Created</span>
                  <SortIcon column="createdAt" />
                </div>
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedReports.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                  No reports found. Add sample data from the setup page.
                </td>
              </tr>
            ) : (
              sortedReports.map((report) => {
                console.log('Report data:', report); // Debug log
                return (
                  <tr key={report.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {report.category || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-xs">
                      <div className="truncate" title={report.description || 'No description'}>
                        {report.description || 'No description'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-xs">
                      <div className="truncate" title={report.address || 'No address'}>
                        {report.address || 'No address'}
                      </div>
                    </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {editingCell === `${report.id}-status` ? (
                    <select
                      value={report.status}
                      onChange={(e) => handleStatusChange(report.id, e.target.value)}
                      onBlur={() => setEditingCell(null)}
                      autoFocus
                      className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      {statusOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  ) : (
                    <span
                      onClick={() => setEditingCell(`${report.id}-status`)}
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full cursor-pointer ${getStatusColor(report.status)}`}
                    >
                      {report.status}
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {editingCell === `${report.id}-assigned` ? (
                    <select
                      value={report.assignedTo || ''}
                      onChange={(e) => handleAssignedToChange(report.id, e.target.value)}
                      onBlur={() => setEditingCell(null)}
                      autoFocus
                      className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="">Unassigned</option>
                      {departmentOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  ) : (
                    <span
                      onClick={() => setEditingCell(`${report.id}-assigned`)}
                      className="text-sm text-gray-900 cursor-pointer hover:text-primary-600"
                    >
                      {report.assignedTo || 'Unassigned'}
                    </span>
                  )}
                </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(report.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <button
                        onClick={() => handleDelete(report.id)}
                        disabled={deletingId === report.id}
                        title="Delete report"
                        className="inline-flex items-center px-3 py-1.5 text-sm rounded-md border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {deletingId === report.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                        <span className="ml-2">Delete</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReportTable;
