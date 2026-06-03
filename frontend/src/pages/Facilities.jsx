import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Facilities() {
  const { user, token } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [facilities, setFacilities] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: '', type: 'Sports', price_per_hour: '', description: '' });

  const load = () => {
    axios.get('/api/facilities').then(res => setFacilities(res.data)).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setEditItem(null);
    setForm({ name: '', type: 'Sports', price_per_hour: '', description: '' });
    setShowModal(true);
  };

  const openEdit = (f) => {
    setEditItem(f);
    setForm({ name: f.name, type: f.type, price_per_hour: f.price_per_hour, description: f.description || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, price_per_hour: parseFloat(form.price_per_hour) };
      if (editItem) {
        await axios.put(`/api/facilities/${editItem.facility_id}`, { ...payload, is_available: editItem.is_available }, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post('/api/facilities', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      setShowModal(false);
      load();
    } catch (err) {
      alert(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this facility permanently?')) return;
    try {
      await axios.delete(`/api/facilities/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      load();
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed');
    }
  };

  const typeColors = {
    Sports: 'bg-green-100 text-green-700',
    Nature: 'bg-blue-100 text-blue-700',
    Event: 'bg-purple-100 text-purple-700'
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Park Facilities</h1>
            <p className="text-gray-500 mt-1">Explore all available facilities at Kicukiro Park</p>
          </div>
          {isAdmin && (
            <button
              onClick={openAdd}
              className="bg-gradient-to-r from-brand-pink to-brand-purple text-white px-6 py-2.5 rounded-xl font-semibold hover:opacity-90 transition shadow-md"
            >
              + Add Facility
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {facilities.map(f => (
            <div key={f.facility_id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition group">
              <div className="flex items-start justify-between mb-4">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${typeColors[f.type]}`}>
                  {f.type}
                </span>
                {f.is_available ? (
                  <span className="text-green-500 text-xs font-semibold">Available</span>
                ) : (
                  <span className="text-red-500 text-xs font-semibold">Unavailable</span>
                )}
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2 group-hover:text-brand-pink transition">
                {f.name}
              </h3>
              <p className="text-gray-500 text-sm mb-4 line-clamp-2">{f.description}</p>
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div>
                  <span className="text-2xl font-bold text-brand-purple">${f.price_per_hour}</span>
                  <span className="text-gray-400 text-sm ml-1">/ hour</span>
                </div>
                {isAdmin && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEdit(f)}
                      className="text-brand-pink hover:text-brand-pink-dark text-sm font-semibold transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(f.facility_id)}
                      className="text-red-500 hover:text-red-700 text-sm font-semibold transition"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
            <h2 className="text-2xl font-bold text-brand-purple mb-6">
              {editItem ? 'Edit Facility' : 'Add Facility'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text" required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-brand-pink outline-none"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-brand-pink outline-none"
                  value={form.type}
                  onChange={e => setForm({ ...form, type: e.target.value })}
                >
                  <option value="Sports">Sports</option>
                  <option value="Nature">Nature</option>
                  <option value="Event">Event</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price per hour ($)</label>
                <input
                  type="number" step="0.01" min="0" required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-brand-pink outline-none"
                  value={form.price_per_hour}
                  onChange={e => setForm({ ...form, price_per_hour: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-brand-pink outline-none resize-none"
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-brand-pink to-brand-purple text-white font-semibold py-2.5 rounded-xl hover:opacity-90 transition"
                >
                  {editItem ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-gray-100 text-gray-700 font-semibold py-2.5 rounded-xl hover:bg-gray-200 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
