import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Reports() {
  const { token } = useAuth();
  const [period, setPeriod] = useState('daily');
  const [dateStr, setDateStr] = useState(new Date().toISOString().slice(0, 10));
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchReport = () => {
    setLoading(true);
    axios.get('/api/reports', {
      params: { period, date: dateStr },
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => setReport(res.data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchReport(); }, [period, dateStr, token]);

  const handlePrint = () => window.print();

  const badge = (val) => {
    const map = {
      confirmed: 'bg-green-100 text-green-700',
      completed: 'bg-green-100 text-green-700',
      pending: 'bg-yellow-100 text-yellow-700',
      cancelled: 'bg-red-100 text-red-700',
      failed: 'bg-red-100 text-red-700',
      refunded: 'bg-blue-100 text-blue-700'
    };
    return `inline-block px-3 py-1 rounded-full text-xs font-semibold ${map[val] || 'bg-gray-100 text-gray-700'}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Reports</h1>
            <p className="text-gray-500 mt-1">Daily, weekly, and monthly performance summaries</p>
          </div>
          <button
            onClick={handlePrint}
            className="no-print mt-4 sm:mt-0 bg-gradient-to-r from-brand-pink to-brand-purple text-white px-6 py-2.5 rounded-xl font-semibold hover:opacity-90 transition shadow-md flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Print Report
          </button>
        </div>

        <div className="no-print flex flex-wrap gap-4 mb-8">
          <div className="flex rounded-xl overflow-hidden border border-gray-200 shadow-sm">
            {['daily', 'weekly', 'monthly'].map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-5 py-2.5 text-sm font-semibold transition ${
                  period === p
                    ? 'bg-gradient-to-r from-brand-pink to-brand-purple text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>
          <input
            type="date"
            value={dateStr}
            onChange={e => setDateStr(e.target.value)}
            className="border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-brand-pink outline-none shadow-sm"
          />
          <button
            onClick={fetchReport}
            className="bg-white border border-brand-pink text-brand-pink px-5 py-2.5 rounded-xl font-semibold hover:bg-pink-50 transition shadow-sm"
          >
            Refresh
          </button>
        </div>

        {loading && (
          <div className="text-center py-20 text-gray-400">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-brand-purple mx-auto mb-4"></div>
            Generating report...
          </div>
        )}

        {report && !loading && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 print-shadow print-section">
              <h2 className="text-xl font-bold text-gray-800 mb-1">
                {period.charAt(0).toUpperCase() + period.slice(1)} Report
              </h2>
              <p className="text-brand-pink font-semibold text-lg">{report.label}</p>
              <p className="text-xs text-gray-400 mt-1">
                {new Date(report.date_start).toLocaleString()} – {new Date(report.date_end).toLocaleString()}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 print-section">
              {[
                { label: 'Total Bookings', value: report.summary.total_bookings, color: 'text-brand-purple', border: 'border-pink-100' },
                { label: 'Confirmed', value: report.summary.confirmed_count, color: 'text-green-600', border: 'border-green-100' },
                { label: 'Cancelled', value: report.summary.cancelled_count, color: 'text-red-600', border: 'border-red-100' },
                { label: 'Revenue (Completed)', value: `$${report.summary.total_revenue}`, color: 'text-brand-pink', border: 'border-purple-100' },
                { label: 'Pending Revenue', value: `$${report.summary.pending_revenue}`, color: 'text-yellow-600', border: 'border-yellow-100' },
                { label: 'New Users', value: report.summary.new_users, color: 'text-blue-600', border: 'border-blue-100' }
              ].map((s, i) => (
                <div key={i} className={`bg-white rounded-2xl p-5 shadow-sm border ${s.border}`}>
                  <p className="text-gray-500 text-sm">{s.label}</p>
                  <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print-section">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Facility Usage</h3>
                {report.facility_usage.length === 0 ? (
                  <p className="text-gray-400 text-sm">No facility bookings in this period.</p>
                ) : (
                  <div className="space-y-3">
                    {report.facility_usage.map((f, i) => {
                      const max = Math.max(...report.facility_usage.map(x => x.bookings_count));
                      const pct = max > 0 ? (f.bookings_count / max) * 100 : 0;
                      return (
                        <div key={i}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="font-medium text-gray-700">{f.name}</span>
                            <span className="text-gray-500">{f.bookings_count} bookings · ${f.revenue}</span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-2.5">
                            <div
                              className="bg-gradient-to-r from-brand-pink to-brand-purple h-2.5 rounded-full transition-all"
                              style={{ width: `${pct}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Payment Breakdown</h3>
                {report.payment_breakdown.length === 0 ? (
                  <p className="text-gray-400 text-sm">No payments in this period.</p>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-500 border-b border-gray-100">
                        <th className="pb-3 font-medium">Status</th>
                        <th className="pb-3 font-medium">Count</th>
                        <th className="pb-3 font-medium text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.payment_breakdown.map((p, i) => (
                        <tr key={i} className="border-b border-gray-50">
                          <td className="py-3"><span className={badge(p.payment_status)}>{p.payment_status}</span></td>
                          <td className="py-3 text-gray-700">{p.count}</td>
                          <td className="py-3 text-gray-800 font-semibold text-right">${p.total}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 print-section">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Bookings in Period</h3>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[500px] text-sm">
                  <thead>
                    <tr className="text-left text-gray-500 border-b border-gray-100">
                      <th className="pb-3 font-medium">User</th>
                      <th className="pb-3 font-medium">Facility</th>
                      <th className="pb-3 font-medium">Date</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.summary.total_bookings === '0' ? (
                      <tr><td colSpan={5} className="py-8 text-center text-gray-400">No bookings recorded.</td></tr>
                    ) : (
                      <tr><td colSpan={5} className="py-8 text-center text-gray-400">
                        Detailed booking list available in the Bookings section.
                      </td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="text-center text-xs text-gray-400 pt-4 pb-8 no-print">
              Report generated on {new Date().toLocaleString()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
