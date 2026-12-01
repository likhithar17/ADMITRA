import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  UserCheck,
  Building2,
  Clock,
  CircleDollarSign,
  Search,
  GraduationCap,
  FileSpreadsheet
} from 'lucide-react';

const NAV_ITEMS = [
  {
    to: '/',
    label: 'Dashboard',
    icon: LayoutDashboard,
    badge: null
  },
  {
    to: '/applications',
    label: 'Applications',
    icon: FileText,
    badge: 'Queue'
  },
  {
    to: '/process',
    label: 'Process Admissions',
    icon: UserCheck,
    badge: 'Action'
  },
  {
    to: '/branches',
    label: 'Branch Management',
    icon: Building2,
    badge: '4'
  },
  {
    to: '/admitted',
    label: 'Admitted Students',
    icon: UserCheck,
    badge: null
  },
  {
    to: '/waiting-list',
    label: 'Waiting List',
    icon: Clock,
    badge: 'Queue'
  },
  {
    to: '/fees',
    label: 'Fee Management',
    icon: CircleDollarSign,
    badge: null
  },
  {
    to: '/students',
    label: 'Student Records',
    icon: Search,
    badge: null
  }
];

export default function Sidebar({ onOpenExcelSync }) {
  const location = useLocation();

  return (
    <aside className="w-64 h-screen bg-white border-r border-[#E5EAF1] flex flex-col shrink-0 select-none sticky top-0">
      {/* Brand Header */}
      <div className="h-16 px-6 border-b border-[#E5EAF1] flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-[#3978D6] flex items-center justify-center text-white shadow-xs">
          <GraduationCap className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-lg tracking-tight text-[#243B64]">
              ADMITRA
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-sm bg-[#EAF2FF] text-[#3978D6]">
              Admin
            </span>
          </div>
          <p className="text-[10px] text-[#64748B] tracking-tight">
            Admissions, organized intelligently.
          </p>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
          Admission Management
        </div>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.to;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all duration-150 group ${
                isActive
                  ? 'bg-[#EAF2FF] text-[#3978D6] font-semibold shadow-2xs'
                  : 'text-[#64748B] hover:bg-[#F8FAFD] hover:text-[#243B64]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-[#3978D6]' : 'text-[#94A3B8] group-hover:text-[#64748B]'
                  }`}
                />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    isActive
                      ? 'bg-white text-[#3978D6] shadow-2xs'
                      : 'bg-[#F1F5F9] text-[#64748B]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* Excel Storage & Quick Sync Widget */}
      <div className="p-3 border-t border-[#E5EAF1] bg-[#FAFBFD]">
        <button
          onClick={onOpenExcelSync}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white border border-[#E5EAF1] hover:border-[#3978D6]/40 hover:bg-[#F8FAFD] transition-all text-left cursor-pointer group shadow-2xs"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded bg-[#EAF7F0] text-[#1E7E53] flex items-center justify-center">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-[#243B64]">
                Excel Data Files
              </div>
              <div className="text-[10px] text-[#64748B]">
                POI Sync Available
              </div>
            </div>
          </div>
          <span className="text-[10px] font-semibold text-[#3978D6] group-hover:underline">
            Sync
          </span>
        </button>

        <div className="mt-2.5 px-2 flex items-center justify-between text-[10px] text-[#94A3B8]">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#269B68]"></span>
            System Engine Active
          </span>
          <span>v1.0.0</span>
        </div>
      </div>
    </aside>
  );
}
