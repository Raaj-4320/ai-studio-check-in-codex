import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../../AuthContext';
import { UserRole } from '../../types';

interface LoginPageProps {
  role: UserRole;
}

const LoginPage: React.FC<LoginPageProps> = ({ role }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login, profile } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Add navigation logic after login
  React.useEffect(() => {
    if (profile) {
      const userRole = profile?.role;
      switch (userRole) {
        case 'admin': navigate('/admin'); break;
        case 'seller': navigate('/seller'); break;
        case 'customer': navigate('/dashboard'); break;
        case 'delivery': navigate('/delivery'); break;
        default: navigate('/');
      }
    }
  }, [profile, navigate]);

  const getRoleTitle = () => {
    switch (role) {
      case 'admin': return 'Admin Portal';
      case 'seller': return 'Seller Portal';
      case 'delivery': return 'Delivery Portal';
      default: return 'Customer Login';
    }
  };

  const getRegisterLink = () => {
    switch (role) {
      case 'seller': return '/seller/register';
      case 'delivery': return '/delivery/register';
      case 'admin': return null;
      default: return '/register';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="p-8">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
              <ShieldCheck className="w-10 h-10" />
            </div>
          </div>
          
          <h2 className="text-2xl font-bold text-center text-slate-900 mb-2">{getRoleTitle()}</h2>
          <p className="text-slate-500 text-center mb-8">Login to access your MedSmart account</p>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-700 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign In'}
            </button>
          </form>
        </div>
        
        {getRegisterLink() && (
          <div className="p-6 bg-slate-50 border-t border-slate-200 text-center">
            <p className="text-sm text-slate-600">
              Don't have an account? <Link to={getRegisterLink()!} className="text-emerald-600 font-semibold hover:underline">Register Now</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
