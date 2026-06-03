import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function BookingForm({ onClose, onSuccess }) {
  const { token } = useAuth();
  const [facilities, setFacilities] = useState([]);
  const [form, setForm] = useState({ facility_id: '', booking_date: '', duration_hours: 1 });
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get('/api/facilities')
      .then(res => setFacilities(res.data))
      .catch(() => setError('Failed to load facilities'));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await axios.post('/api/bookings', form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Booking failed');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
        <h2 className="text-2xl font-bold text-brand-purple mb-6">Book a Facility</h2>
        {error && <p className="text-red-500 mb-4 text-sm">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Facility</label>
            <select
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-brand-pink focus:border-transparent outline-none"
              value={form.facility_id}
              onChange={e => setForm({ ...form, facility_id: e.target.value })}
              required
            >
              <option value="">Select a facility</option>
              {facilities.map(f => (
                <option key={f.facility_id} value={f.facility_id}>
                  {f.name} - ${f.price_per_hour}/hr
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
            <input
              type="datetime-local"
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-brand-pink focus:border-transparent outline-none"
              value={form.booking_date}
              onChange={e => setForm({ ...form, booking_date: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Duration (hours)</label>
            <input
              type="number"
              min="1"
              max="24"
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-brand-pink focus:border-transparent outline-none"
              value={form.duration_hours}
              onChange={e => setForm({ ...form, duration_hours: parseInt(e.target.value) || 1 })}
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-brand-pink to-brand-purple text-white font-semibold py-2.5 rounded-xl hover:opacity-90 transition"
            >
              Confirm Booking
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 text-gray-700 font-semibold py-2.5 rounded-xl hover:bg-gray-200 transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
