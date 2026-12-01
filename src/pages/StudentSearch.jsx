import React, { useState, useEffect } from 'react';
import {
  Search,
  User,
  GraduationCap,
  Calendar,
  Phone,
  Building2,
  CircleDollarSign,
  AlertTriangle,
  UserX,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight
} from 'lucide-react';
import Card from '../components/common/Card';
import Table from '../components/common/Table';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import SearchInput from '../components/common/SearchInput';
import Modal from '../components/common/Modal';
import { admissionService } from '../services/admissionService';

export default function StudentSearch() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [allStudents, setAllStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tableSearch, setTableSearch] = useState('');

  // Cancellation Modal State
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [studentToCancel, setStudentToCancel] = useState(null);
  const [promotedFeeInput, setPromotedFeeInput] = useState(0);
  const [cancelling, setCancelling] = useState(false);
  const [cancelFeedback, setCancelFeedback] = useState(null);

  useEffect(() => {
    loadAllStudents();
  }, []);

  const loadAllStudents = async () => {
    try {
      setLoading(true);
      const data = await admissionService.getAdmittedStudents();
      setAllStudents(data);
    } catch (err) {
      console.error('Failed to load admitted roster', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      setLoading(true);
      const found = await admissionService.searchStudent(searchQuery);
      setSelectedStudent(found);
      if (!found) {
        setCancelFeedback({
          type: 'error',
          message: `Student with ID "${searchQuery}" was not found in admitted records.`
        });
      } else {
        setCancelFeedback(null);
      }
    } catch (err) {
      setCancelFeedback({
        type: 'error',
        message: err.message || 'Error occurred while searching.'
      });
    } finally {
      setLoading(false);
    }
  };

  const openCancelDialog = (student) => {
    setStudentToCancel(student);
    setPromotedFeeInput(0);
    setIsCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!studentToCancel) return;

    try {
      setCancelling(true);
      const res = await admissionService.cancelAdmission(
        studentToCancel.studentId,
        promotedFeeInput
      );

      let msg = `Admission cancelled for ${res.cancelled.name} (${res.cancelled.studentId}).`;
      if (res.promoted) {
        msg += ` Automatically promoted waiting candidate ${res.promoted.name} (App #${res.promoted.applicationNo}) to ${res.promoted.branch}!`;
      }

      setCancelFeedback({
        type: 'success',
        message: msg
      });

      setIsCancelModalOpen(false);
      setStudentToCancel(null);
      if (selectedStudent?.studentId === studentToCancel.studentId) {
        setSelectedStudent(null);
      }
      await loadAllStudents();
    } catch (err) {
      setCancelFeedback({
        type: 'error',
        message: err.message || 'Failed to cancel admission.'
      });
    } finally {
      setCancelling(false);
    }
  };

  const formatCurrency = (val) => '₹' + Number(val || 0).toLocaleString('en-IN');

  const filteredRoster = allStudents.filter(
    (s) =>
      s.studentId.toLowerCase().includes(tableSearch.toLowerCase()) ||
      s.name.toLowerCase().includes(tableSearch.toLowerCase()) ||
      s.branch.toLowerCase().includes(tableSearch.toLowerCase()) ||
      (s.phone && s.phone.includes(tableSearch))
  );

  const rosterColumns = [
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
      header: 'Candidate Name',
      key: 'name',
      render: (row) => (
        <span className="font-medium text-[#243B64]">
          {row.name}
        </span>
      )
    },
    {
      header: 'Branch',
      key: 'branch',
      render: (row) => (
        <span className="font-semibold text-xs px-2 py-0.5 rounded bg-[#F1F5F9] text-[#243B64]">
          {row.branch}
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
      header: 'Fee Balance',
      key: 'pendingAmount',
      align: 'right',
      render: (row) => (
        <Badge
          variant={row.pendingAmount <= 0 ? 'paid' : 'partial'}
          size="sm"
        >
          {row.pendingAmount <= 0 ? 'Paid' : `Pending ${formatCurrency(row.pendingAmount)}`}
        </Badge>
      )
    },
    {
      header: 'Actions',
      key: 'actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedStudent(row);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            Profile
          </Button>
          <Button
            variant="dangerOutline"
            size="sm"
            onClick={() => openCancelDialog(row)}
          >
            Cancel
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Search Header Card */}
      <Card
        title="Student Record Lookup"
        subtitle="Lookup admitted candidate by designated Student ID (e.g. CSE001, ECE004, AI002)"
      >
        <form onSubmit={handleSearch} className="flex items-center gap-3 max-w-xl">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter Student ID (e.g. CSE001)..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-[#E5EAF1] rounded-md text-[#243B64] placeholder-[#94A3B8] focus:outline-hidden focus:border-[#3978D6] focus:ring-1 focus:ring-[#3978D6]"
            />
          </div>
          <Button variant="primary" type="submit" loading={loading}>
            Search Student
          </Button>
        </form>

        {/* Feedback Alert */}
        {cancelFeedback && (
          <div
            className={`mt-4 p-3.5 rounded-lg flex items-start gap-2.5 text-xs font-medium ${
              cancelFeedback.type === 'success'
                ? 'bg-[#EAF7F0] text-[#1E7E53] border border-[#C6ECD7]'
                : 'bg-[#FDF2F2] text-[#B91C1C] border border-[#FECACA]'
            }`}
          >
            {cancelFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#269B68]" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-[#D9534F]" />
            )}
            <div>{cancelFeedback.message}</div>
          </div>
        )}
      </Card>

      {/* Selected Student Profile Detail Card */}
      {selectedStudent && (
        <Card
          title={`Student Profile — ${selectedStudent.studentId}`}
          subtitle="Official admission record extracted from AdmissionDetails.xlsx"
          headerClassName="bg-[#FAFBFD]"
          action={
            <Button
              variant="dangerOutline"
              size="sm"
              icon={UserX}
              onClick={() => openCancelDialog(selectedStudent)}
            >
              Cancel Admission
            </Button>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-3.5 bg-[#FAFBFD] rounded-lg border border-[#E5EAF1]">
              <span className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
                Full Name
              </span>
              <p className="text-base font-bold text-[#243B64] mt-1">
                {selectedStudent.name}
              </p>
              <p className="text-xs text-[#64748B] mt-0.5">
                App #{selectedStudent.applicationNo}
              </p>
            </div>

            <div className="p-3.5 bg-[#FAFBFD] rounded-lg border border-[#E5EAF1]">
              <span className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
                Department / Branch
              </span>
              <p className="text-base font-bold text-[#243B64] mt-1">
                {selectedStudent.branch}
              </p>
              <div className="mt-1">
                <Badge variant={selectedStudent.priority} size="sm">
                  {selectedStudent.priority} Quota
                </Badge>
              </div>
            </div>

            <div className="p-3.5 bg-[#FAFBFD] rounded-lg border border-[#E5EAF1]">
              <span className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
                Contact & Admission
              </span>
              <p className="text-sm font-semibold text-[#243B64] mt-1 font-mono">
                {selectedStudent.phone}
              </p>
              <p className="text-xs text-[#64748B] mt-0.5 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#3978D6]" />
                {selectedStudent.admissionDate}
              </p>
            </div>

            <div className="p-3.5 bg-[#EAF2FF] rounded-lg border border-[#D4E4FC]">
              <span className="text-[11px] font-semibold text-[#3978D6] uppercase tracking-wider">
                Tuition Fee Schedule
              </span>
              <div className="mt-1 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Fixed:</span>
                  <span className="font-semibold text-[#243B64]">{formatCurrency(selectedStudent.feesFixed)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#1E7E53]">Paid:</span>
                  <span className="font-semibold text-[#1E7E53]">{formatCurrency(selectedStudent.feesPaid)}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-[#D4E4FC]">
                  <span className="font-semibold text-[#B46B18]">Pending:</span>
                  <span className="font-bold text-[#B46B18]">{formatCurrency(selectedStudent.pendingAmount)}</span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Complete Admitted Roster Table */}
      <Card
        title={`All Admitted Student Records (${allStudents.length})`}
        subtitle="Complete database of confirmed admissions across all 4 departments"
        action={
          <SearchInput
            value={tableSearch}
            onChange={setTableSearch}
            placeholder="Search roster..."
            className="w-64"
          />
        }
      >
        <Table
          columns={rosterColumns}
          data={filteredRoster}
          loading={loading}
          emptyTitle="No admitted records found"
          emptyDescription="No records matching search query."
          pageSize={10}
          keyField="studentId"
        />
      </Card>

      {/* Confirmation Modal for Admission Cancellation with Automatic Promotion Preview */}
      <Modal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        title="Confirm Admission Cancellation"
        subtitle="Executes canceladmission logic with automatic promotion of waiting candidates"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsCancelModalOpen(false)}
            >
              Abort
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={cancelling}
              onClick={handleConfirmCancel}
            >
              Confirm Cancellation & Promote
            </Button>
          </>
        }
      >
        {studentToCancel && (
          <div className="space-y-4">
            <div className="p-3.5 bg-[#FDF2F2] rounded-lg border border-[#FECACA] flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#D9534F] shrink-0 mt-0.5" />
              <div className="text-xs text-[#B91C1C]">
                <p className="font-bold">
                  You are about to cancel admission for {studentToCancel.name} ({studentToCancel.studentId}).
                </p>
                <p className="mt-1">
                  This will remove the candidate from admitted students and decrement occupied seats for {studentToCancel.branch}.
                </p>
              </div>
            </div>

            <div className="p-3.5 bg-[#FAFBFD] rounded-lg border border-[#E5EAF1] text-xs space-y-2">
              <div className="font-semibold text-[#243B64] flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#3978D6]" />
                <span>Automatic Waiting List Promotion (Java AdmissionManager Rule)</span>
              </div>
              <p className="text-[#64748B]">
                If candidates are currently queued in the <strong>{studentToCancel.branch}</strong> waiting list, the top candidate will be <strong>automatically promoted</strong> into the vacant seat.
              </p>
              <div>
                <label className="block text-[11px] font-semibold text-[#243B64] mt-2 mb-1">
                  Initial Fee Paid for Promoted Candidate (₹):
                </label>
                <input
                  type="number"
                  min="0"
                  max={studentToCancel.feesFixed}
                  value={promotedFeeInput}
                  onChange={(e) => setPromotedFeeInput(e.target.value)}
                  className="w-full text-xs px-3 py-1.5 bg-white border border-[#E5EAF1] rounded focus:outline-hidden focus:border-[#3978D6]"
                  placeholder="Enter initial fee (defaults to 0)"
                />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
