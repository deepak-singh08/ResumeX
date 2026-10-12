import React, { useState } from 'react';
import { User } from '../types';
import { ADMIN_EMAIL, ADMIN_PASS, getUsers, saveUsers, setCurrentUser } from '../utils/storage';
import { Lock, Mail, UserCheck, ShieldCheck, ArrowRight, Sparkles, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { ResumeXLogo } from './ResumeXLogo';

interface AuthScreenProps {
  onLoginSuccess: (user: User) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      setError('Please provide both email and password.');
      return;
    }

    const users = getUsers();

    if (mode === 'login') {
      // Check if it's Deepak Thakur (Admin)
      if (cleanEmail === ADMIN_EMAIL.toLowerCase()) {
        if (cleanPassword === ADMIN_PASS) {
          const adminUser: User = {
            id: 'admin_deepak',
            email: ADMIN_EMAIL,
            name: 'Deepak Thakur',
            role: 'admin',
            createdAt: '2026-03-15T00:00:00Z',
            scansCount: 14
          };
          setCurrentUser(adminUser);
          onLoginSuccess(adminUser);
          return;
        } else {
          setError('Admin password incorrect. Check the assigned password.');
          return;
        }
      }

      // Normal user lookup
      const found = users.find(u => u.email.toLowerCase() === cleanEmail);
      if (!found) {
        setError('No account found with this email. Please switch to "Register" to create your account.');
        return;
      }

      if (found.password && found.password !== cleanPassword) {
        setError('Incorrect password. Please verify and try again.');
        return;
      }

      // Log in as normal user
      setCurrentUser(found);
      onLoginSuccess(found);
    } else {
      // Registration mode
      if (cleanEmail === ADMIN_EMAIL.toLowerCase()) {
        setError('This email is the designated Admin account. Please switch to "Sign In" with your admin password.');
        return;
      }

      const existing = users.find(u => u.email.toLowerCase() === cleanEmail);
      if (existing) {
        setError('An account with this email already exists. Please Sign In.');
        return;
      }

      if (cleanPassword.length < 4) {
        setError('Password should be at least 4 characters.');
        return;
      }

      const newUser: User = {
        id: `user_${Date.now()}`,
        email: cleanEmail,
        password: cleanPassword,
        name: name.trim() || cleanEmail.split('@')[0],
        role: 'user',
        createdAt: new Date().toISOString(),
        scansCount: 0
      };

      const updated = [...users, newUser];
      saveUsers(updated);
      setCurrentUser(newUser);
      setSuccessMsg('Account created successfully! Logging you in...');
      setTimeout(() => {
        onLoginSuccess(newUser);
      }, 500);
    }
  };

  const fillAdmin = () => {
    setMode('login');
    setEmail(ADMIN_EMAIL);
    setPassword(ADMIN_PASS);
    setError('');
  };

  const fillDemoUser = () => {
    setMode('login');
    setEmail('rahul.developer@gmail.com');
    setPassword('password123');
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8">
      {/* Brand Header with Generated Logo */}
      <div className="text-center mb-8 max-w-md w-full flex flex-col items-center">
        <ResumeXLogo size="lg" className="mb-4" />
        <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/20 text-blue-400 text-xs font-semibold tracking-wide uppercase mb-2">
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          AI Skill Gap & Career Engine
        </div>
        <p className="text-slate-400 text-xs sm:text-sm max-w-sm">
          Scan your resume, uncover real skill gaps against job descriptions, get free Google courses, and discover matching LinkedIn jobs.
        </p>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-md bg-slate-900/90 backdrop-blur-xl border border-slate-700/60 rounded-2xl shadow-2xl overflow-hidden p-6 sm:p-8">
        
        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-800/80 rounded-xl mb-6 border border-slate-700/50">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={`py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all ${
              mode === 'login'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(''); }}
            className={`py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all ${
              mode === 'register'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Notifications */}
        {error && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs sm:text-sm flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs sm:text-sm flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-300">
                Password
              </label>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all transform active:scale-[0.99] cursor-pointer"
          >
            <span>{mode === 'login' ? 'Sign In to ResumeX' : 'Create My Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Credentials / Demo shortcuts */}
        <div className="mt-6 pt-5 border-t border-slate-800">
          <p className="text-[11px] font-medium text-slate-400 text-center mb-3">
            Quick Auto-Fill Options:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={fillAdmin}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700/80 border border-amber-500/30 rounded-lg text-left transition-all group cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-amber-400 text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin Login</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                deepakthakur.123123@gmail.com
              </p>
            </button>

            <button
              type="button"
              onClick={fillDemoUser}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700/80 border border-slate-700 rounded-lg text-left transition-all group cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-blue-400 text-xs font-semibold">
                <UserCheck className="w-3.5 h-3.5" />
                <span>Sample User</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                rahul.developer@gmail.com
              </p>
            </button>
          </div>
        </div>

      </div>

      {/* Footer Note */}
      <div className="mt-6 text-center text-xs text-slate-500">
        <span>Protected & Private · Works seamlessly on Mobile & Laptop</span>
      </div>
    </div>
  );
};
