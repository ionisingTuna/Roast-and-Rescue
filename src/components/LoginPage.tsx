import React from 'react';
import { UserSession, StoredScan } from '../types/analysis.ts';
import {
  User,
  LogOut,
  ShieldCheck,
  History,
  Trash2,
  Award,
  Sparkles,
  ArrowLeft,
  Database,
} from 'lucide-react';
import { LocalProfileForm } from './LoginModal.tsx';

interface LoginPageProps {
  currentUser: UserSession | null;
  onLoginSuccess: (user: UserSession) => void;
  onLogout: () => void;
  storedScans: StoredScan[];
  onSelectScan: (username: string) => void;
  onDeleteScan: (id: string) => void;
  onClearHistory: () => void;
  onNavigateHome: () => void;
  onOpenDatabaseVault?: () => void;
  isDark?: boolean;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  currentUser,
  onLoginSuccess,
  onLogout,
  storedScans,
  onSelectScan,
  onDeleteScan,
  onClearHistory,
  onNavigateHome,
  onOpenDatabaseVault,
  isDark = true,
}) => {
  const avgScore =
    storedScans.length > 0
      ? Math.round(storedScans.reduce((acc, s) => acc + s.score, 0) / storedScans.length)
      : null;

  return (
    <div className="max-w-4xl mx-auto py-6 sm:py-10 animate-fadeIn">
      {currentUser ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={onNavigateHome}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border cursor-pointer ${
                isDark
                  ? 'bg-[#141C2F] hover:bg-[#1C263D] text-slate-300 hover:text-white border-[#263247]'
                  : 'bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border-slate-200 shadow-sm'
              }`}
            >
              <ArrowLeft className="w-4 h-4 text-slate-300" />
              <span>Back to Home</span>
            </button>
            <div className="flex items-center gap-2">
              {onOpenDatabaseVault && (
                <button
                  onClick={onOpenDatabaseVault}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border bg-cyan-500/10 text-cyan-300 border-cyan-500/30 hover:bg-cyan-500/20 cursor-pointer"
                >
                  <Database className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Database Vault</span>
                </button>
              )}
              <button
                onClick={onLogout}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors border cursor-pointer ${
                  isDark
                    ? 'bg-[#141C2F] hover:bg-rose-950/60 text-slate-300 hover:text-rose-300 border-[#263247]'
                    : 'bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-600 border-slate-200'
                }`}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Close local profile</span>
              </button>
            </div>
          </div>

          <div className={`border rounded-3xl p-6 sm:p-7 shadow-xl relative overflow-hidden transition-colors ${
            isDark ? 'bg-[#141C2F] border-[#263247]' : 'bg-white border-slate-200'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-[#263247] shadow-lg"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = `https://github.com/${currentUser.username}.png`;
                  }}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className={`text-xl sm:text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {currentUser.name}
                    </h2>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      isDark
                        ? 'bg-emerald-950/50 text-emerald-300 border-emerald-800/80'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    }`}>
                      {currentUser.provider ? `${currentUser.provider.toUpperCase()} MEMBER` : 'ACTIVE MEMBER'}
                    </span>
                  </div>
                  <div className={`text-xs sm:text-sm font-mono mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    @{currentUser.username} {currentUser.email && ` • ${currentUser.email}`}
                  </div>
                  <div className={`text-[11px] mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Local profile for this browser
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    onSelectScan(currentUser.username);
                    onNavigateHome();
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-black font-bold text-xs flex items-center gap-1.5 shadow-md border border-slate-200 transition-all cursor-pointer hover:scale-[1.02]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-black" />
                  <span>Audit My Profile Now</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className={`border p-4 rounded-2xl ${isDark ? 'bg-[#141C2F] border-[#263247]' : 'bg-white border-slate-200'}`}>
              <div className={`text-xs flex items-center gap-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                <History className="w-4 h-4 text-cyan-400" />
                <span>Audits in this browser</span>
              </div>
              <div className={`text-2xl font-black mt-1 font-mono ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {storedScans.length}
              </div>
            </div>
            <div className={`border p-4 rounded-2xl ${isDark ? 'bg-[#141C2F] border-[#263247]' : 'bg-white border-slate-200'}`}>
              <div className={`text-xs flex items-center gap-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                <Award className="w-4 h-4 text-emerald-400" />
                <span>Average Audit Score</span>
              </div>
              <div className={`text-2xl font-black mt-1 font-mono ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {avgScore !== null ? `${avgScore}/100` : '—'}
              </div>
            </div>
            <div className={`border p-4 rounded-2xl ${isDark ? 'bg-[#141C2F] border-[#263247]' : 'bg-white border-slate-200'}`}>
              <div className={`text-xs flex items-center gap-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Browser storage</span>
              </div>
              <div className="text-xs font-semibold text-emerald-400 mt-1.5">
                Firestore Database Connected
              </div>
            </div>
          </div>

          <div className={`border rounded-3xl p-5 sm:p-6 shadow-xl ${isDark ? 'bg-[#141C2F] border-[#263247]' : 'bg-white border-slate-200'}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`font-bold text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Saved Profile Scans ({storedScans.length})
              </h3>
              {storedScans.length > 0 && (
                <button
                  onClick={onClearHistory}
                  className={`text-xs flex items-center gap-1 px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    isDark ? 'text-slate-400 hover:text-rose-400 hover:bg-[#1C263D]' : 'text-slate-500 hover:text-rose-600 hover:bg-rose-50'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete All</span>
                </button>
              )}
            </div>

            {storedScans.length === 0 ? (
              <p className={`text-xs py-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                No audits saved yet. Enter any GitHub username to run an audit!
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {storedScans.map((scan) => (
                  <div
                    key={scan.id}
                    className={`border p-3.5 rounded-2xl flex items-center justify-between gap-2.5 transition-all ${
                      isDark ? 'bg-[#0B1020] border-[#232F46] hover:border-slate-700' : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div
                      onClick={() => {
                        onSelectScan(scan.username);
                        onNavigateHome();
                      }}
                      className="flex items-center gap-2.5 min-w-0 cursor-pointer flex-1"
                    >
                      <img
                        src={scan.avatarUrl || `https://github.com/${scan.username}.png`}
                        alt={scan.username}
                        className="w-8 h-8 rounded-full object-cover shrink-0 border border-[#263247]"
                      />
                      <div className="min-w-0">
                        <div className={`font-bold text-xs truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          @{scan.username}
                        </div>
                        <div className={`text-[10px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          Score: {scan.score}/100 • Grade {scan.grade}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => onDeleteScan(scan.id)}
                      className={`p-1.5 rounded transition-colors cursor-pointer ${
                        isDark ? 'text-slate-500 hover:text-rose-400 hover:bg-[#1C263D]' : 'text-slate-400 hover:text-rose-600 hover:bg-slate-200'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-md rounded-2xl border p-6">
          <h1 className="text-2xl font-bold">Set up a local profile</h1>
          <p className="mt-2 text-sm">This is a browser profile, not an account sign-in.</p>
          <LocalProfileForm onLoginSuccess={onLoginSuccess} />
        </div>
      )}
    </div>
  );
};
