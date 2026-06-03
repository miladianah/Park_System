import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import BookingForm from '../components/BookingForm';

export default function Bookings() {
  const { user, token } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [bookings, setBookings] = useState([]);
  const [showForm, setShowForm] = useState(false);

  const loadBookings = () => {
    const url = isAdmin ? '/api/bookings/all' : '/api/bookings/my';
    axios.get(url, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => setBookings(res.data)).catch(() => {});
  };

  useEffect(() => { loadBookings(); }, [token, isAdmin]);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await axios.patch(`/api/bookings/${id}/cancel`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      loadBookings();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to cancel');
    }
  };

  const handlePaymentStatus = async (paymentId, status) => {
    try {
      await axios.patch(`/api/payments/${paymentId}/status`, { payment_status: status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      loadBookings();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update payment');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              {isAdmin ? 'All Bookings' : 'My Bookings'}
            </h1>
            <p className="text-gray-500 mt-1">
              {isAdmin
                ? 'Manage all facility bookings across Kicukiro Park'
                : 'View and manage your facility bookings'}
            </p>
          </div>
          {!isAdmin && (
            <button
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-brand-pink to-brand-purple text-white px-6 py-2.5 rounded-xl font-semibold hover:opacity-90 transition shadow-md"
            >
              + New Booking
            </button>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="bg-gray-50 text-left text-sm text-gray-500">
                {isAdmin && <th className="px-6 py-4">User</th>}
                <th className="px-6 py-4">Facility</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Duration</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} className="px-6 py-12 text-center text-gray-400">
                    No bookings yet.
                  </td>
                </tr>
              )}
              {bookings.map(b => (
                <tr key={b.booking_id} className="border-t border-gray-100 hover:bg-pink-50/30 transition">
                  {isAdmin && <td className="px-6 py-4 text-gray-700 font-medium">{b.full_name}<br /><span className="text-xs text-gray-400">{b.email}</span></td>}
                  <td className="px-6 py-4 font-medium text-gray-800">{b.facility_name}</td>
                  <td className="px-6 py-4 text-gray-600">
                    {new Date(b.booking_date).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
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
                  <td className="px-6 py-4 text-gray-800 font-medium">${b.amount || '—'}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1.5">
                      {isAdmin ? (
                        <>
                          {b.status !== 'cancelled' && (
                            <button
                              onClick={() => handleCancel(b.booking_id)}
                              className="text-red-500 hover:text-red-700 text-xs font-semibold transition"
                            >
                              Cancel Booking
                            </button>
                          )}
                          <select
                            value={b.payment_status || 'pending'}
                            onChange={e => handlePaymentStatus(b.payment_id, e.target.value)}
                            className="text-xs border border-gray-200 rounded-lg px-2 py-1 outline-none focus:ring-1 focus:ring-brand-pink"
                          >
                            <option value="pending">Pending</option>
                            <option value="completed">Completed</option>
                            <option value="failed">Failed</option>
                            <option value="refunded">Refunded</option>
                          </select>
                        </>
                      ) : (
                        b.status !== 'cancelled' && (
                          <button
                            onClick={() => handleCancel(b.booking_id)}
                            className="text-red-500 hover:text-red-700 text-sm font-semibold transition"
                          >
                            Cancel
                          </button>
                        )
                      )}
                    </div>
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
          onSuccess={loadBookings}
        />
      )}
    </div>
  );
}
