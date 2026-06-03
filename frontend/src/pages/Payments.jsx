import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Payments() {
  const { user, token } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [payments, setPayments] = useState([]);

  const load = () => {
    const url = isAdmin ? '/api/payments/all' : '/api/payments/my';
    axios.get(url, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => setPayments(res.data)).catch(() => {});
  };

  useEffect(() => { load(); }, [token, isAdmin]);

  const handleStatus = async (paymentId, payment_status) => {
    try {
      await axios.patch(`/api/payments/${paymentId}/status`, { payment_status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      load();
    } catch (err) {
      alert(err.response?.data?.error || 'Update failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          {isAdmin ? 'All Payments' : 'Payment History'}
        </h1>
        <p className="text-gray-500 mb-8">
          {isAdmin
            ? 'Manage all payments across Kicukiro Park'
            : 'Track your payments for park bookings'}
        </p>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="bg-gray-50 text-left text-sm text-gray-500">
                {isAdmin && <th className="px-6 py-4">User</th>}
                <th className="px-6 py-4">Facility</th>
                <th className="px-6 py-4">Booking Date</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Transaction Date</th>
                {isAdmin && <th className="px-6 py-4">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 7 : 5} className="px-6 py-12 text-center text-gray-400">
                    No payments recorded yet.
                  </td>
                </tr>
              )}
              {payments.map(p => (
                <tr key={p.payment_id} className="border-t border-gray-100 hover:bg-pink-50/30 transition">
                  {isAdmin && <td className="px-6 py-4 text-gray-700 font-medium">{p.full_name}<br /><span className="text-xs text-gray-400">{p.email}</span></td>}
                  <td className="px-6 py-4 font-medium text-gray-800">{p.facility_name}</td>
                  <td className="px-6 py-4 text-gray-600">
                    {new Date(p.booking_date).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'short', day: 'numeric'
                    })}
                  </td>
                  <td className="px-6 py-4 text-gray-800 font-bold">${p.amount}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                      p.payment_status === 'completed' ? 'bg-green-100 text-green-700' :
                      p.payment_status === 'failed' ? 'bg-red-100 text-red-700' :
                      p.payment_status === 'refunded' ? 'bg-blue-100 text-blue-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {p.payment_status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {new Date(p.transaction_date).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                  </td>
                  {isAdmin && (
                    <td className="px-6 py-4">
                      <select
                        value={p.payment_status}
                        onChange={e => handleStatus(p.payment_id, e.target.value)}
                        className="text-xs border border-gray-200 rounded-lg px-2 py-1 outline-none focus:ring-1 focus:ring-brand-pink"
                      >
                        <option value="pending">Pending</option>
                        <option value="completed">Completed</option>
                        <option value="failed">Failed</option>
                        <option value="refunded">Refunded</option>
                      </select>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
