import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-gradient-to-r from-brand-pink to-brand-purple text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/dashboard" className="flex items-center space-x-2">
            <span className="text-2xl">🌳</span>
            <span className="font-bold text-xl">Kicukiro Park</span>
          </Link>
          {user && (
            <div className="flex items-center space-x-6">
              <Link to="/dashboard" className="hover:text-pink-200 transition">Dashboard</Link>
              <Link to="/facilities" className="hover:text-pink-200 transition">Facilities</Link>
              {isAdmin ? (
                <>
                  <Link to="/bookings" className="hover:text-pink-200 transition">Bookings</Link>
                  <Link to="/payments" className="hover:text-pink-200 transition">Payments</Link>
                  <Link to="/reports" className="hover:text-pink-200 transition">Reports</Link>
                </>
              ) : (
                <Link to="/bookings" className="hover:text-pink-200 transition">My Bookings</Link>
              )}
              <span className="inline-block px-2 py-0.5 bg-white/20 rounded-full text-xs font-semibold">
                {isAdmin ? 'Admin' : 'Visitor'}
              </span>
              <span className="text-sm opacity-80">|</span>
              <span className="text-sm">{user.full_name}</span>
              <button
                onClick={handleLogout}
                className="bg-white text-brand-pink px-4 py-1.5 rounded-full text-sm font-semibold hover:bg-pink-100 transition"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
