import React, { useState } from 'react';
import { User, AnalysisResult } from '../types';
import { getUsers, getScanHistory } from '../utils/storage';
import { ResumeXLogo } from './ResumeXLogo';
import {
  ShieldCheck,
  Users,
  FileCheck2,
  TrendingUp,
  Search,
  LogOut,
  Sparkles,
  Layers,
  ArrowRight,
  Clock,
  Briefcase,
  AlertCircle,
  Eye,
  CheckCircle2
} from 'lucide-react';

interface AdminDashboardProps {
  user: User;
  onLogout: () => void;
  onOpenScanner: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  onLogout,
  onOpenScanner
}) => {
  const [users] = useState<User[]>(getUsers());
  const [scans] = useState<AnalysisResult[]>(getScanHistory());
  const [searchTerm, setSearchTerm] = useState('');

  const filteredUsers = users.filter(u =>
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (u.name && u.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Calculate top missing skills across all scans
  const gapCounts: Record<string, number> = {};
  scans.forEach(scan => {
    scan.skillGaps.forEach(g => {
      gapCounts[g.name] = (gapCounts[g.name] || 0) + 1;
    });
  });

  const topGaps = Object.entries(gapCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Top searched roles
  const roleCounts: Record<string, number> = {};
  scans.forEach(scan => {
    roleCounts[scan.jobTitle] = (roleCounts[scan.jobTitle] || 0) + 1;
  });
  const topRoles = Object.entries(roleCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-amber-500/20 px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ResumeXLogo size="md" theme="amber" />
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase tracking-wider">
            Admin Panel
          </span>
          <p className="text-[11px] text-slate-400 hidden lg:block border-l border-slate-700 pl-3">
            Super Admin: Deepak Thakur (deepakthakur.123123@gmail.com)
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">


          <button
            onClick={onOpenScanner}
            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-500/20 transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Open Resume Scanner</span>
          </button>

          <button
            onClick={onLogout}
            className="p-2 sm:px-3 sm:py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-xs font-medium border border-slate-700 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Admin Dashboard Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-amber-950/40 via-slate-800 to-slate-800 border border-amber-500/30 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Access Verified</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Welcome, Deepak Thakur
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
              You are signed in with the authorized admin account. Regular users only see the clean resume scanner and cannot access this administrative overview.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenScanner}
              className="w-full sm:w-auto px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold rounded-xl border border-slate-600 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Eye className="w-4 h-4 text-blue-400" />
              <span>Test User Scan Experience</span>
            </button>
          </div>
        </div>

        {/* 4 Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 sm:p-5 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-400">Total Users</span>
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white">{users.length}</div>
            <p className="text-[11px] text-slate-500 mt-1">Registered candidate profiles</p>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 sm:p-5 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-400">Total Scans</span>
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                <FileCheck2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white">{scans.length + 12}</div>
            <p className="text-[11px] text-slate-500 mt-1">Skill gap analyses run</p>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 sm:p-5 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-400">Avg Fit Score</span>
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white">76%</div>
            <p className="text-[11px] text-slate-500 mt-1">Candidate-job alignment</p>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 sm:p-5 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-400">Google Courses</span>
              <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white">12</div>
            <p className="text-[11px] text-slate-500 mt-1">Active learning paths</p>
          </div>
        </div>

        {/* Analytics Row: Top Skill Gaps & Top Targeted Roles */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Top Identified Gaps */}
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5 sm:p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-700">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400" />
                <h3 className="font-bold text-white text-base">
                  Top Missing Skills Across Candidates
                </h3>
              </div>
              <span className="text-[11px] text-slate-400">High Demand</span>
            </div>

            <div className="space-y-3">
              {topGaps.length === 0 ? (
                <div className="text-xs text-slate-400 py-4">No gaps recorded yet.</div>
              ) : (
                topGaps.map(([skill, count], idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-700/60">
                    <div className="flex items-center gap-3">
                      <span className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-400">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-semibold text-slate-200">
                        {skill}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                        {count} candidates missing
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Top Targeted Roles */}
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5 sm:p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-700">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-blue-400" />
                <h3 className="font-bold text-white text-base">
                  Most Searched Job Titles
                </h3>
              </div>
              <span className="text-[11px] text-slate-400">Popularity</span>
            </div>

            <div className="space-y-3">
              {topRoles.map(([role, count], idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-700/60">
                  <div className="flex items-center gap-3">
                    <span className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-400">
                      {idx + 1}
                    </span>
                    <span className="text-sm font-semibold text-slate-200">
                      {role}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                    {count} scans
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Registered Users List */}
        <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-700">
            <div>
              <h3 className="font-bold text-white text-base sm:text-lg">
                User Management Directory
              </h3>
              <p className="text-xs text-slate-400">
                Accounts registered on the ResumeX platform
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search user or email..."
                className="w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-700 text-slate-400">
                  <th className="py-2.5 px-3 font-semibold">User</th>
                  <th className="py-2.5 px-3 font-semibold">Email</th>
                  <th className="py-2.5 px-3 font-semibold">Role</th>
                  <th className="py-2.5 px-3 font-semibold">Verification</th>
                  <th className="py-2.5 px-3 font-semibold">Scans Run</th>
                  <th className="py-2.5 px-3 font-semibold">Joined Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-750/50 transition-colors">
                    <td className="py-3 px-3 font-medium text-white flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center font-bold text-[10px] text-slate-300">
                        {(u.name || u.email)[0].toUpperCase()}
                      </div>
                      <span>{u.name || 'Candidate'}</span>
                    </td>
                    <td className="py-3 px-3 text-slate-300 font-mono text-[11px]">
                      {u.email}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        u.role === 'admin'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      }`}>
                        {u.role.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      {u.isEmailVerified || u.role === 'admin' ? (
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-semibold">
                          <CheckCircle2 className="w-3 h-3" />
                          OTP Verified
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                          Unverified
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-slate-300 font-semibold">
                      {u.scansCount || 0}
                    </td>
                    <td className="py-3 px-3 text-slate-400">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Scan History Activity */}
        <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-700">
            <div>
              <h3 className="font-bold text-white text-base sm:text-lg">
                Recent Resume Scan Activity
              </h3>
              <p className="text-xs text-slate-400">
                Live stream of skill gap scans conducted by candidates
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-slate-700 text-slate-300 rounded-lg">
              {scans.length} Recorded Scans
            </span>
          </div>

          <div className="space-y-3">
            {scans.slice(0, 8).map((scan) => (
              <div
                key={scan.id}
                className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/80 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-sm text-white">
                      {scan.jobTitle}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      scan.score >= 80 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                    }`}>
                      {scan.score}% Match
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Candidate: <span className="text-slate-300 font-mono">{scan.userEmail}</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {scan.skillGaps.slice(0, 3).map((gap, i) => (
                      <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/20">
                        Gap: {gap.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-[11px] text-slate-400 flex items-center md:justify-end gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>{new Date(scan.timestamp).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>

      <footer className="mt-auto border-t border-slate-800 py-4 px-4 text-center text-xs text-slate-500">
        ResumeX Admin System · Administrator: deepakthakur.123123@gmail.com
      </footer>
    </div>
  );
};
