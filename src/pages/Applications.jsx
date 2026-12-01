import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  UserPlus,
  Upload,
  UserCheck,
  Filter,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import Card from '../components/common/Card';
import Table from '../components/common/Table';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import SearchInput from '../components/common/SearchInput';
import Modal from '../components/common/Modal';
import { admissionService } from '../services/admissionService';

export default function Applications() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('ALL');
  const [selectedPriority, setSelectedPriority] = useState('ALL');

  // New Application Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    branch: 'CSE',
    priority: 'NORMAL'
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const data = await admissionService.getApplications();
      setApplications(data);
    } catch (err) {
      console.error('Failed to load applications', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReadExcel = async () => {
    try {
      setLoading(true);
      const res = await admissionService.readExcelApplications();
      setFeedback({
        type: 'success',
        message: res.message || 'Applications loaded from StudentApplications.xlsx'
      });
      await loadApplications();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to read Excel applications.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      alert('Please fill out all required fields.');
      return;
    }

    try {
      setFormSubmitting(true);
      const created = await admissionService.addApplication(formData);
      setFeedback({
        type: 'success',
        message: `Application #${created.applicationNo} registered for ${created.name} in ${created.branch}.`
      });
      setIsAddModalOpen(false);
      setFormData({ name: '', phone: '', branch: 'CSE', priority: 'NORMAL' });
      await loadApplications();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to register application.'
      });
    } finally {
      setFormSubmitting(false);
    }
  };

  // Filtered applications
  const filteredApps = applications.filter((app) => {
    const matchesSearch =
      app.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.phone.includes(searchTerm) ||
      String(app.applicationNo).includes(searchTerm);

    const matchesBranch = selectedBranch === 'ALL' || app.branch === selectedBranch;
    const matchesPriority = selectedPriority === 'ALL' || app.priority === selectedPriority;

    return matchesSearch && matchesBranch && matchesPriority;
  });

  const columns = [
    {
      header: 'App No',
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
        <span className="text-[#64748B] font-mono text-xs">
          {row.phone}
        </span>
      )
    },
    {
      header: 'Selected Branch',
      key: 'branch',
      render: (row) => (
        <span className="font-semibold text-xs px-2 py-0.5 rounded bg-[#F1F5F9] text-[#243B64]">
          {row.branch}
        </span>
      )
    },
    {
      header: 'Quota Priority',
      key: 'priority',
      render: (row) => (
        <Badge variant={row.priority} size="sm">
          {row.priority}
        </Badge>
      )
    },
    {
      header: 'Status',
      key: 'status',
      render: () => (
        <Badge variant="pending" size="sm">
          Pending Allocation
        </Badge>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Feedback Alert */}
      {feedback && (
        <div
          className={`p-4 rounded-lg flex items-center justify-between text-xs font-medium ${
            feedback.type === 'success'
              ? 'bg-[#EAF7F0] text-[#1E7E53] border border-[#C6ECD7]'
              : 'bg-[#FDF2F2] text-[#B91C1C] border border-[#FECACA]'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#269B68]" />
            ) : (
              <AlertCircle className="w-4 h-4 text-[#D9534F]" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-xs hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Action Header Card */}
      <Card>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#243B64]">
              Candidate Applications Backlog
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              {applications.length} applications currently awaiting seat processing or waiting-list assignment.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              icon={Upload}
              onClick={handleReadExcel}
              loading={loading}
            >
              Read from Excel
            </Button>

            <Button
              variant="secondary"
              size="sm"
              icon={UserPlus}
              onClick={() => setIsAddModalOpen(true)}
            >
              Add Application
            </Button>

            <Button
              variant="primary"
              size="sm"
              icon={UserCheck}
              onClick={() => navigate('/process')}
              disabled={applications.length === 0}
            >
              Process Admissions ({applications.length})
            </Button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="mt-5 pt-4 border-t border-[#E5EAF1] grid grid-cols-1 sm:grid-cols-3 gap-3">
          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Search by name, phone, or application #..."
          />

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#64748B] shrink-0" />
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="w-full text-xs bg-white border border-[#E5EAF1] rounded-md px-3 py-2 text-[#243B64] focus:outline-hidden focus:border-[#3978D6]"
            >
              <option value="ALL">All Branches</option>
              <option value="CSE">CSE (Computer Science)</option>
              <option value="ECE">ECE (Electronics & Comm)</option>
              <option value="Civil">Civil Engineering</option>
              <option value="AI">AI (Artificial Intelligence)</option>
            </select>
          </div>

          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="w-full text-xs bg-white border border-[#E5EAF1] rounded-md px-3 py-2 text-[#243B64] focus:outline-hidden focus:border-[#3978D6]"
          >
            <option value="ALL">All Priorities</option>
            <option value="MGMT">MGMT (Management Quota - Level 1)</option>
            <option value="FAC">FAC (Faculty Quota - Level 2)</option>
            <option value="NORMAL">NORMAL (General Merit - Level 3)</option>
          </select>
        </div>
      </Card>

      {/* Applications Data Table */}
      <Table
        columns={columns}
        data={filteredApps}
        loading={loading}
        emptyTitle="No pending applications in backlog"
        emptyDescription="All candidate applications have been processed, or StudentApplications.xlsx contains 0 unimported rows. Click 'Read from Excel' or 'Add Application' to queue incoming candidates for seat allocation."
        pageSize={10}
        keyField="applicationNo"
      />

      {/* Modal: Add New Application */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Submit New Application"
        subtitle="Registers candidate in MasterApplications and adds to current processing queue"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsAddModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={formSubmitting}
              onClick={handleAddSubmit}
            >
              Submit Application
            </Button>
          </>
        }
      >
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#243B64] mb-1">
              Applicant Full Name <span className="text-[#D9534F]">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Rahul Sharma"
              className="w-full text-sm bg-white border border-[#E5EAF1] rounded-md px-3 py-2 text-[#243B64] focus:outline-hidden focus:border-[#3978D6] focus:ring-1 focus:ring-[#3978D6]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#243B64] mb-1">
              Phone Number <span className="text-[#D9534F]">*</span>
            </label>
            <input
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="e.g. 9876543210"
              className="w-full text-sm bg-white border border-[#E5EAF1] rounded-md px-3 py-2 text-[#243B64] focus:outline-hidden focus:border-[#3978D6] focus:ring-1 focus:ring-[#3978D6]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#243B64] mb-1">
                Engineering Branch <span className="text-[#D9534F]">*</span>
              </label>
              <select
                value={formData.branch}
                onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                className="w-full text-sm bg-white border border-[#E5EAF1] rounded-md px-3 py-2 text-[#243B64] focus:outline-hidden focus:border-[#3978D6]"
              >
                <option value="CSE">CSE (Computer Science)</option>
                <option value="ECE">ECE (Electronics & Comm)</option>
                <option value="Civil">Civil Engineering</option>
                <option value="AI">AI (Artificial Intelligence)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#243B64] mb-1">
                Priority Quota <span className="text-[#D9534F]">*</span>
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full text-sm bg-white border border-[#E5EAF1] rounded-md px-3 py-2 text-[#243B64] focus:outline-hidden focus:border-[#3978D6]"
              >
                <option value="MGMT">MGMT (Management - Level 1)</option>
                <option value="FAC">FAC (Faculty - Level 2)</option>
                <option value="NORMAL">NORMAL (Merit - Level 3)</option>
              </select>
            </div>
          </div>

          <div className="p-3 bg-[#FAFBFD] rounded-lg border border-[#E5EAF1] text-[11px] text-[#64748B]">
            <span className="font-semibold text-[#243B64]">Note:</span> Priority level determines waiting-list placement if seats in the selected branch are fully occupied (30/30).
          </div>
        </form>
      </Modal>
    </div>
  );
}
