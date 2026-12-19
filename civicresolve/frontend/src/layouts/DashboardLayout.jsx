import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FilePlus2,
  SearchCheck,
  ListChecks,
  Building2,
  LogOut,
  ShieldCheck,
  Shield,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/LanguageSwitcher';
import NotificationBell from '../components/NotificationBell';
import ChatbotWidget from '../components/ChatbotWidget';

export default function DashboardLayout({ children, pageTitle }) {
  const { user, isAdmin, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [chatbotOpen, setChatbotOpen] = useState(false);

  const citizenLinks = [
    { to: '/dashboard', label: t('navDashboard'), icon: LayoutDashboard },
    { to: '/submit-grievance', label: t('navSubmitGrievance'), icon: FilePlus2 },
    { to: '/my-grievances', label: t('navMyGrievances'), icon: ListChecks },
    { to: '/track-grievance', label: t('navTrackGrievance'), icon: SearchCheck },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: t('navDashboard'), icon: LayoutDashboard },
    { to: '/admin/grievances', label: t('navAllGrievances'), icon: ListChecks },
    { to: '/admin/departments', label: t('navDepartments'), icon: Building2 },
  ];

  const navLinks = isAdmin ? adminLinks : citizenLinks;

  const handleLogout = () => {
    logout();
    navigate(isAdmin ? '/admin/login' : '/login');
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-200 bg-white">
        {/* Brand */}
        <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-accent-600 text-white shadow-soft">
            {isAdmin ? <Shield className="h-5 w-5" /> : <ShieldCheck className="h-5 w-5" />}
          </div>
          <div className="min-w-0">
            <p className="truncate text-base font-bold tracking-tight text-slate-900">
              {t('appName')}
            </p>
            <p className="truncate text-[11px] font-medium text-slate-400">
              {isAdmin ? t('adminPortal') : t('citizenPortal')}
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 px-4 py-6">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-gradient-to-r from-primary-600 to-accent-600 text-white shadow-soft'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}

          {!isAdmin && (
            <button
              type="button"
              onClick={() => setChatbotOpen(true)}
              className="mt-4 flex w-full items-center gap-3 rounded-xl border border-accent-100 bg-accent-50/70 px-3.5 py-2.5 text-sm font-semibold text-accent-700 transition hover:bg-accent-100"
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span className="truncate">{t('askAiAssistant')}</span>
            </button>
          )}
        </nav>

        {/* User Footer */}
        <div className="border-t border-slate-100 p-4">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-100 to-accent-100 text-xs font-bold text-primary-700">
              {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-800">{user?.fullName}</p>
              <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut className="h-3.5 w-3.5" />
            {t('logout')}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="ml-64 flex flex-1 flex-col">
        {/* Top Navbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-8 backdrop-blur-md">
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            {pageTitle || t('appName')}
          </h1>

          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <NotificationBell />
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-8">
          {typeof children === 'function' ? children({ openChatbot: () => setChatbotOpen(true) }) : children}
        </main>
      </div>

      {/* Floating AI Chatbot for Citizens */}
      {!isAdmin && <ChatbotWidget open={chatbotOpen} onToggle={setChatbotOpen} />}
    </div>
  );
}
