import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import BookingForm from '../components/BookingForm';

export default function Dashboard() {
  const { user, token } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [bookings, setBookings] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [stats, setStats] = useState({ total: 0, confirmed: 0, pending: 0, total_revenue: 0, total_users: 0 });

  useEffect(() => {
    if (!token) return;
    if (isAdmin) {
      axios.get('/api/bookings/all', {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => {
        setBookings(res.data);
        setStats({
          total: res.data.length,
          confirmed: res.data.filter(b => b.status === 'confirmed').length,
          pending: res.data.filter(b => b.status === 'pending').length
        });
      }).catch(() => {});
      axios.get('/api/bookings/stats', {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => setStats(prev => ({ ...prev, ...res.data }))).catch(() => {});
    } else {
      axios.get('/api/bookings/my', {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => {
        setBookings(res.data);
        setStats({
          total: res.data.length,
          confirmed: res.data.filter(b => b.status === 'confirmed').length,
          pending: res.data.filter(b => b.status === 'pending').length
        });
      }).catch(() => {});
    }
  }, [token, showForm, isAdmin]);

  const statCards = isAdmin ? [
    { label: 'Total Bookings', value: stats.total, color: 'text-brand-purple', border: 'border-pink-100' },
    { label: 'Confirmed', value: stats.confirmed, color: 'text-green-600', border: 'border-green-100' },
    { label: 'Pending', value: stats.pending, color: 'text-yellow-600', border: 'border-yellow-100' },
    { label: 'Total Revenue', value: `$${stats.total_revenue}`, color: 'text-brand-pink', border: 'border-purple-100' },
    { label: 'Registered Users', value: stats.total_users, color: 'text-blue-600', border: 'border-blue-100' }
  ] : [
    { label: 'My Bookings', value: stats.total, color: 'text-brand-purple', border: 'border-pink-100' },
    { label: 'Confirmed', value: stats.confirmed, color: 'text-green-600', border: 'border-green-100' },
    { label: 'Pending', value: stats.pending, color: 'text-yellow-600', border: 'border-yellow-100' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-gradient-to-r from-brand-pink to-brand-purple rounded-3xl p-8 text-white mb-8 shadow-xl">
          <h1 className="text-3xl font-bold">
            {isAdmin ? 'Admin Dashboard' : `Welcome back, ${user?.full_name}!`} 👋
          </h1>
          <p className="mt-2 opacity-90">
            {isAdmin
              ? 'Manage Kicukiro Park — oversee bookings, facilities, and payments.'
              : 'Manage your Kicukiro Park bookings and explore facilities.'}
          </p>
        </div>

        <div className={`grid gap-6 mb-8 ${isAdmin ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5' : 'grid-cols-1 md:grid-cols-3'}`}>
          {statCards.map((s, i) => (
            <div key={i} className={`bg-white rounded-2xl p-6 shadow-sm border ${s.border}`}>
              <p className="text-gray-500 text-sm">{s.label}</p>
              <p className={`text-3xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {isAdmin && (
          <div className="flex gap-4 mb-8 flex-wrap">
            <Link to="/facilities" className="bg-white border border-brand-pink text-brand-pink px-5 py-2.5 rounded-xl font-semibold hover:bg-pink-50 transition shadow-sm">
              Manage Facilities
            </Link>
            <Link to="/bookings" className="bg-white border border-brand-purple text-brand-purple px-5 py-2.5 rounded-xl font-semibold hover:bg-purple-50 transition shadow-sm">
              All Bookings
            </Link>
            <Link to="/payments" className="bg-white border border-green-500 text-green-600 px-5 py-2.5 rounded-xl font-semibold hover:bg-green-50 transition shadow-sm">
              Payment Records
            </Link>
          </div>
        )}

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            {isAdmin ? 'All Bookings' : 'Your Recent Bookings'}
          </h2>
          {!isAdmin && (
            <button
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-brand-pink to-brand-purple text-white px-6 py-2.5 rounded-xl font-semibold hover:opacity-90 transition shadow-md"
            >
              + Book a Facility
            </button>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="bg-gray-50 text-left text-sm text-gray-500">
                {isAdmin && <th className="px-6 py-4">User</th>}
                <th className="px-6 py-4">Facility</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Duration</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Payment</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="px-6 py-12 text-center text-gray-400">
                    {isAdmin ? 'No bookings in the system yet.' : 'No bookings yet. Book your first facility!'}
                  </td>
                </tr>
              )}
              {bookings.map(b => (
                <tr key={b.booking_id} className="border-t border-gray-100 hover:bg-pink-50/30 transition">
                  {isAdmin && <td className="px-6 py-4 text-gray-700 font-medium">{b.full_name}</td>}
                  <td className="px-6 py-4 font-medium text-gray-800">{b.facility_name}</td>
                  <td className="px-6 py-4 text-gray-600">
                    {new Date(b.booking_date).toLocaleDateString('en-US', {
                      weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                  </td>
                  <td className="px-6 py-4 text-gray-600">{b.duration_hours}h</td>
                  <td className="px-6 py-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                      b.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                      b.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                      b.payment_status === 'completed' ? 'bg-green-100 text-green-700' :
                      b.payment_status === 'failed' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {b.payment_status || 'pending'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <BookingForm
          onClose={() => setShowForm(false)}
          onSuccess={() => setShowForm(false)}
        />
      )}
    </div>
  );
}
