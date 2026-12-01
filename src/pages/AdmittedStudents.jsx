import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Search,
  Filter,
  Eye,
  Calendar,
  Phone,
  Building2,
  CircleDollarSign,
  Receipt,
  UserCheck
} from 'lucide-react';
import Card from '../components/common/Card';
import Table from '../components/common/Table';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import SearchInput from '../components/common/SearchInput';
import Modal from '../components/common/Modal';
import { admissionService } from '../services/admissionService';

export default function AdmittedStudents() {
  const [admittedStudents, setAdmittedStudents] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // Detail Modal State
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  useEffect(() => {
    loadAdmitted();
  }, [selectedBranch]);

  const loadAdmitted = async () => {
    try {
      setLoading(true);
      const data = await admissionService.getAdmittedStudents(selectedBranch);
      setAdmittedStudents(data);
    } catch (err) {
      console.error('Failed to load admitted students', err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val) => '₹' + Number(val || 0).toLocaleString('en-IN');

  const filteredStudents = admittedStudents.filter((s) => {
    const term = searchTerm.toLowerCase();
    return (
      s.studentId.toLowerCase().includes(term) ||
      s.name.toLowerCase().includes(term) ||
      String(s.applicationNo).includes(term) ||
      (s.phone && s.phone.includes(term))
    );
  });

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
      header: 'Student Name',
      key: 'name',
      render: (row) => (
        <span className="font-medium text-[#243B64]">
          {row.name}
        </span>
      )
    },
    {
      header: 'App #',
      key: 'applicationNo',
      width: '90px',
      render: (row) => (
        <span className="text-xs text-[#64748B]">
          #{row.applicationNo}
        </span>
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
      header: 'Branch',
      key: 'branch',
      render: (row) => (
        <span className="font-semibold text-xs px-2.5 py-0.5 rounded bg-[#F1F5F9] text-[#243B64]">
          {row.branch}
        </span>
      )
    },
    {
      header: 'Fixed Fees',
      key: 'feesFixed',
      align: 'right',
      render: (row) => (
        <span className="text-xs font-mono text-[#243B64]">
          {formatCurrency(row.feesFixed)}
        </span>
      )
    },
    {
      header: 'Paid Fees',
      key: 'feesPaid',
      align: 'right',
      render: (row) => (
        <span className="text-xs font-mono font-semibold text-[#1E7E53]">
          {formatCurrency(row.feesPaid)}
        </span>
      )
    },
    {
      header: 'Pending Fees',
      key: 'pendingAmount',
      align: 'right',
      render: (row) => (
        <span className="text-xs font-mono font-semibold text-[#B46B18]">
          {formatCurrency(row.pendingAmount)}
        </span>
      )
    },
    {
      header: 'Payment Status',
      key: 'status',
      align: 'center',
      render: (row) => {
        if (row.pendingAmount <= 0) {
          return <Badge variant="paid" size="sm">Fully Paid</Badge>;
        }
        if (row.feesPaid > 0) {
          return <Badge variant="partial" size="sm">Partially Paid</Badge>;
        }
        return <Badge variant="unpaid" size="sm">Unpaid</Badge>;
      }
    },
    {
      header: 'Actions',
      key: 'actions',
      align: 'right',
      render: (row) => (
        <Button
          variant="outline"
          size="sm"
          icon={Eye}
          onClick={() => {
            setSelectedStudent(row);
            setIsDetailModalOpen(true);
          }}
        >
          View
        </Button>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header & Department Filters */}
      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#243B64]">
              Dedicated Admitted Students Directory
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Confirmed candidate records filtered by department from AdmissionDetails.xlsx
            </p>
          </div>

          {/* Department Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 bg-[#F5F7FA] p-1 rounded-lg border border-[#E5EAF1]">
            {[
              { code: 'ALL', label: 'All Branches' },
              { code: 'CSE', label: 'CSE' },
              { code: 'ECE', label: 'ECE' },
              { code: 'Civil', label: 'Civil' },
              { code: 'AI', label: 'AI' }
            ].map((tab) => (
              <button
                key={tab.code}
                onClick={() => setSelectedBranch(tab.code)}
                className={`text-xs px-3.5 py-1.5 rounded-md font-semibold cursor-pointer transition-all ${
                  selectedBranch === tab.code
                    ? 'bg-white text-[#3978D6] shadow-xs'
                    : 'text-[#64748B] hover:text-[#243B64]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search Bar */}
        <div className="mt-4 pt-4 border-t border-[#E5EAF1] max-w-md">
          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Search by student ID, name, application #..."
          />
        </div>
      </Card>

      {/* Admitted Students Table */}
      <Table
        columns={columns}
        data={filteredStudents}
        loading={loading}
        emptyTitle={`No admitted students found in ${selectedBranch === 'ALL' ? 'college' : selectedBranch}`}
        emptyDescription="No records matching current search or department filter."
        pageSize={10}
        keyField="studentId"
      />

      {/* Student Detail Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={selectedStudent ? `Student Record: ${selectedStudent.studentId}` : 'Student Record'}
        subtitle="Full admission information extracted from Java backend"
        maxWidth="max-w-xl"
        footer={
          <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>
            Close
          </Button>
        }
      >
        {selectedStudent && (
          <div className="space-y-4 text-xs">
            {/* Candidate Identity */}
            <div className="p-3.5 bg-[#FAFBFD] rounded-lg border border-[#E5EAF1] grid grid-cols-2 gap-3">
              <div>
                <span className="text-[#64748B]">Full Name:</span>
                <p className="text-sm font-bold text-[#243B64] mt-0.5">{selectedStudent.name}</p>
              </div>
              <div>
                <span className="text-[#64748B]">Application Number:</span>
                <p className="text-sm font-bold text-[#3978D6] mt-0.5">#{selectedStudent.applicationNo}</p>
              </div>
              <div>
                <span className="text-[#64748B]">Department:</span>
                <p className="font-semibold text-[#243B64] mt-0.5">{selectedStudent.branch}</p>
              </div>
              <div>
                <span className="text-[#64748B]">Quota Category:</span>
                <div className="mt-0.5">
                  <Badge variant={selectedStudent.priority} size="sm">{selectedStudent.priority}</Badge>
                </div>
              </div>
              <div>
                <span className="text-[#64748B]">Contact Phone:</span>
                <p className="font-mono text-[#243B64] mt-0.5">{selectedStudent.phone || 'N/A'}</p>
              </div>
              <div>
                <span className="text-[#64748B]">Admission Date:</span>
                <p className="font-medium text-[#243B64] mt-0.5">{selectedStudent.admissionDate}</p>
              </div>
            </div>

            {/* Fee Schedule */}
            <div className="p-3.5 bg-[#EAF2FF] rounded-lg border border-[#D4E4FC]">
              <span className="text-xs font-bold text-[#3978D6] uppercase tracking-wider">
                Tuition Fee Schedule
              </span>
              <div className="grid grid-cols-3 gap-2 mt-2 pt-2 border-t border-[#D4E4FC]/60 text-center">
                <div>
                  <span className="text-[#64748B] block text-[11px]">Total Fixed</span>
                  <span className="text-sm font-bold text-[#243B64]">{formatCurrency(selectedStudent.feesFixed)}</span>
                </div>
                <div>
                  <span className="text-[#1E7E53] block text-[11px]">Paid to Date</span>
                  <span className="text-sm font-bold text-[#1E7E53]">{formatCurrency(selectedStudent.feesPaid)}</span>
                </div>
                <div>
                  <span className="text-[#B46B18] block text-[11px]">Pending Due</span>
                  <span className="text-sm font-bold text-[#B46B18]">{formatCurrency(selectedStudent.pendingAmount)}</span>
                </div>
              </div>
            </div>

            {/* Transaction History if any */}
            {selectedStudent.paymentHistory && selectedStudent.paymentHistory.length > 0 && (
              <div>
                <span className="font-semibold text-[#243B64] uppercase tracking-wider text-[11px] block mb-2">
                  Instalment Transaction History ({selectedStudent.paymentHistory.length})
                </span>
                <div className="border border-[#E5EAF1] rounded-lg overflow-hidden">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead className="bg-[#FAFBFD] border-b border-[#E5EAF1] text-[#64748B]">
                      <tr>
                        <th className="px-3 py-2">Receipt #</th>
                        <th className="px-3 py-2">Date</th>
                        <th className="px-3 py-2">Mode</th>
                        <th className="px-3 py-2 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5EAF1]">
                      {selectedStudent.paymentHistory.map((txn) => (
                        <tr key={txn.transactionId}>
                          <td className="px-3 py-2 font-mono font-medium text-[#3978D6]">{txn.transactionId}</td>
                          <td className="px-3 py-2 text-[#64748B]">{txn.paymentDate}</td>
                          <td className="px-3 py-2">{txn.paymentMode}</td>
                          <td className="px-3 py-2 text-right font-mono font-semibold text-[#1E7E53]">
                            {formatCurrency(txn.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
