import React, { useState, useEffect } from 'react';
import { User } from './types';
import { getCurrentUser, setCurrentUser as saveSessionUser, ADMIN_EMAIL } from './utils/storage';
import { AuthScreen } from './components/AuthScreen';
import { UserDashboard } from './components/UserDashboard';
import { AdminDashboard } from './components/AdminDashboard';

export default function App() {
  const [currentUser, setCurrentUserState] = useState<User | null>(null);
  const [adminMode, setAdminMode] = useState<'admin_view' | 'user_scan_view'>('admin_view');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Restore session on load
    const user = getCurrentUser();
    if (user) {
      setCurrentUserState(user);
    }
    setIsLoading(false);
  }, []);

  const handleLoginSuccess = (user: User) => {
    setCurrentUserState(user);
    saveSessionUser(user);
    setAdminMode('admin_view');
  };

  const handleLogout = () => {
    setCurrentUserState(null);
    saveSessionUser(null);
    setAdminMode('admin_view');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-300">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium">Loading ResumeX...</span>
        </div>
      </div>
    );
  }

  // Not logged in: Show the clean unified Auth screen (Login/Register)
  if (!currentUser) {
    return <AuthScreen onLoginSuccess={handleLoginSuccess} />;
  }

  // Check if admin
  const isAdmin = currentUser.role === 'admin' || currentUser.email.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  // If Admin: show Admin Dashboard (with option to switch to user scan preview and back)
  if (isAdmin) {
    if (adminMode === 'admin_view') {
      return (
        <AdminDashboard
          user={currentUser}
          onLogout={handleLogout}
          onOpenScanner={() => setAdminMode('user_scan_view')}
        />
      );
    } else {
      return (
        <UserDashboard
          user={currentUser}
          onLogout={handleLogout}
          isAdminViewingAsUser={true}
          onBackToAdmin={() => setAdminMode('admin_view')}
        />
      );
    }
  }

  // If Normal User: Strictly show User Dashboard only - ZERO admin UI
  return (
    <UserDashboard
      user={currentUser}
      onLogout={handleLogout}
      isAdminViewingAsUser={false}
    />
  );
}
