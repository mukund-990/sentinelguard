import { AIChatbot } from './AIChatbot.tsx';
import React, { useEffect, useState } from 'react';
import {
  Bell,
  Check,
  LogIn,
  LogOut,
  Moon,
  RotateCcw,
  Settings,
  Shield,
  Sun,
  User,
  X,
} from 'lucide-react';

interface UserProfile {
  name: string;
  email: string;
  role: string;
  timezone: string;
  emailAlerts: boolean;
  compactMode: boolean;
  avatarColor: string;
}

interface UserShellProps {
  appName: string;
  accent: string;
  defaultDark: boolean;
  children: React.ReactNode;
}

const DEFAULT_PROFILE: UserProfile = {
  name: 'Mukund Kumar Jha',
  email: 'mukund@acme.dev',
  role: 'Engineering Lead',
  timezone: 'Asia/Kolkata (IST)',
  emailAlerts: true,
  compactMode: false,
  avatarColor: '#4f46e5',
};

const AVATAR_COLORS = ['#4f46e5', '#0891b2', '#059669', '#c2410c', '#e11d48', '#7c3aed'];

export const UserShell: React.FC<UserShellProps> = ({
  appName,
  accent,
  defaultDark,
  children,
}) => {
  const storageKey = 'shell_' + appName.toLowerCase().replace(/[^a-z0-9]/g, '_');

  const [signedIn, setSignedIn] = useState<boolean>(() => {
    try {
      const s = localStorage.getItem(storageKey + '_auth');
      return s === null ? true : s === 'true';
    } catch {
      return true;
    }
  });

  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(storageKey + '_profile');
      return saved ? JSON.parse(saved) : { ...DEFAULT_PROFILE, avatarColor: accent };
    } catch {
      return { ...DEFAULT_PROFILE, avatarColor: accent };
    }
  });

  const [altMode, setAltMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(storageKey + '_altmode') === 'true';
    } catch {
      return false;
    }
  });

  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [unread, setUnread] = useState(2);

  const [loginEmail, setLoginEmail] = useState(profile.email);
  const [loginPass, setLoginPass] = useState('demo-password');
  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  const [signupName, setSignupName] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey + '_auth', String(signedIn));
    } catch {
      // ignore
    }
  }, [signedIn, storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey + '_profile', JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile, storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey + '_altmode', String(altMode));
    } catch {
      // ignore
    }
  }, [altMode, storageKey]);

  const isVisualDark = defaultDark ? !altMode : altMode;
  const initials =
    profile.name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'MJ';

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim()) return;
    setProfile((p) => ({
      ...p,
      email: loginEmail.trim(),
      name: authTab === 'signup' && signupName.trim() ? signupName.trim() : p.name,
    }));
    setSignedIn(true);
  };

  if (!signedIn) {
    return (
      <div className="min-h-screen bg-[#09090b] text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl bg-[#11131a] border border-white/10 p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div
              className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center text-white shadow-lg"
              style={{ backgroundColor: accent }}
            >
              <Shield className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">{appName}</h1>
            <p className="text-xs text-slate-400">
              Sign in to access your organization workspace
            </p>
          </div>

          <div className="grid grid-cols-2 rounded-xl bg-white/[0.05] p-1 text-xs font-semibold">
            <button
              onClick={() => setAuthTab('signin')}
              className={`py-2 rounded-lg transition-all ${
                authTab === 'signin' ? 'bg-white/15 text-white' : 'text-slate-400'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setAuthTab('signup')}
              className={`py-2 rounded-lg transition-all ${
                authTab === 'signup' ? 'bg-white/15 text-white' : 'text-slate-400'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3.5">
            {authTab === 'signup' && (
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  Full Name
                </label>
                <input
                  required
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="w-full rounded-xl bg-black/40 border border-white/10 px-3.5 py-2.5 text-sm outline-none focus:border-white/40"
                />
              </div>
            )}
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">
                Work Email
              </label>
              <input
                required
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full rounded-xl bg-black/40 border border-white/10 px-3.5 py-2.5 text-sm outline-none focus:border-white/40"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">
                Password
              </label>
              <input
                required
                type="password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                className="w-full rounded-xl bg-black/40 border border-white/10 px-3.5 py-2.5 text-sm outline-none focus:border-white/40"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg hover:opacity-95 transition-opacity"
              style={{ backgroundColor: accent }}
            >
              <LogIn className="w-4 h-4" />
              {authTab === 'signin' ? 'Continue to Workspace' : 'Create Org Account'}
            </button>
          </form>

          <button
            onClick={() => setSignedIn(true)}
            className="w-full py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200"
          >
            Quick Demo SSO (Google Workspace)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <div
        style={{
          filter: altMode ? 'invert(0.92) hue-rotate(180deg)' : 'none',
          fontSize: profile.compactMode ? '92%' : '100%',
        }}
        className="transition-all duration-300"
      >
        {children}
      </div>

      <AIChatbot appName={appName} accent={accent} />

      {/* Floating Org Controls Dock */}
      <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2">
        <div className="relative">
          <button
            onClick={() => {
              setNotifOpen((v) => !v);
              setMenuOpen(false);
              setUnread(0);
            }}
            className="w-10 h-10 rounded-full bg-slate-900 text-white border border-white/15 shadow-xl flex items-center justify-center hover:scale-105 transition-transform"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-500 text-[9px] font-bold flex items-center justify-center">
                {unread}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="absolute bottom-12 right-0 w-72 rounded-2xl bg-slate-900 text-slate-100 border border-white/15 shadow-2xl p-3 space-y-2 text-xs">
              <div className="flex justify-between items-center font-bold pb-1 border-b border-white/10">
                <span>Activity Alerts</span>
                <button onClick={() => setNotifOpen(false)}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="p-2 rounded-lg bg-white/[0.05]">
                Workspace synced to local session ({profile.timezone}).
              </div>
              <div className="p-2 rounded-lg bg-white/[0.05]">
                Signed in as <strong>{profile.name}</strong> ({profile.role}).
              </div>
            </div>
          )}
        </div>

        <button
          onClick={() => setAltMode((m) => !m)}
          className="w-10 h-10 rounded-full bg-slate-900 text-amber-300 border border-white/15 shadow-xl flex items-center justify-center hover:scale-105 transition-transform"
          title="Toggle Light / Dark Mode"
        >
          {isVisualDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4 text-indigo-300" />}
        </button>

        <div className="relative">
          <button
            onClick={() => {
              setMenuOpen((v) => !v);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full bg-slate-900 text-white border border-white/15 shadow-xl hover:scale-[1.02] transition-transform"
          >
            <span
              className="w-7 h-7 rounded-full text-[11px] font-bold flex items-center justify-center text-white"
              style={{ backgroundColor: profile.avatarColor }}
            >
              {initials}
            </span>
            <span className="text-xs font-semibold hidden sm:inline max-w-[110px] truncate">
              {profile.name}
            </span>
          </button>

          {menuOpen && (
            <div className="absolute bottom-12 right-0 w-60 rounded-2xl bg-slate-900 text-slate-100 border border-white/15 shadow-2xl p-2 space-y-1 text-xs">
              <div className="px-3 py-2 border-b border-white/10">
                <div className="font-bold truncate">{profile.name}</div>
                <div className="text-[10px] text-slate-400 truncate">{profile.email}</div>
                <div className="text-[10px] font-mono mt-0.5" style={{ color: accent }}>
                  {profile.role}
                </div>
              </div>
              <button
                onClick={() => {
                  setSettingsOpen(true);
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 text-left"
              >
                <Settings className="w-3.5 h-3.5" /> Profile &amp; Preferences
              </button>
              <button
                onClick={() => {
                  setAltMode((m) => !m);
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 text-left"
              >
                {isVisualDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                Switch to {isVisualDark ? 'Light' : 'Dark'} Mode
              </button>
              <button
                onClick={() => {
                  localStorage.clear();
                  window.location.reload();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 text-left text-amber-300"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
              </button>
              <button
                onClick={() => {
                  setSignedIn(false);
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-rose-500/20 text-left text-rose-400"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out (Test Login)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Profile Settings Modal */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSettingsOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#11131a] text-slate-100 border border-white/15 shadow-2xl p-6 space-y-4"
          >
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 font-bold text-sm">
                <User className="w-4 h-4" style={{ color: accent }} />
                Profile &amp; Account Settings
              </div>
              <button
                onClick={() => setSettingsOpen(false)}
                className="p-1 hover:bg-white/10 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Display Name</label>
                <input
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Email</label>
                <input
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Role / Title</label>
                  <input
                    value={profile.role}
                    onChange={(e) => setProfile({ ...profile, role: e.target.value })}
                    className="w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Timezone</label>
                  <select
                    value={profile.timezone}
                    onChange={(e) => setProfile({ ...profile, timezone: e.target.value })}
                    className="w-full rounded-lg bg-black/40 border border-white/10 px-2.5 py-2 outline-none"
                  >
                    <option>Asia/Kolkata (IST)</option>
                    <option>UTC</option>
                    <option>America/New_York (EST)</option>
                    <option>Europe/London (GMT)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-slate-400 block mb-1.5">Avatar Accent Color</label>
                <div className="flex gap-2">
                  {AVATAR_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setProfile({ ...profile, avatarColor: c })}
                      className={`w-7 h-7 rounded-full border-2 ${
                        profile.avatarColor === c ? 'border-white scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
              <label className="flex items-center justify-between p-2.5 rounded-lg bg-white/[0.04] border border-white/10 cursor-pointer">
                <span>Email &amp; Audit Notifications</span>
                <input
                  type="checkbox"
                  checked={profile.emailAlerts}
                  onChange={(e) => setProfile({ ...profile, emailAlerts: e.target.checked })}
                  className="accent-indigo-500"
                />
              </label>
              <label className="flex items-center justify-between p-2.5 rounded-lg bg-white/[0.04] border border-white/10 cursor-pointer">
                <span>Compact Density Mode</span>
                <input
                  type="checkbox"
                  checked={profile.compactMode}
                  onChange={(e) => setProfile({ ...profile, compactMode: e.target.checked })}
                  className="accent-indigo-500"
                />
              </label>
            </div>

            <button
              onClick={() => {
                setSavedNotice(true);
                setTimeout(() => {
                  setSavedNotice(false);
                  setSettingsOpen(false);
                }, 700);
              }}
              className="w-full py-2.5 rounded-xl text-white font-semibold text-xs flex items-center justify-center gap-1.5"
              style={{ backgroundColor: accent }}
            >
              {savedNotice ? (
                <>
                  <Check className="w-4 h-4" /> Saved!
                </>
              ) : (
                'Save Profile Changes'
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
