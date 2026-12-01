import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldAlert,
  Coins,
  FileSpreadsheet,
  RefreshCw
} from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { admissionService } from '../services/admissionService';

export default function AdmissionProcessing() {
  const navigate = useNavigate();
  const [pendingApps, setPendingApps] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [feeInputs, setFeeInputs] = useState({});
  const [processResult, setProcessResult] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [apps, branchList] = await Promise.all([
        admissionService.getApplications(),
        admissionService.getBranches()
      ]);
      setPendingApps(apps);
      setBranches(branchList);

      // Prepopulate fee inputs with branch default fixed fees
      const initialFees = {};
      apps.forEach((app) => {
        const b = branchList.find((br) => br.code === app.branch);
        initialFees[app.applicationNo] = b?.fixedFee || 100000;
      });
      setFeeInputs(initialFees);
    } catch (err) {
      console.error('Failed to load processing queue', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFeeChange = (appNo, value) => {
    setFeeInputs((prev) => ({
      ...prev,
      [appNo]: value
    }));
  };

  const handleExecuteProcessing = async () => {
    try {
      setProcessing(true);
      const result = await admissionService.processAdmissions(feeInputs);
      setProcessResult(result);
      await loadData();
    } catch (err) {
      alert(err.message || 'Error occurred while processing admissions.');
    } finally {
      setProcessing(false);
    }
  };

  const formatCurrency = (val) => '₹' + Number(val || 0).toLocaleString('en-IN');

  return (
    <div className="space-y-6">
      {/* Overview & Execution Header */}
      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#243B64]">
              Admission Allocation Engine
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Processes queued candidates according to branch seat availability (30 max) and Java PriorityQueue rules.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              onClick={loadData}
              disabled={processing}
            >
              Refresh Queue
            </Button>

            <Button
              variant="primary"
              size="md"
              icon={UserCheck}
              loading={processing}
              disabled={pendingApps.length === 0}
              onClick={handleExecuteProcessing}
            >
              Execute Processing ({pendingApps.length} Candidates)
            </Button>
          </div>
        </div>

        {/* Live Seat Availability Indicator */}
        <div className="mt-5 pt-4 border-t border-[#E5EAF1] grid grid-cols-2 sm:grid-cols-4 gap-3">
          {branches.map((b) => {
            const isFull = b.occupied >= b.capacity;
            return (
              <div
                key={b.code}
                className={`p-3 rounded-lg border ${
                  isFull
                    ? 'bg-[#FDF2F2] border-[#FECACA]'
                    : 'bg-[#FAFBFD] border-[#E5EAF1]'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#243B64]">{b.code}</span>
                  <Badge variant={isFull ? 'danger' : 'admitted'} size="sm">
                    {isFull ? 'FULL' : `${b.available} Open`}
                  </Badge>
                </div>
                <div className="mt-2 text-[11px] text-[#64748B]">
                  Occupied: <span className="font-semibold text-[#243B64]">{b.occupied}</span> / {b.capacity}
                </div>
                <div className="text-[11px] text-[#64748B]">
                  Fixed Fee: {formatCurrency(b.fixedFee)}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Processing Result Banner if executed */}
      {processResult && (
        <Card
          title="Admission Processing Results"
          subtitle="Processed in strict accordance with branch quotas and priority ranks"
          headerClassName="bg-[#FAFBFD]"
          action={
            <Button
              variant="outline"
              size="sm"
              icon={FileSpreadsheet}
              onClick={() => navigate('/students')}
            >
              View Admitted Roster
            </Button>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Admitted summary */}
            <div className="p-4 bg-[#EAF7F0] border border-[#C6ECD7] rounded-lg">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1E7E53]">
                <CheckCircle2 className="w-5 h-5" />
                <span>Admitted Candidates ({processResult.admittedCount})</span>
              </div>
              <p className="text-xs text-[#1E7E53] mt-1 mb-3">
                Seats allocated successfully with generated Student IDs.
              </p>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-2 text-xs">
                {processResult.admitted.map((s) => (
                  <div
                    key={s.studentId}
                    className="p-2 bg-white rounded border border-[#C6ECD7] flex items-center justify-between"
                  >
                    <div>
                      <span className="font-bold text-[#243B64]">{s.studentId}</span>
                      <span className="text-[#64748B] ml-2">{s.name} ({s.branch})</span>
                    </div>
                    <Badge variant="paid" size="sm">
                      Paid {formatCurrency(s.feesPaid)}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            {/* Waitlisted summary */}
            <div className="p-4 bg-[#FEF6EB] border border-[#FDE3BE] rounded-lg">
              <div className="flex items-center gap-2 text-sm font-bold text-[#B46B18]">
                <Clock className="w-5 h-5" />
                <span>Waitlisted Candidates ({processResult.waitlistedCount})</span>
              </div>
              <p className="text-xs text-[#B46B18] mt-1 mb-3">
                Branch quota full. Inserted into branch PriorityQueue.
              </p>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-2 text-xs">
                {processResult.waitlisted.map((w) => (
                  <div
                    key={w.applicationNo}
                    className="p-2 bg-white rounded border border-[#FDE3BE] flex items-center justify-between"
                  >
                    <div>
                      <span className="font-semibold text-[#243B64]">#{w.applicationNo}</span>
                      <span className="text-[#64748B] ml-2">{w.name} ({w.branch})</span>
                    </div>
                    <Badge variant={w.priority} size="sm">
                      {w.priority}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Candidate Queue Table with Expected Outcome and Fee Input */}
      <Card
        title={`Pending Candidates (${pendingApps.length})`}
        subtitle="Review prospective outcomes and configure fee payments before committing"
      >
        {pendingApps.length === 0 ? (
          <div className="py-12 text-center">
            <CheckCircle2 className="w-10 h-10 text-[#269B68] mx-auto mb-2" />
            <h4 className="text-sm font-semibold text-[#243B64]">
              No Applications Pending
            </h4>
            <p className="text-xs text-[#64748B] max-w-sm mx-auto mt-1 mb-4">
              All applications in the current queue have been allocated or waitlisted. You can read fresh applications from Excel or submit new entries.
            </p>
            <div className="flex items-center justify-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/applications')}
              >
                Go to Applications
              </Button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFBFD] border-b border-[#E5EAF1] text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
                  <th className="px-4 py-3">App #</th>
                  <th className="px-4 py-3">Candidate Name</th>
                  <th className="px-4 py-3">Branch</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Branch Status</th>
                  <th className="px-4 py-3">Prospective Outcome</th>
                  <th className="px-4 py-3 text-right">Fee Deposit (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF1] text-xs">
                {pendingApps.map((app) => {
                  const b = branches.find((br) => br.code === app.branch);
                  const isSeatAvailable = b && b.occupied < b.capacity;
                  const fixedFee = b?.fixedFee || 100000;
                  const enteredFee = feeInputs[app.applicationNo] !== undefined 
                    ? feeInputs[app.applicationNo] 
                    : fixedFee;

                  return (
                    <tr key={app.applicationNo} className="hover:bg-[#F8FAFD]">
                      <td className="px-4 py-3 font-semibold text-[#3978D6]">
                        #{app.applicationNo}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#243B64]">
                        {app.name}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-xs px-2 py-0.5 rounded bg-[#F1F5F9] text-[#243B64]">
                          {app.branch}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={app.priority} size="sm">
                          {app.priority}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-[#64748B]">
                        {b ? `${b.occupied} / ${b.capacity} seats` : '-'}
                      </td>
                      <td className="px-4 py-3">
                        {isSeatAvailable ? (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#1E7E53]">
                            <span className="w-2 h-2 rounded-full bg-[#269B68]"></span>
                            Direct Admission
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#B46B18]">
                            <span className="w-2 h-2 rounded-full bg-[#D28A32]"></span>
                            Waitlist Queue
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {isSeatAvailable ? (
                          <div className="inline-flex items-center gap-1">
                            <span className="text-[#64748B]">₹</span>
                            <input
                              type="number"
                              min="0"
                              max={fixedFee}
                              value={enteredFee}
                              onChange={(e) => handleFeeChange(app.applicationNo, e.target.value)}
                              className="w-28 text-right font-mono text-xs px-2 py-1 bg-white border border-[#E5EAF1] rounded focus:outline-hidden focus:border-[#3978D6]"
                            />
                          </div>
                        ) : (
                          <span className="text-[#94A3B8] italic text-[11px]">
                            Deferred (Waitlisted)
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
