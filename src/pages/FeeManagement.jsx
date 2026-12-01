import React, { useState, useEffect } from 'react';
import {
  CircleDollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Filter,
  Search,
  PlusCircle,
  Receipt,
  Calendar,
  CreditCard,
  History,
  FileText
} from 'lucide-react';
import Card from '../components/common/Card';
import Table from '../components/common/Table';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import SearchInput from '../components/common/SearchInput';
import Modal from '../components/common/Modal';
import { admissionService } from '../services/admissionService';

export default function FeeManagement() {
  const [feeRecords, setFeeRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  // Payment Form Modal State
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [payStudent, setPayStudent] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState('NEFT');
  const [refNumber, setRefNumber] = useState('');
  const [payDate, setPayDate] = useState(new Date().toISOString().split('T')[0]);
  const [payNotes, setPayNotes] = useState('');
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [paymentFeedback, setPaymentFeedback] = useState(null);

  // Payment History Drawer/Modal State
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [historyStudent, setHistoryStudent] = useState(null);

  useEffect(() => {
    loadFeeRecords();
  }, []);

  const loadFeeRecords = async () => {
    try {
      setLoading(true);
      const data = await admissionService.getFeeDetails();
      setFeeRecords(data);
    } catch (err) {
      console.error('Failed to load fee details', err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val) => '₹' + Number(val || 0).toLocaleString('en-IN');

  // Aggregated totals
  const totalBilled = feeRecords.reduce((sum, r) => sum + (r.feesFixed || 0), 0);
  const totalPaid = feeRecords.reduce((sum, r) => sum + (r.feesPaid || 0), 0);
  const totalPending = feeRecords.reduce((sum, r) => sum + (r.pendingAmount || 0), 0);
  const collectionPercentage = totalBilled > 0 ? Math.round((totalPaid / totalBilled) * 100) : 0;

  // Filtered records
  const filteredRecords = feeRecords.filter((rec) => {
    const matchesSearch =
      rec.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (rec.phone && rec.phone.includes(searchTerm));

    const matchesBranch = selectedBranch === 'ALL' || rec.branch === selectedBranch;

    let matchesStatus = true;
    if (selectedStatus === 'PAID') {
      matchesStatus = rec.pendingAmount <= 0;
    } else if (selectedStatus === 'PARTIAL') {
      matchesStatus = rec.feesPaid > 0 && rec.pendingAmount > 0;
    } else if (selectedStatus === 'UNPAID') {
      matchesStatus = rec.feesPaid === 0;
    }

    return matchesSearch && matchesBranch && matchesStatus;
  });

  const openPaymentModal = (student) => {
    setPayStudent(student);
    setPayAmount('');
    setPayMode('NEFT');
    setRefNumber('');
    setPayDate(new Date().toISOString().split('T')[0]);
    setPayNotes('');
    setPaymentFeedback(null);
    setIsPayModalOpen(true);
  };

  const openHistoryModal = (student) => {
    setHistoryStudent(student);
    setIsHistoryModalOpen(true);
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (!payStudent) return;

    const amount = Number(payAmount);
    if (!amount || amount <= 0) {
      alert('Please enter a valid payment amount greater than zero.');
      return;
    }

    if (amount > payStudent.pendingAmount) {
      alert(`Payment amount cannot exceed the pending balance (${formatCurrency(payStudent.pendingAmount)}).`);
      return;
    }

    try {
      setSubmittingPayment(true);
      const res = await admissionService.recordPayment({
        studentId: payStudent.studentId,
        amount,
        paymentMode: payMode,
        referenceNumber: refNumber || `REF-${Date.now()}`,
        paymentDate: payDate,
        notes: payNotes
      });

      setPaymentFeedback({
        type: 'success',
        message: `Successfully recorded ${formatCurrency(amount)} payment via ${payMode} for ${payStudent.name} (${payStudent.studentId}). Remaining balance: ${formatCurrency(res.student.pendingAmount)}.`
      });

      setIsPayModalOpen(false);
      await loadFeeRecords();
    } catch (err) {
      alert(err.message || 'Failed to record payment.');
    } finally {
      setSubmittingPayment(false);
    }
  };

  const columns = [
    {
      header: 'Student ID',
      key: 'studentId',
      width: '110px',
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
      header: 'Branch',
      key: 'branch',
      render: (row) => (
        <span className="font-semibold text-xs px-2 py-0.5 rounded bg-[#F1F5F9] text-[#243B64]">
          {row.branch}
        </span>
      )
    },
    {
      header: 'Total Fixed Fees',
      key: 'feesFixed',
      align: 'right',
      render: (row) => (
        <span className="font-mono text-xs text-[#243B64]">
          {formatCurrency(row.feesFixed)}
        </span>
      )
    },
    {
      header: 'Amount Paid',
      key: 'feesPaid',
      align: 'right',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[#1E7E53]">
          {formatCurrency(row.feesPaid)}
        </span>
      )
    },
    {
      header: 'Pending Balance',
      key: 'pendingAmount',
      align: 'right',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[#B46B18]">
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
        <div className="flex items-center justify-end gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            icon={History}
            onClick={() => openHistoryModal(row)}
            title="View Payment History"
          >
            History
          </Button>

          {row.pendingAmount > 0 ? (
            <Button
              variant="primary"
              size="sm"
              icon={PlusCircle}
              onClick={() => openPaymentModal(row)}
            >
              Add Payment
            </Button>
          ) : (
            <span className="text-xs text-[#1E7E53] font-medium px-2 py-1 bg-[#EAF7F0] rounded border border-[#C6ECD7]">
              Complete
            </span>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* 4 Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white border border-[#E5EAF1] rounded-lg shadow-xs">
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            Total Scheduled Fees
          </p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-[#243B64]">
              {formatCurrency(totalBilled)}
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            Across {feeRecords.length} admitted students
          </p>
        </div>

        <div className="p-5 bg-white border border-[#C6ECD7] rounded-lg shadow-xs bg-[#FAFDFB]">
          <p className="text-xs font-medium uppercase tracking-wider text-[#1E7E53]">
            Total Fees Collected
          </p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-[#1E7E53]">
              {formatCurrency(totalPaid)}
            </span>
          </div>
          <p className="text-xs text-[#1E7E53] mt-1">
            Deposited into college account
          </p>
        </div>

        <div className="p-5 bg-white border border-[#FDE3BE] rounded-lg shadow-xs bg-[#FFFEFA]">
          <p className="text-xs font-medium uppercase tracking-wider text-[#B46B18]">
            Pending Fee Balance
          </p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-[#B46B18]">
              {formatCurrency(totalPending)}
            </span>
          </div>
          <p className="text-xs text-[#B46B18] mt-1">
            Outstanding receivables
          </p>
        </div>

        <div className="p-5 bg-white border border-[#D4E4FC] rounded-lg shadow-xs bg-[#FAFBFD]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-[#3978D6]">
              Overall Collection Rate
            </span>
            <span className="text-sm font-bold text-[#3978D6]">
              {collectionPercentage}%
            </span>
          </div>
          <div className="w-full bg-[#E5EAF1] rounded-full h-2 mt-3 overflow-hidden">
            <div
              className="bg-[#3978D6] h-2 rounded-full transition-all duration-500"
              style={{ width: `${collectionPercentage}%` }}
            />
          </div>
          <p className="text-xs text-[#64748B] mt-2">
            Target: 100% collection
          </p>
        </div>
      </div>

      {/* Payment Feedback Alert */}
      {paymentFeedback && (
        <div
          className={`p-4 rounded-lg flex items-center justify-between text-xs font-medium ${
            paymentFeedback.type === 'success'
              ? 'bg-[#EAF7F0] text-[#1E7E53] border border-[#C6ECD7]'
              : 'bg-[#FDF2F2] text-[#B91C1C] border border-[#FECACA]'
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#269B68] shrink-0" />
            <span>{paymentFeedback.message}</span>
          </div>
          <button
            onClick={() => setPaymentFeedback(null)}
            className="text-xs hover:underline cursor-pointer ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter and Table Card */}
      <Card
        title="Student Fee Ledger & Instalment Management"
        subtitle="Record multiple fee instalments, manage payment modes, and maintain verifiable transaction records"
      >
        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Search by student ID, name, or phone..."
          />

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#64748B] shrink-0" />
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="w-full text-xs bg-white border border-[#E5EAF1] rounded-md px-3 py-2 text-[#243B64] focus:outline-hidden focus:border-[#3978D6]"
            >
              <option value="ALL">All Branches</option>
              <option value="CSE">CSE (₹1,20,000)</option>
              <option value="ECE">ECE (₹1,10,000)</option>
              <option value="Civil">Civil (₹1,00,000)</option>
              <option value="AI">AI (₹1,30,000)</option>
            </select>
          </div>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full text-xs bg-white border border-[#E5EAF1] rounded-md px-3 py-2 text-[#243B64] focus:outline-hidden focus:border-[#3978D6]"
          >
            <option value="ALL">All Payment Statuses</option>
            <option value="PAID">Fully Paid (Pending = ₹0)</option>
            <option value="PARTIAL">Partially Paid</option>
            <option value="UNPAID">Unpaid (Zero Paid)</option>
          </select>
        </div>

        <Table
          columns={columns}
          data={filteredRecords}
          loading={loading}
          emptyTitle="No fee records match criteria"
          emptyDescription="Try clearing filters or search keywords to view student ledger."
          pageSize={10}
          keyField="studentId"
        />
      </Card>

      {/* Add Payment Modal */}
      <Modal
        isOpen={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        title={payStudent ? `Record Payment — ${payStudent.name} (${payStudent.studentId})` : 'Record Payment'}
        subtitle="Updates cumulative amount paid and recalculates pending balance"
        maxWidth="max-w-lg"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setIsPayModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={submittingPayment}
              onClick={handlePaymentSubmit}
            >
              Confirm & Save Payment
            </Button>
          </>
        }
      >
        {payStudent && (
          <form onSubmit={handlePaymentSubmit} className="space-y-4 text-xs">
            {/* Fee summary banner */}
            <div className="p-3.5 bg-[#FAFBFD] rounded-lg border border-[#E5EAF1] grid grid-cols-3 gap-2 text-center">
              <div>
                <span className="text-[#64748B] block text-[11px]">Total Fixed Fees</span>
                <span className="font-bold text-[#243B64] text-sm mt-0.5 block">
                  {formatCurrency(payStudent.feesFixed)}
                </span>
              </div>
              <div>
                <span className="text-[#1E7E53] block text-[11px]">Previously Paid</span>
                <span className="font-bold text-[#1E7E53] text-sm mt-0.5 block">
                  {formatCurrency(payStudent.feesPaid)}
                </span>
              </div>
              <div>
                <span className="text-[#B46B18] block text-[11px]">Current Pending</span>
                <span className="font-bold text-[#B46B18] text-sm mt-0.5 block">
                  {formatCurrency(payStudent.pendingAmount)}
                </span>
              </div>
            </div>

            {/* Payment Amount Input */}
            <div>
              <label className="block text-xs font-semibold text-[#243B64] mb-1">
                New Payment Amount (₹) <span className="text-[#D9534F]">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-[#64748B] font-semibold">₹</span>
                <input
                  type="number"
                  required
                  min="1"
                  max={payStudent.pendingAmount}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  placeholder={`Max payable: ${payStudent.pendingAmount}`}
                  className="w-full pl-8 pr-3 py-2 text-sm bg-white border border-[#E5EAF1] rounded-md text-[#243B64] font-mono focus:outline-hidden focus:border-[#3978D6]"
                />
              </div>
            </div>

            {/* Remaining Balance Live Calculation */}
            {payAmount > 0 && (
              <div className="p-2.5 bg-[#EAF7F0] rounded-md border border-[#C6ECD7] flex items-center justify-between text-xs">
                <span className="text-[#1E7E53]">Remaining Balance After Payment:</span>
                <span className="font-bold font-mono text-[#1E7E53]">
                  {formatCurrency(Math.max(0, payStudent.pendingAmount - Number(payAmount)))}
                </span>
              </div>
            )}

            {/* Payment Mode & Reference Number */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#243B64] mb-1">
                  Payment Mode <span className="text-[#D9534F]">*</span>
                </label>
                <select
                  value={payMode}
                  onChange={(e) => setPayMode(e.target.value)}
                  className="w-full text-xs bg-white border border-[#E5EAF1] rounded-md px-3 py-2 text-[#243B64] focus:outline-hidden focus:border-[#3978D6]"
                >
                  <option value="Cash">Cash</option>
                  <option value="Cheque">Cheque</option>
                  <option value="NEFT">NEFT</option>
                  <option value="RTGS">RTGS</option>
                  <option value="UPI">UPI</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#243B64] mb-1">
                  Transaction Ref / Cheque #
                </label>
                <input
                  type="text"
                  value={refNumber}
                  onChange={(e) => setRefNumber(e.target.value)}
                  placeholder="e.g. UTR / CHQ-10492"
                  className="w-full text-xs bg-white border border-[#E5EAF1] rounded-md px-3 py-2 text-[#243B64] focus:outline-hidden focus:border-[#3978D6]"
                />
              </div>
            </div>

            {/* Payment Date & Notes */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#243B64] mb-1">
                  Payment Date <span className="text-[#D9534F]">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  className="w-full text-xs bg-white border border-[#E5EAF1] rounded-md px-3 py-2 text-[#243B64] focus:outline-hidden focus:border-[#3978D6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#243B64] mb-1">
                  Remarks / Notes
                </label>
                <input
                  type="text"
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  placeholder="e.g. 2nd instalment deposit"
                  className="w-full text-xs bg-white border border-[#E5EAF1] rounded-md px-3 py-2 text-[#243B64] focus:outline-hidden focus:border-[#3978D6]"
                />
              </div>
            </div>
          </form>
        )}
      </Modal>

      {/* Payment History Modal */}
      <Modal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        title={historyStudent ? `Payment History — ${historyStudent.name} (${historyStudent.studentId})` : 'Payment History'}
        subtitle="Individual instalment transactions recorded for this student"
        maxWidth="max-w-xl"
        footer={
          <div className="flex items-center justify-between w-full">
            <div>
              {historyStudent && historyStudent.pendingAmount > 0 && (
                <Button
                  variant="primary"
                  size="sm"
                  icon={PlusCircle}
                  onClick={() => {
                    setIsHistoryModalOpen(false);
                    openPaymentModal(historyStudent);
                  }}
                >
                  Record New Payment
                </Button>
              )}
            </div>
            <Button variant="outline" size="sm" onClick={() => setIsHistoryModalOpen(false)}>
              Close
            </Button>
          </div>
        }
      >
        {historyStudent && (
          <div className="space-y-4 text-xs">
            {/* Summary Banner */}
            <div className="p-3.5 bg-[#FAFBFD] rounded-lg border border-[#E5EAF1] flex items-center justify-between">
              <div>
                <span className="text-[#64748B]">Department:</span>
                <span className="font-semibold text-[#243B64] ml-1.5">{historyStudent.branch}</span>
              </div>
              <div>
                <span className="text-[#64748B]">Fixed Tuition:</span>
                <span className="font-semibold text-[#243B64] ml-1.5">{formatCurrency(historyStudent.feesFixed)}</span>
              </div>
              <div>
                <span className="text-[#64748B]">Total Paid:</span>
                <span className="font-semibold text-[#1E7E53] ml-1.5">{formatCurrency(historyStudent.feesPaid)}</span>
              </div>
              <div>
                <span className="text-[#64748B]">Pending:</span>
                <span className="font-semibold text-[#B46B18] ml-1.5">{formatCurrency(historyStudent.pendingAmount)}</span>
              </div>
            </div>

            {/* Transactions Table */}
            {historyStudent.paymentHistory && historyStudent.paymentHistory.length > 0 ? (
              <div className="border border-[#E5EAF1] rounded-lg overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-[#FAFBFD] border-b border-[#E5EAF1] text-[11px] font-semibold text-[#64748B] uppercase">
                    <tr>
                      <th className="px-3 py-2.5">Receipt #</th>
                      <th className="px-3 py-2.5">Date</th>
                      <th className="px-3 py-2.5">Mode</th>
                      <th className="px-3 py-2.5">Reference #</th>
                      <th className="px-3 py-2.5 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EAF1]">
                    {historyStudent.paymentHistory.map((txn, idx) => (
                      <tr key={txn.transactionId || idx} className="hover:bg-[#F8FAFD]">
                        <td className="px-3 py-2.5 font-mono font-semibold text-[#3978D6]">
                          {txn.transactionId}
                        </td>
                        <td className="px-3 py-2.5 text-[#64748B]">
                          {txn.paymentDate}
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#243B64] font-medium text-[11px]">
                            {txn.paymentMode}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 font-mono text-[#64748B] text-[11px]">
                          {txn.referenceNumber || '-'}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono font-bold text-[#1E7E53]">
                          {formatCurrency(txn.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-6 text-center bg-[#FAFBFD] rounded-lg border border-dashed border-[#E5EAF1] text-[#64748B]">
                <Receipt className="w-8 h-8 text-[#94A3B8] mx-auto mb-1.5" />
                <p className="font-semibold text-[#243B64]">No Payment Transactions Found</p>
                <p className="text-[11px] mt-0.5">No instalments have been recorded for this student yet.</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
