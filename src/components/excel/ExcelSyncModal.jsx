import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  Database,
  Layers,
  ArrowRight
} from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { admissionService } from '../../services/admissionService';

export default function ExcelSyncModal({ isOpen, onClose, onRefresh }) {
  const [loadingRead, setLoadingRead] = useState(false);
  const [loadingExport, setLoadingExport] = useState(false);
  const [alert, setAlert] = useState(null);

  const handleRead = async () => {
    try {
      setLoadingRead(true);
      setAlert(null);
      const res = await admissionService.readExcelApplications();
      setAlert({
        type: 'success',
        message: res.message || 'Applications read successfully from StudentApplications.xlsx'
      });
      if (onRefresh) onRefresh();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.message || 'Failed to read applications from Excel file.'
      });
    } finally {
      setLoadingRead(false);
    }
  };

  const handleExport = async () => {
    try {
      setLoadingExport(true);
      setAlert(null);
      const res = await admissionService.exportExcelAdmissions();
      setAlert({
        type: 'success',
        message: res.message || 'Admission details exported successfully to AdmissionDetails.xlsx'
      });
      if (onRefresh) onRefresh();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.message || 'Failed to export admission details to Excel.'
      });
    } finally {
      setLoadingExport(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Excel Data Persistence & Synchronization"
      subtitle="Interact with Apache POI Excel workbooks connected to the Java backend"
      maxWidth="max-w-xl"
      footer={
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="space-y-4">
        {/* Feedback Alert */}
        {alert && (
          <div
            className={`p-3 rounded-lg flex items-start gap-2 text-xs font-medium ${
              alert.type === 'success'
                ? 'bg-[#EAF7F0] text-[#1E7E53] border border-[#C6ECD7]'
                : 'bg-[#FDF2F2] text-[#B91C1C] border border-[#FECACA]'
            }`}
          >
            {alert.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#269B68]" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-[#D9534F]" />
            )}
            <div>{alert.message}</div>
          </div>
        )}

        {/* Overview banner */}
        <div className="bg-[#FAFBFD] border border-[#E5EAF1] rounded-lg p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#EAF2FF] text-[#3978D6] flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-[#243B64]">
              Apache POI File Registry
            </h4>
            <p className="text-[11px] text-[#64748B]">
              These files represent the real persistent storage used by `ExcelManager.java`.
            </p>
          </div>
        </div>

        {/* File Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 bg-white border border-[#E5EAF1] rounded-lg">
            <div className="flex items-center gap-2 font-medium text-[#243B64]">
              <FileSpreadsheet className="w-4 h-4 text-[#269B68]" />
              <span>StudentApplications.xlsx</span>
            </div>
            <p className="text-[11px] text-[#64748B] mt-1">
              Source file containing unprocessed applicant backlog.
            </p>
            <div className="mt-2.5">
              <Button
                variant="outline"
                size="sm"
                icon={Upload}
                loading={loadingRead}
                onClick={handleRead}
                className="w-full text-xs"
              >
                Read Applications
              </Button>
            </div>
          </div>

          <div className="p-3 bg-white border border-[#E5EAF1] rounded-lg">
            <div className="flex items-center gap-2 font-medium text-[#243B64]">
              <FileSpreadsheet className="w-4 h-4 text-[#3978D6]" />
              <span>AdmissionDetails.xlsx</span>
            </div>
            <p className="text-[11px] text-[#64748B] mt-1">
              Multi-sheet workbook (CSE, ECE, Civil, AI) of confirmed admissions.
            </p>
            <div className="mt-2.5">
              <Button
                variant="primary"
                size="sm"
                icon={Download}
                loading={loadingExport}
                onClick={handleExport}
                className="w-full text-xs"
              >
                Export Admissions
              </Button>
            </div>
          </div>

          <div className="p-3 bg-white border border-[#E5EAF1] rounded-lg">
            <div className="flex items-center gap-2 font-medium text-[#243B64]">
              <Layers className="w-4 h-4 text-[#D28A32]" />
              <span>WaitingList.xlsx</span>
            </div>
            <p className="text-[11px] text-[#64748B] mt-1">
              Multi-sheet workbook storing priority queues for full branches.
            </p>
            <span className="inline-block mt-2 text-[10px] text-[#64748B] font-medium">
              Synchronized on allocation & cancellation
            </span>
          </div>

          <div className="p-3 bg-white border border-[#E5EAF1] rounded-lg">
            <div className="flex items-center gap-2 font-medium text-[#243B64]">
              <Database className="w-4 h-4 text-[#6B21A8]" />
              <span>MasterApplications.xlsx</span>
            </div>
            <p className="text-[11px] text-[#64748B] mt-1">
              Master unique archive to prevent duplicate candidate submissions.
            </p>
            <span className="inline-block mt-2 text-[10px] text-[#64748B] font-medium">
              Auto-increments Application ID
            </span>
          </div>
        </div>
      </div>
    </Modal>
  );
}
