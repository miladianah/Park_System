import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await axios.post('/api/auth/login', form);
      login(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-white to-purple-50 px-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md border border-pink-100">
        <div className="text-center mb-8">
          <span className="text-5xl">🌳</span>
          <h1 className="text-3xl font-bold mt-3 bg-gradient-to-r from-brand-pink to-brand-purple bg-clip-text text-transparent">
            Welcome Back
          </h1>
          <p className="text-gray-500 mt-1">Sign in to Kicukiro Park</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl mb-4 text-sm border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              name="email"
              type="email"
              required
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-brand-pink focus:border-transparent outline-none transition"
              value={form.email}
              onChange={handleChange}
              placeholder="john@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              name="password"
              type="password"
              required
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-brand-pink focus:border-transparent outline-none transition"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-brand-pink to-brand-purple text-white font-bold py-3 rounded-xl hover:opacity-90 transition shadow-lg shadow-purple-200"
          >
            Sign In
          </button>
        </form>

        <p className="text-center mt-6 text-gray-500 text-sm">
          Don't have an account?{' '}
          <Link to="/signup" className="text-brand-pink font-semibold hover:underline">Sign Up</Link>
        </p>
      </div>
    </div>
  );
}
