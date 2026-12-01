import React from 'react';
import { useLocation } from 'react-router-dom';
import { Calendar, User, FileSpreadsheet } from 'lucide-react';
import Button from '../common/Button';

const ROUTE_TITLES = {
  '/': { title: 'Admission Dashboard', subtitle: 'Real-time overview of seat occupancy, applications, and fee collection' },
  '/applications': { title: 'Applications Backlog', subtitle: 'Incoming applicant records pending evaluation and allocation' },
  '/process': { title: 'Admission Processing', subtitle: 'Allocate seats or assign to priority waiting lists based on capacity' },
  '/branches': { title: 'Branch Seat Management', subtitle: 'Seat allocation, quota capacities, and branch tuition fees' },
  '/admitted': { title: 'Admitted Students Directory', subtitle: 'Department-wise roster of confirmed admissions from AdmissionDetails.xlsx' },
  '/waiting-list': { title: 'Priority Waiting Lists', subtitle: 'Branch-wise PriorityQueue ordered by quota level and application sequence' },
  '/fees': { title: 'Fee Management', subtitle: 'Fixed fee schedule, collections, and outstanding pending balances' },
  '/students': { title: 'Student Records & Search', subtitle: 'Lookup admitted students by ID, view full profile, or process cancellations' }
};

export default function Header({ onOpenExcelSync }) {
  const location = useLocation();
  const current = ROUTE_TITLES[location.pathname] || {
    title: 'Admission Administration',
    subtitle: 'Engineering College Admission Management'
  };

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <header className="h-16 bg-white border-b border-[#E5EAF1] px-8 flex items-center justify-between shrink-0 sticky top-0 z-30">
      <div>
        <h1 className="text-lg font-semibold text-[#243B64] tracking-tight">
          {current.title}
        </h1>
        <p className="text-xs text-[#64748B] hidden sm:block">
          {current.subtitle}
        </p>
      </div>

      <div className="flex items-center gap-3">
        {/* Date display */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#F5F7FA] border border-[#E5EAF1] text-xs font-medium text-[#64748B]">
          <Calendar className="w-3.5 h-3.5 text-[#3978D6]" />
          <span>{currentDate}</span>
        </div>

        {/* Excel Sync trigger */}
        <Button
          variant="secondary"
          size="sm"
          icon={FileSpreadsheet}
          onClick={onOpenExcelSync}
        >
          Excel Sync
        </Button>

        {/* Administrator profile badge */}
        <div className="flex items-center gap-2 pl-2 border-l border-[#E5EAF1]">
          <div className="w-8 h-8 rounded-full bg-[#EAF2FF] border border-[#D4E4FC] flex items-center justify-center text-[#3978D6]">
            <User className="w-4 h-4" />
          </div>
          <div className="hidden lg:block text-left">
            <div className="text-xs font-semibold text-[#243B64] leading-tight">
              Admission Office
            </div>
            <div className="text-[10px] text-[#64748B]">
              Super Administrator
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
