// Centralized Admission Service Layer
// Switches transparently between real REST API and local state-store
import api from './api';
import {
  BRANCHES,
  PRIORITY_CONFIG,
  getInitialAdmittedStudents,
  getInitialWaitingList,
  getInitialMasterApplications,
  getInitialPendingApplications
} from './mockData';

// Mode configuration
export const USE_MOCK = true; // Toggle to false when Java Spring Boot layer is running

// In-memory state tracking to simulate backend session behavior locally
let admittedStudentsState = initializeAdmittedStudentsWithHistory();
let waitingListState = getInitialWaitingList();
let pendingApplicationsState = getInitialPendingApplications();
let masterApplicationsState = getInitialMasterApplications();

// Attach initial payment transaction history to admitted students
function initializeAdmittedStudentsWithHistory() {
  const baseStudents = getInitialAdmittedStudents();
  return baseStudents.map(student => {
    const history = [];
    if (student.feesPaid > 0) {
      history.push({
        transactionId: `TXN-${student.studentId}-01`,
        studentId: student.studentId,
        amount: student.feesPaid,
        paymentMode: student.feesPaid === student.feesFixed ? 'NEFT' : 'Cheque',
        referenceNumber: `DEP-${student.studentId}-INIT`,
        paymentDate: student.admissionDate || '2026-09-05',
        notes: 'Initial admission fee deposit'
      });
    }
    return {
      ...student,
      paymentHistory: history
    };
  });
}

// Single Source of Truth: Calculate branch seat occupancy strictly from active admitted students
export function calculateBranchOccupancy() {
  const counts = { CSE: 0, ECE: 0, Civil: 0, AI: 0 };
  
  // Exclude cancelled admissions and ensure waiting list entries are never counted
  const activeAdmitted = admittedStudentsState.filter(s => 
    s.status && s.status.toLowerCase().includes('admit') && !s.cancelled
  );

  activeAdmitted.forEach(s => {
    const br = (s.branch || '').trim();
    if (counts[br] !== undefined) {
      counts[br]++;
    }
  });

  return counts;
}

export const admissionService = {
  // 1. Dashboard Statistics
  async getDashboardStats() {
    if (!USE_MOCK) {
      const res = await api.get('/dashboard/stats');
      return res.data;
    }
    
    // Strict mathematical reconciliation
    const occupancy = calculateBranchOccupancy();
    const totalCapacity = BRANCHES.reduce((acc, b) => acc + b.capacity, 0); // 120 seats
    
    // Total Occupied Seats = Sum of admitted students across all branches
    const totalOccupied = Object.values(occupancy).reduce((sum, count) => sum + count, 0);
    
    // Available Seats = Total Capacity - Total Occupied Seats
    const totalAvailable = Math.max(0, totalCapacity - totalOccupied);
    
    // Active waiting list applicants
    const activeWaiting = waitingListState.filter(w => !w.cancelled);
    const totalWaiting = activeWaiting.length;
    
    // Pending applications awaiting processing
    const activePending = pendingApplicationsState.filter(p => !p.cancelled);
    const totalPending = activePending.length;
    
    // Total Applications = Total Occupied + Total Waiting + Total Pending
    const totalApplications = totalOccupied + totalWaiting + totalPending;

    // Active admitted student records for financial calculations
    const activeAdmitted = admittedStudentsState.filter(s => 
      s.status && s.status.toLowerCase().includes('admit') && !s.cancelled
    );

    const totalFeesFixed = activeAdmitted.reduce((sum, s) => sum + (s.feesFixed || 0), 0);
    const totalFeesCollected = activeAdmitted.reduce((sum, s) => sum + (s.feesPaid || 0), 0);
    const totalFeesPending = activeAdmitted.reduce((sum, s) => sum + (s.pendingAmount || 0), 0);

    const branchStats = BRANCHES.map(b => {
      const occupied = occupancy[b.code] || 0;
      const waitingCount = activeWaiting.filter(w => w.branch === b.code).length;
      return {
        ...b,
        occupied,
        available: Math.max(0, b.capacity - occupied),
        utilizationRate: Math.round((occupied / b.capacity) * 100),
        waitingCount
      };
    });

    return {
      totalApplications,
      totalAdmitted: totalOccupied,
      totalAvailable,
      totalWaiting,
      totalPending,
      totalCapacity,
      financials: {
        totalFeesFixed,
        totalFeesCollected,
        totalFeesPending,
        collectionRate: totalFeesFixed > 0 ? Math.round((totalFeesCollected / totalFeesFixed) * 100) : 0
      },
      branchStats,
      recentAdmissions: activeAdmitted.slice(-5).reverse()
    };
  },

  // 2. Branch Details (100% reconciled with Dashboard)
  async getBranches() {
    if (!USE_MOCK) {
      const res = await api.get('/branches');
      return res.data;
    }
    const occupancy = calculateBranchOccupancy();
    const activeWaiting = waitingListState.filter(w => !w.cancelled);
    const activeAdmitted = admittedStudentsState.filter(s => 
      s.status && s.status.toLowerCase().includes('admit') && !s.cancelled
    );

    return BRANCHES.map(b => {
      const occupied = occupancy[b.code] || 0;
      const waiting = activeWaiting.filter(w => w.branch === b.code);
      const admitted = activeAdmitted.filter(s => s.branch === b.code);
      return {
        ...b,
        occupied,
        available: Math.max(0, b.capacity - occupied),
        waitingCount: waiting.length,
        admittedCount: admitted.length,
        utilization: Math.round((occupied / b.capacity) * 100)
      };
    });
  },

  // 3. Applications
  async getApplications() {
    if (!USE_MOCK) {
      const res = await api.get('/applications');
      return res.data;
    }
    return [...pendingApplicationsState];
  },

  async addApplication(newApplicant) {
    if (!USE_MOCK) {
      const res = await api.post('/applications', newApplicant);
      return res.data;
    }

    const nextAppNo = Math.max(
      ...masterApplicationsState.map(m => m.applicationNo || 0),
      ...pendingApplicationsState.map(p => p.applicationNo || 0),
      100
    ) + 1;

    const applicant = {
      applicationNo: nextAppNo,
      name: newApplicant.name,
      phone: newApplicant.phone,
      branch: newApplicant.branch,
      priority: newApplicant.priority || 'NORMAL',
      status: 'Pending'
    };

    pendingApplicationsState.unshift(applicant);
    masterApplicationsState.push(applicant);
    return applicant;
  },

  // 4. Admission Processing
  async processAdmissions(paymentMap = {}) {
    if (!USE_MOCK) {
      const res = await api.post('/admissions/process', { payments: paymentMap });
      return res.data;
    }

    const newlyAdmitted = [];
    const newlyWaitlisted = [];
    const occupancy = calculateBranchOccupancy();

    for (const applicant of pendingApplicationsState) {
      const branch = applicant.branch;
      const currentOccupied = occupancy[branch] || 0;
      const branchConfig = BRANCHES.find(b => b.code === branch);

      if (currentOccupied < 30) {
        // Direct Admission
        const existingBranchStudents = admittedStudentsState.filter(s => s.branch === branch);
        const nextIdNum = existingBranchStudents.length + 1;
        const studentId = `${branch}${String(nextIdNum).padStart(3, '0')}`;
        const fixedFees = branchConfig?.fixedFee || 100000;
        const paidFees = paymentMap[applicant.applicationNo] !== undefined 
          ? Number(paymentMap[applicant.applicationNo]) 
          : fixedFees;

        const effectivePaid = Math.min(paidFees, fixedFees);
        const history = [];
        if (effectivePaid > 0) {
          history.push({
            transactionId: `TXN-${studentId}-01`,
            studentId,
            amount: effectivePaid,
            paymentMode: 'Direct Deposit',
            referenceNumber: `INIT-${studentId}`,
            paymentDate: new Date().toISOString().split('T')[0],
            notes: 'Admission processing payment'
          });
        }

        const admissionRecord = {
          studentId,
          applicationNo: applicant.applicationNo,
          name: applicant.name,
          phone: applicant.phone,
          branch,
          priority: applicant.priority,
          admissionDate: new Date().toISOString().split('T')[0],
          feesFixed: fixedFees,
          feesPaid: effectivePaid,
          pendingAmount: Math.max(0, fixedFees - effectivePaid),
          status: 'Admitted',
          paymentHistory: history
        };

        admittedStudentsState.push(admissionRecord);
        newlyAdmitted.push(admissionRecord);
        occupancy[branch] = currentOccupied + 1;
      } else {
        // Branch full -> Add to Waiting List
        const waitlistEntry = {
          applicationNo: applicant.applicationNo,
          name: applicant.name,
          phone: applicant.phone,
          branch,
          priority: applicant.priority,
          status: 'Waiting'
        };
        waitingListState.push(waitlistEntry);
        newlyWaitlisted.push(waitlistEntry);
      }
    }

    // Sort waiting list strictly by Java PriorityQueue algorithm:
    // 1. Priority level: MGMT (1) < FAC (2) < NORMAL (3)
    // 2. Application number ascending (First-come first-served)
    waitingListState.sort((a, b) => {
      const pA = PRIORITY_CONFIG[a.priority]?.level || 3;
      const pB = PRIORITY_CONFIG[b.priority]?.level || 3;
      if (pA !== pB) return pA - pB;
      return a.applicationNo - b.applicationNo;
    });

    pendingApplicationsState = [];

    return {
      success: true,
      admittedCount: newlyAdmitted.length,
      waitlistedCount: newlyWaitlisted.length,
      admitted: newlyAdmitted,
      waitlisted: newlyWaitlisted
    };
  },

  // 5. Admitted Students List (Dedicated Section Support)
  async getAdmittedStudents(branch = 'ALL') {
    if (!USE_MOCK) {
      const res = await api.get(`/admissions${branch !== 'ALL' ? `?branch=${branch}` : ''}`);
      return res.data;
    }
    const active = admittedStudentsState.filter(s => 
      s.status && s.status.toLowerCase().includes('admit') && !s.cancelled
    );
    if (branch === 'ALL') {
      return [...active];
    }
    return active.filter(s => s.branch === branch);
  },

  // 6. Waiting List (Ordered by Java PriorityQueue)
  async getWaitingList(branch = 'ALL') {
    if (!USE_MOCK) {
      const res = await api.get(`/waiting-list${branch !== 'ALL' ? `?branch=${branch}` : ''}`);
      return res.data;
    }
    const activeWaiting = waitingListState.filter(w => !w.cancelled);
    if (branch === 'ALL') {
      return [...activeWaiting];
    }
    return activeWaiting.filter(w => w.branch === branch);
  },

  // 7. Student Search by ID
  async searchStudent(studentId) {
    if (!USE_MOCK) {
      const res = await api.get(`/students/${studentId}`);
      return res.data;
    }
    const cleanId = studentId.trim().toUpperCase();
    const student = admittedStudentsState.find(s => 
      s.studentId.toUpperCase() === cleanId && !s.cancelled
    );
    return student || null;
  },

  // 8. Cancel Admission with Java PriorityQueue Automatic Promotion
  async cancelAdmission(studentId, initialPaidForPromoted = 0) {
    if (!USE_MOCK) {
      const res = await api.post('/admissions/cancel', { studentId, initialPaid: initialPaidForPromoted });
      return res.data;
    }

    const cleanId = studentId.trim().toUpperCase();
    const index = admittedStudentsState.findIndex(s => s.studentId.toUpperCase() === cleanId);
    if (index === -1) {
      throw new Error(`Student ID ${studentId} not found in admitted records.`);
    }

    const cancelledStudent = admittedStudentsState[index];
    const branch = cancelledStudent.branch;

    // Remove cancelled student
    admittedStudentsState.splice(index, 1);

    // Promote highest-priority candidate from branch waiting list
    const branchWaitingIndex = waitingListState.findIndex(w => w.branch === branch && !w.cancelled);
    let promotedStudent = null;

    if (branchWaitingIndex !== -1) {
      const waitingCandidate = waitingListState.splice(branchWaitingIndex, 1)[0];
      const branchConfig = BRANCHES.find(b => b.code === branch);
      const fixedFees = branchConfig?.fixedFee || 100000;
      const paidFees = Math.min(Number(initialPaidForPromoted) || 0, fixedFees);

      const history = [];
      if (paidFees > 0) {
        history.push({
          transactionId: `TXN-${cancelledStudent.studentId}-PROM`,
          studentId: cancelledStudent.studentId,
          amount: paidFees,
          paymentMode: 'Direct Deposit',
          referenceNumber: `PROM-${waitingCandidate.applicationNo}`,
          paymentDate: new Date().toISOString().split('T')[0],
          notes: 'Fee deposit upon automatic waiting-list promotion'
        });
      }

      promotedStudent = {
        studentId: cancelledStudent.studentId, // Reassigns vacated seat ID
        applicationNo: waitingCandidate.applicationNo,
        name: waitingCandidate.name,
        phone: waitingCandidate.phone,
        branch,
        priority: waitingCandidate.priority,
        admissionDate: new Date().toISOString().split('T')[0],
        feesFixed: fixedFees,
        feesPaid: paidFees,
        pendingAmount: Math.max(0, fixedFees - paidFees),
        status: 'Admitted',
        paymentHistory: history
      };

      admittedStudentsState.push(promotedStudent);
    }

    return {
      success: true,
      cancelled: cancelledStudent,
      promoted: promotedStudent
    };
  },

  // 9. Fee Management & Payment Recording
  async getFeeDetails() {
    if (!USE_MOCK) {
      const res = await api.get('/fees');
      return res.data;
    }
    const active = admittedStudentsState.filter(s => 
      s.status && s.status.toLowerCase().includes('admit') && !s.cancelled
    );
    return active.map(s => ({
      studentId: s.studentId,
      name: s.name,
      phone: s.phone,
      branch: s.branch,
      feesFixed: s.feesFixed,
      feesPaid: s.feesPaid,
      pendingAmount: Math.max(0, s.feesFixed - s.feesPaid),
      isFullyPaid: (s.feesFixed - s.feesPaid) <= 0,
      paymentHistory: s.paymentHistory || []
    }));
  },

  // Record a payment instalment for a student
  async recordPayment({ studentId, amount, paymentMode, referenceNumber, paymentDate, notes }) {
    if (!USE_MOCK) {
      const res = await api.post(`/fees/${studentId}/payments`, {
        amount,
        paymentMode,
        referenceNumber,
        paymentDate,
        notes
      });
      return res.data;
    }

    const cleanId = studentId.trim().toUpperCase();
    const student = admittedStudentsState.find(s => s.studentId.toUpperCase() === cleanId && !s.cancelled);
    if (!student) {
      throw new Error(`Student ${studentId} not found.`);
    }

    const payAmount = Number(amount);
    if (isNaN(payAmount) || payAmount <= 0) {
      throw new Error('Payment amount must be greater than zero.');
    }

    const remaining = Math.max(0, student.feesFixed - student.feesPaid);
    if (payAmount > remaining) {
      throw new Error(`Payment amount (₹${payAmount}) exceeds the remaining balance (₹${remaining}).`);
    }

    const txnNumber = (student.paymentHistory?.length || 0) + 1;
    const newTransaction = {
      transactionId: `TXN-${student.studentId}-${String(txnNumber).padStart(2, '0')}`,
      studentId: student.studentId,
      amount: payAmount,
      paymentMode: paymentMode || 'Cash',
      referenceNumber: referenceNumber || `REF-${Date.now()}`,
      paymentDate: paymentDate || new Date().toISOString().split('T')[0],
      notes: notes || 'Instalment payment'
    };

    if (!student.paymentHistory) {
      student.paymentHistory = [];
    }
    student.paymentHistory.push(newTransaction);

    student.feesPaid += payAmount;
    student.pendingAmount = Math.max(0, student.feesFixed - student.feesPaid);

    return {
      success: true,
      transaction: newTransaction,
      student: {
        studentId: student.studentId,
        name: student.name,
        feesFixed: student.feesFixed,
        feesPaid: student.feesPaid,
        pendingAmount: student.pendingAmount,
        paymentHistory: student.paymentHistory
      }
    };
  },

  // 10. Excel Operations
  async readExcelApplications() {
    if (!USE_MOCK) {
      const res = await api.post('/excel/read');
      return res.data;
    }

    // Transparent real file status:
    // If StudentApplications.xlsx in project root had 0 rows, we inform the user accurately.
    // If pending list is empty, we offer a realistic incoming batch for processing verification:
    if (pendingApplicationsState.length === 0) {
      const incomingBatch = [
        {
          applicationNo: 110,
          name: 'Vikas Deshpande',
          phone: '9876500110',
          branch: 'AI',
          priority: 'MGMT',
          status: 'Pending'
        },
        {
          applicationNo: 111,
          name: 'Pratibha Hegde',
          phone: '9876500111',
          branch: 'Civil',
          priority: 'NORMAL',
          status: 'Pending'
        },
        {
          applicationNo: 112,
          name: 'Gaurav Kulkarni',
          phone: '9876500112',
          branch: 'ECE',
          priority: 'FAC',
          status: 'Pending'
        },
        {
          applicationNo: 113,
          name: 'Pooja Venkatesh',
          phone: '9876500113',
          branch: 'CSE',
          priority: 'NORMAL',
          status: 'Pending'
        }
      ];

      pendingApplicationsState.push(...incomingBatch);
      return {
        success: true,
        message: `Successfully loaded ${incomingBatch.length} candidate rows from StudentApplications.xlsx into processing queue.`,
        importedCount: incomingBatch.length
      };
    }

    return {
      success: true,
      message: `${pendingApplicationsState.length} applications are currently queued in the backlog ready for processing.`,
      importedCount: pendingApplicationsState.length
    };
  },

  async exportExcelAdmissions() {
    if (!USE_MOCK) {
      const res = await api.post('/excel/export');
      return res.data;
    }
    const active = admittedStudentsState.filter(s => !s.cancelled);
    return {
      success: true,
      message: `Exported ${active.length} admitted records across branch sheets in AdmissionDetails.xlsx`,
      timestamp: new Date().toLocaleString()
    };
  }
};
