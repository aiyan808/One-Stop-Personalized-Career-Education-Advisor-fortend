import { useState } from 'react';
import { X, User, Mail, Eye, EyeOff, AlertCircle } from 'lucide-react';
import apiService from '../services/apiService';

type AuthModalProps = {
  mode: 'signin' | 'signup';
  defaultUserType: 'student' | 'parent';
  onClose: () => void;
};

export default function AuthModal({ mode: initialMode, onClose }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const validate = () => {
    if (!email || !password) {
      setError('Please enter email and password');
      return false;
    }
    if (mode === 'signup' && !fullName.trim()) {
      setError('Please enter your full name');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;
    setLoading(true);

    try {
      if (mode === 'signup') {
        const payload = { email, password, name: fullName } as any;
        const res = await apiService.signup(payload);
        if (res?.error) {
          setError(res.error);
        } else {
          try { localStorage.setItem('hasAccount', 'true'); } catch {}
          const loginRes = await apiService.login({ email, password });
          if (loginRes?.session) {
            localStorage.setItem('session', JSON.stringify(loginRes.session));
            onClose();
            return;
          }
          setMode('signin');
          setError('Account created. Please sign in.');
        }
      } else {
        const res = await apiService.login({ email, password });
        if (res?.error) {
          setError(res.error);
        } else if (res?.session) {
          localStorage.setItem('session', JSON.stringify(res.session));
          try { localStorage.setItem('hasAccount', 'true'); } catch {}
          onClose();
        } else {
          setError('Login failed. Please try again.');
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{mode === 'signin' ? 'Welcome Back' : 'Create Account'}</h2>
            <p className="text-gray-600 text-sm">{mode === 'signin' ? 'Sign in to your account' : 'Set up your account'}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
          {/* Full Name (both modes as per request) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="w-4 h-4 inline mr-2" /> Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your full name"
              required
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Mail className="w-4 h-4 inline mr-2" /> Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="you@example.com"
              required
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter your password"
                minLength={6}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
              <AlertCircle className="w-5 h-5 mr-2" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (mode === 'signin' ? 'Signing In...' : 'Creating...') : (mode === 'signin' ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 text-center">
          <button
            onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); }}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            {mode === 'signin' ? "Don't have an account? Create Account" : 'Already have an account? Log In'}
          </button>
        </div>
      </div>
    </div>
  );
}
