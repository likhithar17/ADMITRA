// ISOLATED MOCK DATASET
// Sourced directly from actual backend Excel records in EngineeeringAddmissionSystem
// (AdmissionDetails.xlsx, WaitingList.xlsx, MasterApplications.xlsx, StudentApplications.xlsx)

import dump from '../realDataDump.json';

// Branch configurations matching Java AdmissionManager
export const BRANCHES = [
  { code: 'CSE', name: 'Computer Science & Engineering', capacity: 30, fixedFee: 120000 },
  { code: 'ECE', name: 'Electronics & Communication Engineering', capacity: 30, fixedFee: 110000 },
  { code: 'Civil', name: 'Civil Engineering', capacity: 30, fixedFee: 100000 },
  { code: 'AI', name: 'Artificial Intelligence & Data Science', capacity: 30, fixedFee: 130000 }
];

export const PRIORITY_CONFIG = {
  MGMT: { name: 'MGMT', label: 'Management Quota', level: 1, color: 'purple' },
  FAC: { name: 'FAC', label: 'Faculty / Staff Quota', level: 2, color: 'blue' },
  NORMAL: { name: 'NORMAL', label: 'General Merit', level: 3, color: 'gray' }
};

// Parse admitted students from realDataDump
export function getInitialAdmittedStudents() {
  const students = [];
  const sheets = dump.admissions || {};
  
  Object.keys(sheets).forEach(branch => {
    const rows = sheets[branch] || [];
    // Header is row 0: ['Student ID', 'Application No', 'Student Name', 'Phone Number', 'Priority', 'Admission Date', 'Fees Fixed', 'Fees Paid', 'Pending']
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r || r.length < 5 || !r[0]) continue;
      
      const fixed = parseFloat(r[6]) || (BRANCHES.find(b => b.code === branch)?.fixedFee || 100000);
      const paid = parseFloat(r[7]) || 0;
      const pending = parseFloat(r[8]) !== undefined ? parseFloat(r[8]) : (fixed - paid);
      
      students.push({
        studentId: r[0],
        applicationNo: parseInt(r[1]) || 0,
        name: r[2],
        phone: r[3],
        branch: branch,
        priority: r[4] || 'NORMAL',
        admissionDate: r[5] || '2026-09-05',
        feesFixed: fixed,
        feesPaid: paid,
        pendingAmount: pending,
        status: 'Admitted'
      });
    }
  });
  
  return students;
}

// Parse waiting list from realDataDump
export function getInitialWaitingList() {
  const waiting = [];
  const sheets = dump.waitingList || {};
  
  Object.keys(sheets).forEach(branch => {
    const rows = sheets[branch] || [];
    // Header: ['Application No', 'Student Name', 'Phone Number', 'Priority']
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r || r.length < 4 || !r[1]) continue;
      
      waiting.push({
        applicationNo: parseInt(r[0]) || 0,
        name: r[1],
        phone: r[2],
        branch: branch,
        priority: r[3] || 'NORMAL',
        status: 'Waiting'
      });
    }
  });

  // Sort by Java PriorityQueue logic:
  // 1. Priority level ascending (MGMT:1 < FAC:2 < NORMAL:3)
  // 2. Application number ascending
  return waiting.sort((a, b) => {
    const pA = PRIORITY_CONFIG[a.priority]?.level || 3;
    const pB = PRIORITY_CONFIG[b.priority]?.level || 3;
    if (pA !== pB) return pA - pB;
    return a.applicationNo - b.applicationNo;
  });
}

// Parse master applications (historical log)
export function getInitialMasterApplications() {
  const master = [];
  const rows = dump.masterApplications?.Sheet1 || [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!r || r.length < 5 || !r[0]) continue;
    master.push({
      applicationNo: parseInt(r[0]) || 0,
      name: r[1],
      phone: r[2],
      branch: r[3],
      priority: r[4] || 'NORMAL'
    });
  }
  return master;
}

// Pending incoming applications (simulating unread or newly submitted applications)
export function getInitialPendingApplications() {
  return [
    {
      applicationNo: 104,
      name: 'Rohan Deshmukh',
      phone: '9876500104',
      branch: 'CSE',
      priority: 'MGMT',
      status: 'Pending'
    },
    {
      applicationNo: 105,
      name: 'Meera Kulkarni',
      phone: '9876500105',
      branch: 'AI',
      priority: 'FAC',
      status: 'Pending'
    },
    {
      applicationNo: 106,
      name: 'Siddharth Varma',
      phone: '9876500106',
      branch: 'ECE',
      priority: 'NORMAL',
      status: 'Pending'
    },
    {
      applicationNo: 107,
      name: 'Pooja Venkatesh',
      phone: '9876500107',
      branch: 'Civil',
      priority: 'NORMAL',
      status: 'Pending'
    },
    {
      applicationNo: 108,
      name: 'Varun Somani',
      phone: '9876500108',
      branch: 'AI',
      priority: 'MGMT',
      status: 'Pending'
    }
  ];
}
