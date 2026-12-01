import React, { useState, useEffect } from 'react';
import {
  Clock,
  Layers,
  ArrowUpRight,
  ShieldAlert,
  Info,
  CheckCircle2
} from 'lucide-react';
import Card from '../components/common/Card';
import Table from '../components/common/Table';
import Badge from '../components/common/Badge';
import { admissionService } from '../services/admissionService';

export default function WaitingList() {
  const [waitingList, setWaitingList] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWaitingList();
  }, [selectedBranch]);

  const loadWaitingList = async () => {
    try {
      setLoading(true);
      const data = await admissionService.getWaitingList(selectedBranch);
      setWaitingList(data);
    } catch (err) {
      console.error('Failed to load waiting list', err);
    } finally {
      setLoading(false);
    }
  };

  const branchCounts = {
    CSE: waitingList.filter((w) => w.branch === 'CSE').length,
    ECE: waitingList.filter((w) => w.branch === 'ECE').length,
    Civil: waitingList.filter((w) => w.branch === 'Civil').length,
    AI: waitingList.filter((w) => w.branch === 'AI').length
  };

  const columns = [
    {
      header: 'Queue Position',
      key: 'queuePosition',
      width: '130px',
      render: (_, idx) => {
        const isNext = idx === 0;
        return (
          <div className="flex items-center gap-1.5">
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                isNext
                  ? 'bg-[#EAF7F0] text-[#1E7E53] border border-[#C6ECD7]'
                  : 'bg-[#F1F5F9] text-[#64748B]'
              }`}
            >
              #{idx + 1}
            </span>
            {isNext && (
              <span className="text-[10px] font-semibold text-[#1E7E53] uppercase">
                Next in Line
              </span>
            )}
          </div>
        );
      }
    },
    {
      header: 'App #',
      key: 'applicationNo',
      width: '100px',
      render: (row) => (
        <span className="font-semibold text-[#3978D6]">
          #{row.applicationNo}
        </span>
      )
    },
    {
      header: 'Candidate Name',
      key: 'name',
      render: (row) => (
        <span className="font-medium text-[#243B64]">
          {row.name}
        </span>
      )
    },
    {
      header: 'Contact Phone',
      key: 'phone',
      render: (row) => (
        <span className="text-xs text-[#64748B] font-mono">
          {row.phone}
        </span>
      )
    },
    {
      header: 'Target Branch',
      key: 'branch',
      render: (row) => (
        <span className="font-semibold text-xs px-2 py-0.5 rounded bg-[#F1F5F9] text-[#243B64]">
          {row.branch}
        </span>
      )
    },
    {
      header: 'Priority Quota',
      key: 'priority',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Badge variant={row.priority} size="sm">
            {row.priority}
          </Badge>
          <span className="text-[10px] text-[#64748B]">
            {row.priority === 'MGMT' ? 'Level 1' : row.priority === 'FAC' ? 'Level 2' : 'Level 3'}
          </span>
        </div>
      )
    },
    {
      header: 'Promotion Status',
      key: 'status',
      align: 'right',
      render: (_, idx) => (
        <span className="text-xs text-[#64748B] italic">
          {idx === 0
            ? 'Promoted automatically on next branch cancellation'
            : `Queued behind ${idx} candidate${idx > 1 ? 's' : ''}`}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Priority Logic Banner */}
      <div className="bg-[#FAFBFD] border border-[#E5EAF1] rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#EAF2FF] text-[#3978D6] flex items-center justify-center shrink-0">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#243B64]">
              Java PriorityQueue Ordering Engine
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5 max-w-2xl">
              Candidates are strictly ordered by Quota Level: <strong>MGMT (Level 1)</strong> &gt; <strong>FAC (Level 2)</strong> &gt; <strong>NORMAL (Level 3)</strong>. Ties within the same quota tier are resolved by earlier submission order (Application Number).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Badge variant="mgmt" size="sm">MGMT (1)</Badge>
          <Badge variant="fac" size="sm">FAC (2)</Badge>
          <Badge variant="normal" size="sm">NORMAL (3)</Badge>
        </div>
      </div>

      {/* Branch Tabs & Filter */}
      <Card
        title="Active Waiting Queues"
        subtitle={`Total ${waitingList.length} candidate(s) currently awaiting branch seat vacancies`}
        action={
          <div className="flex items-center gap-1.5 bg-[#F5F7FA] p-1 rounded-lg border border-[#E5EAF1]">
            {['ALL', 'CSE', 'ECE', 'Civil', 'AI'].map((b) => (
              <button
                key={b}
                onClick={() => setSelectedBranch(b)}
                className={`text-xs px-3 py-1.5 rounded-md font-medium cursor-pointer transition-all ${
                  selectedBranch === b
                    ? 'bg-white text-[#3978D6] shadow-xs'
                    : 'text-[#64748B] hover:text-[#243B64]'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        }
      >
        <Table
          columns={columns}
          data={waitingList}
          loading={loading}
          emptyTitle="Waiting list is empty"
          emptyDescription={
            selectedBranch === 'ALL'
              ? 'No applicants are currently waiting for seats across any branch.'
              : `There are currently no waiting candidates for ${selectedBranch}.`
          }
          pageSize={10}
          keyField="applicationNo"
        />
      </Card>
    </div>
  );
}
