import React, { useState, useEffect } from 'react';
import {
  Building2,
  Users,
  GraduationCap,
  Clock,
  CircleDollarSign,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import Card from '../components/common/Card';
import Table from '../components/common/Table';
import Badge from '../components/common/Badge';
import { admissionService } from '../services/admissionService';

export default function BranchManagement() {
  const [branches, setBranches] = useState([]);
  const [admittedStudents, setAdmittedStudents] = useState([]);
  const [selectedBranchCode, setSelectedBranchCode] = useState('CSE');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [branchList, students] = await Promise.all([
        admissionService.getBranches(),
        admissionService.getAdmittedStudents()
      ]);
      setBranches(branchList);
      setAdmittedStudents(students);
    } catch (err) {
      console.error('Failed to load branch data', err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val) => '₹' + Number(val || 0).toLocaleString('en-IN');

  const activeBranch = branches.find((b) => b.code === selectedBranchCode) || branches[0];
  const branchStudents = admittedStudents.filter((s) => s.branch === selectedBranchCode);

  const columns = [
    {
      header: 'Student ID',
      key: 'studentId',
      width: '120px',
      render: (row) => (
        <span className="font-semibold text-[#3978D6]">
          {row.studentId}
        </span>
      )
    },
    {
      header: 'App #',
      key: 'applicationNo',
      width: '90px',
      render: (row) => (
        <span className="text-[#64748B] text-xs">
          #{row.applicationNo}
        </span>
      )
    },
    {
      header: 'Student Name',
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
      header: 'Priority',
      key: 'priority',
      render: (row) => (
        <Badge variant={row.priority} size="sm">
          {row.priority}
        </Badge>
      )
    },
    {
      header: 'Admission Date',
      key: 'admissionDate',
      render: (row) => (
        <span className="text-xs text-[#64748B]">
          {row.admissionDate}
        </span>
      )
    },
    {
      header: 'Fees Paid',
      key: 'feesPaid',
      render: (row) => (
        <span className="text-xs font-medium text-[#1E7E53]">
          {formatCurrency(row.feesPaid)}
        </span>
      )
    },
    {
      header: 'Pending Balance',
      key: 'pendingAmount',
      align: 'right',
      render: (row) => (
        <Badge
          variant={row.pendingAmount <= 0 ? 'paid' : 'partial'}
          size="sm"
        >
          {row.pendingAmount <= 0 ? 'Fully Paid' : formatCurrency(row.pendingAmount)}
        </Badge>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* 4 Branch Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {branches.map((b) => {
          const isSelected = b.code === selectedBranchCode;
          const isFull = b.occupied >= b.capacity;

          return (
            <div
              key={b.code}
              onClick={() => setSelectedBranchCode(b.code)}
              className={`p-5 rounded-lg border cursor-pointer transition-all ${
                isSelected
                  ? 'bg-white border-[#3978D6] ring-2 ring-[#3978D6]/15 shadow-sm'
                  : 'bg-white border-[#E5EAF1] hover:border-[#CBD5E1] shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-lg font-bold text-[#243B64]">
                    {b.code}
                  </span>
                  <p className="text-xs text-[#64748B] line-clamp-1">
                    {b.name}
                  </p>
                </div>
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                    isSelected ? 'bg-[#EAF2FF] text-[#3978D6]' : 'bg-[#F5F7FA] text-[#64748B]'
                  }`}
                >
                  <Building2 className="w-5 h-5" />
                </div>
              </div>

              {/* Occupancy stats */}
              <div className="mt-4 flex items-baseline justify-between text-xs">
                <span className="text-[#64748B]">Occupancy</span>
                <span className="font-bold text-[#243B64]">
                  {b.occupied} / {b.capacity} seats
                </span>
              </div>

              <div className="w-full bg-[#F1F5F9] rounded-full h-1.5 mt-1.5 overflow-hidden">
                <div
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    isFull ? 'bg-[#D9534F]' : 'bg-[#3978D6]'
                  }`}
                  style={{ width: `${b.utilization}%` }}
                />
              </div>

              <div className="mt-3.5 pt-3 border-t border-[#E5EAF1] flex items-center justify-between text-[11px] text-[#64748B]">
                <span>Tuition: {formatCurrency(b.fixedFee)}</span>
                <Badge variant={isFull ? 'danger' : 'admitted'} size="sm">
                  {isFull ? 'Capacity Full' : `${b.available} Available`}
                </Badge>
              </div>

              {b.waitingCount > 0 && (
                <div className="mt-2 text-[10px] text-[#B46B18] font-medium flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{b.waitingCount} in waiting queue</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Selected Branch Detail & Admitted Student Roster */}
      {activeBranch && (
        <Card
          title={`${activeBranch.name} (${activeBranch.code})`}
          subtitle={`Detailed seat utilization: ${activeBranch.occupied} admitted, ${activeBranch.available} available seats`}
          action={
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#64748B]">Annual Fixed Fee:</span>
              <span className="text-xs font-bold text-[#243B64] px-2.5 py-1 bg-[#F5F7FA] rounded border border-[#E5EAF1]">
                {formatCurrency(activeBranch.fixedFee)}
              </span>
            </div>
          }
        >
          {/* Branch summary row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5 p-3.5 bg-[#FAFBFD] rounded-lg border border-[#E5EAF1] text-xs">
            <div>
              <span className="text-[#64748B]">Configured Capacity:</span>
              <span className="font-semibold text-[#243B64] ml-2">30 Seats</span>
            </div>
            <div>
              <span className="text-[#64748B]">Confirmed Admissions:</span>
              <span className="font-semibold text-[#1E7E53] ml-2">{activeBranch.occupied} Students</span>
            </div>
            <div>
              <span className="text-[#64748B]">Waiting Candidates:</span>
              <span className="font-semibold text-[#B46B18] ml-2">{activeBranch.waitingCount} in Queue</span>
            </div>
          </div>

          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-3">
            Admitted Students Roster — {activeBranch.code} ({branchStudents.length})
          </h4>

          <Table
            columns={columns}
            data={branchStudents}
            loading={loading}
            emptyTitle={`No admitted students in ${activeBranch.code}`}
            emptyDescription="Seats are completely vacant or candidates have not yet been processed."
            pageSize={10}
            keyField="studentId"
          />
        </Card>
      )}
    </div>
  );
}
