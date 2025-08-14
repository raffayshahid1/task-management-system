import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#f59e0b', '#3b82f6', '#22c55e'];

const AnalyticsPage = () => {
  const { isAuthenticated } = useAuth();
  const [overview, setOverview] = useState({ total: 0, completed: 0, inProgress: 0, pending: 0, overdue: 0 });
  const [trends, setTrends] = useState({ labels: [], created: [], completed: [] });

  useEffect(() => {
    if (!isAuthenticated) return;
    (async () => {
      const ov = await api.get('/analytics/overview');
      setOverview(ov.data);
      const tr = await api.get('/analytics/trends', { params: { period: 'weekly', limit: 8 } });
      setTrends(tr.data);
    })();
  }, [isAuthenticated]);

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const pieData = [
    { name: 'Pending', value: overview.pending },
    { name: 'In Progress', value: overview.inProgress },
    { name: 'Completed', value: overview.completed },
  ];

  const lineData = trends.labels.map((l, i) => ({ label: l, created: trends.created[i], completed: trends.completed[i] }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Analytics Dashboard</h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="card p-4">
          <div className="text-sm text-gray-500">Total Tasks</div>
          <div className="text-2xl font-bold">{overview.total}</div>
        </div>
        <div className="card p-4">
          <div className="text-sm text-gray-500">Completed</div>
          <div className="text-2xl font-bold text-success-600">{overview.completed}</div>
        </div>
        <div className="card p-4">
          <div className="text-sm text-gray-500">In Progress</div>
          <div className="text-2xl font-bold text-primary-600">{overview.inProgress}</div>
        </div>
        <div className="card p-4">
          <div className="text-sm text-gray-500">Overdue</div>
          <div className="text-2xl font-bold text-danger-600">{overview.overdue}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-4">
          <div className="text-lg font-semibold mb-4">Status Breakdown</div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie dataKey="value" data={pieData} cx="50%" cy="50%" outerRadius={100} label>
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-4">
          <div className="text-lg font-semibold mb-4">Weekly Trends</div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={lineData} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="created" stroke="#3b82f6" strokeWidth={2} />
              <Line type="monotone" dataKey="completed" stroke="#22c55e" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;