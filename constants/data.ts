// ─── Types ───────────────────────────────────────────────────────────────────

export type Status = 'Active' | 'Inactive' | 'Pending';

export interface Center {
  id: string;
  name: string;
  location: string;
  status: Status;
  capacity: number;
  feePerMonth: number; // default fee (LKR) — can be overridden per grade
}

export interface Grade {
  id: string;
  centerId: string;
  name: string;
  level: number;
}

export interface AttendanceRecord {
  date: string; // ISO date string e.g. "2025-01-15"
  present: boolean;
}

export interface PaymentRecord {
  date: string; // ISO date string — represents the month's payment date
  status: boolean; // true = paid
  amount?: number;  // optional: actual amount paid
}

export interface TestRecord {
  testId: string;   // links to a CenterTest
  title: string;
  marks: string;    // e.g. "88/100"
  grade: string;    // letter grade e.g. "A"
}

/** A test defined at the center level — all grades in that center can use it */
export interface CenterTest {
  id: string;
  centerId: string;
  gradeId?: string;  // if set, only for this grade; if undefined, for all grades
  title: string;
  totalMarks: number;
  date: string;      // ISO date
}

export interface Student {
  id: string;
  studentNo?: string;
  name: string;
  centerId: string;
  gradeId: string;
  enrolled: string;
  status: Status;
  grade: string; // letter grade
  phone?: string;
  email?: string;
  address?: string;
  dob?: string;
  whatsappNumber?: string;
  parentContactNumber?: string;
  attendance: AttendanceRecord[];
  payment: PaymentRecord[];
  tests: TestRecord[];
}

// ─── Centers ─────────────────────────────────────────────────────────────────

export const CENTERS: Center[] = [
  { id: 'c1', name: 'Downtown Center',     location: 'Main St, Block 5',     status: 'Active',  capacity: 400, feePerMonth: 2500 },
  { id: 'c2', name: 'Westside Academy',    location: 'West Ave, Block 2',    status: 'Active',  capacity: 250, feePerMonth: 2000 },
  { id: 'c3', name: 'Northgate Branch',    location: 'North Rd, Block 9',    status: 'Active',  capacity: 200, feePerMonth: 1800 },
  { id: 'c4', name: 'Eastview Hub',        location: 'East Blvd, Block 3',   status: 'Pending', capacity: 150, feePerMonth: 1500 },
  { id: 'c5', name: 'Southpark Institute', location: 'South Lane, Block 7',  status: 'Active',  capacity: 300, feePerMonth: 2200 },
  { id: 'c6', name: 'Central Learning',    location: 'City Center, Block 1', status: 'Active',  capacity: 200, feePerMonth: 2000 },
];

// ─── Grades ──────────────────────────────────────────────────────────────────

export const GRADES: Grade[] = [
  { id: 'g1',  centerId: 'c1', name: 'Grade 1', level: 1 },
  { id: 'g2',  centerId: 'c1', name: 'Grade 2', level: 2 },
  { id: 'g3',  centerId: 'c1', name: 'Grade 3', level: 3 },
  { id: 'g4',  centerId: 'c2', name: 'Grade 1', level: 1 },
  { id: 'g5',  centerId: 'c2', name: 'Grade 2', level: 2 },
  { id: 'g6',  centerId: 'c3', name: 'Grade 1', level: 1 },
  { id: 'g7',  centerId: 'c3', name: 'Grade 2', level: 2 },
  { id: 'g8',  centerId: 'c3', name: 'Grade 3', level: 3 },
  { id: 'g9',  centerId: 'c4', name: 'Grade 1', level: 1 },
  { id: 'g10', centerId: 'c5', name: 'Grade 1', level: 1 },
  { id: 'g11', centerId: 'c5', name: 'Grade 2', level: 2 },
  { id: 'g12', centerId: 'c5', name: 'Grade 3', level: 3 },
  { id: 'g13', centerId: 'c5', name: 'Grade 4', level: 4 },
  { id: 'g14', centerId: 'c6', name: 'Grade 1', level: 1 },
  { id: 'g15', centerId: 'c6', name: 'Grade 2', level: 2 },
];

// ─── Helper: generate attendance for a student ────────────────────────────────

function genAttendance(year: number, month: number, presentDays: number[]): AttendanceRecord[] {
  const daysInMonth = new Date(year, month, 0).getDate();
  const records: AttendanceRecord[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dow = new Date(year, month - 1, d).getDay();
    if (dow === 0 || dow === 6) continue; // skip weekends
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    records.push({ date: dateStr, present: presentDays.includes(d) });
  }
  return records;
}

function genPayments(months: { year: number; month: number; paid: boolean }[]): PaymentRecord[] {
  return months.map(m => ({
    date: `${m.year}-${String(m.month).padStart(2, '0')}-01`,
    status: m.paid,
  }));
}

// ─── Students ────────────────────────────────────────────────────────────────

export const STUDENTS: Student[] = [
  {
    id: 's1', studentNo: 'STU-001', name: 'Sarah Johnson',
    centerId: 'c1', gradeId: 'g1', enrolled: 'Jan 12, 2025', status: 'Active', grade: 'A',
    phone: '+1 555-001-0001', email: 'sarah.j@scm.edu', address: '12 Oak St, Downtown',
    dob: 'Mar 5, 2015', whatsappNumber: '+1 555-001-0001', parentContactNumber: '+1 555-001-0099',
    attendance: [
      ...genAttendance(2025, 1, [2,3,6,7,8,9,10,13,14,15,16,17,20,21,22,23,24,27,28,29,30,31]),
      ...genAttendance(2025, 2, [3,4,5,6,7,10,11,12,13,14,18,19,20,21,24,25,26,27,28]),
    ],
    payment: genPayments([
      { year: 2024, month: 11, paid: true },
      { year: 2024, month: 12, paid: true },
      { year: 2025, month: 1,  paid: true },
      { year: 2025, month: 2,  paid: false },
    ]),
    tests: [
      { testId: 'ct1', title: 'Mid-Term Math', marks: '88/100', grade: 'A' },
      { testId: 'ct2', title: 'Science Quiz', marks: '42/50', grade: 'A+' },
      { testId: 'ct2', title: 'English Essay', marks: '76/100', grade: 'B+' },
    ],
  },
  {
    id: 's2', studentNo: 'STU-002', name: 'Alex Kim',
    centerId: 'c2', gradeId: 'g4', enrolled: 'Feb 3, 2025', status: 'Active', grade: 'B+',
    phone: '+1 555-002-0002', email: 'alex.k@scm.edu', address: '34 Pine Ave, Westside',
    dob: 'Jul 18, 2014', whatsappNumber: '+1 555-002-0002', parentContactNumber: '+1 555-002-0099',
    attendance: [
      ...genAttendance(2025, 1, [2,3,6,8,9,10,13,15,16,17,20,22,23,24,27,29,30,31]),
      ...genAttendance(2025, 2, [3,4,5,7,10,11,12,14,18,19,20,24,25,26,28]),
    ],
    payment: genPayments([
      { year: 2024, month: 12, paid: true },
      { year: 2025, month: 1,  paid: true },
      { year: 2025, month: 2,  paid: true },
    ]),
    tests: [
      { testId: 'ct5', title: 'Mid-Term Math', marks: '74/100', grade: 'B+' },
      { testId: 'ct6', title: 'Science Quiz', marks: '38/50', grade: 'B' },
    ],
  },
  {
    id: 's3', studentNo: 'STU-003', name: 'Maria Garcia',
    centerId: 'c3', gradeId: 'g6', enrolled: 'Dec 20, 2024', status: 'Active', grade: 'A+',
    phone: '+1 555-003-0003', email: 'maria.g@scm.edu', address: '56 Elm Rd, Northgate',
    dob: 'Jan 22, 2015', whatsappNumber: '+1 555-003-0003', parentContactNumber: '+1 555-003-0099',
    attendance: [
      ...genAttendance(2025, 1, [2,3,6,7,8,9,10,13,14,15,16,17,20,21,22,23,24,27,28,29,30,31]),
      ...genAttendance(2025, 2, [3,4,5,6,7,10,11,12,13,14,18,19,20,21,24,25,26,27,28]),
    ],
    payment: genPayments([
      { year: 2024, month: 12, paid: true },
      { year: 2025, month: 1,  paid: true },
      { year: 2025, month: 2,  paid: true },
    ]),
    tests: [
      { testId: 'ct8', title: 'Mid-Term Math', marks: '96/100', grade: 'A+' },
      { testId: 'ct8', title: 'Science Quiz', marks: '49/50', grade: 'A+' },
    ],
  },
  {
    id: 's4', studentNo: 'STU-004', name: 'James Wilson',
    centerId: 'c1', gradeId: 'g2', enrolled: 'Mar 1, 2025', status: 'Inactive', grade: 'C',
    phone: '+1 555-004-0004', email: 'james.w@scm.edu', address: '78 Maple Blvd, Downtown',
    dob: 'Sep 9, 2013', whatsappNumber: '+1 555-004-0004', parentContactNumber: '+1 555-004-0099',
    attendance: [
      ...genAttendance(2025, 1, [2,6,9,13,16,20,23,27,30]),
      ...genAttendance(2025, 2, [3,7,11,14,18,21,25,28]),
    ],
    payment: genPayments([
      { year: 2025, month: 1, paid: false },
      { year: 2025, month: 2, paid: false },
    ]),
    tests: [
      { testId: 'ct3', title: 'Mid-Term Math', marks: '52/100', grade: 'C' },
    ],
  },
  {
    id: 's5', studentNo: 'STU-005', name: 'Priya Patel',
    centerId: 'c5', gradeId: 'g10', enrolled: 'Nov 15, 2024', status: 'Active', grade: 'A',
    phone: '+1 555-005-0005', email: 'priya.p@scm.edu', address: '90 Cedar Lane, Southpark',
    dob: 'Apr 30, 2015', whatsappNumber: '+1 555-005-0005', parentContactNumber: '+1 555-005-0099',
    attendance: [
      ...genAttendance(2025, 1, [2,3,6,7,8,9,10,13,14,15,16,17,20,21,22,23,24,27,28,29,30,31]),
      ...genAttendance(2025, 2, [3,4,5,6,7,10,11,12,13,14,18,19,20,21,24,25,26,27,28]),
    ],
    payment: genPayments([
      { year: 2024, month: 11, paid: true },
      { year: 2024, month: 12, paid: true },
      { year: 2025, month: 1,  paid: true },
      { year: 2025, month: 2,  paid: true },
    ]),
    tests: [
      { testId: 'ct11', title: 'Mid-Term Math', marks: '91/100', grade: 'A' },
      { testId: 'ct12', title: 'Science Quiz', marks: '46/50', grade: 'A+' },
    ],
  },
  {
    id: 's6', studentNo: 'STU-006', name: 'Liam Chen',
    centerId: 'c6', gradeId: 'g14', enrolled: 'Jan 28, 2025', status: 'Active', grade: 'B',
    phone: '+1 555-006-0006', email: 'liam.c@scm.edu', address: '11 Birch St, Central',
    dob: 'Dec 12, 2014', whatsappNumber: '+1 555-006-0006', parentContactNumber: '+1 555-006-0099',
    attendance: [
      ...genAttendance(2025, 1, [2,3,7,8,9,10,13,14,15,16,20,21,22,23,27,28,29,30]),
      ...genAttendance(2025, 2, [3,4,5,7,10,11,12,14,18,19,20,24,25,26,28]),
    ],
    payment: genPayments([
      { year: 2025, month: 1, paid: true },
      { year: 2025, month: 2, paid: false },
    ]),
    tests: [
      { testId: 'ct14', title: 'Mid-Term Math', marks: '78/100', grade: 'B' },
    ],
  },
  {
    id: 's7', studentNo: 'STU-007', name: 'Olivia Brown',
    centerId: 'c4', gradeId: 'g9', enrolled: 'Feb 14, 2025', status: 'Inactive', grade: 'B-',
    phone: '+1 555-007-0007', email: 'olivia.b@scm.edu', address: '22 Walnut Ave, Eastview',
    dob: 'Feb 28, 2015', whatsappNumber: '+1 555-007-0007', parentContactNumber: '+1 555-007-0099',
    attendance: [
      ...genAttendance(2025, 1, [2,6,9,13,16,20,23,27]),
      ...genAttendance(2025, 2, [3,7,11,14,18,21,25]),
    ],
    payment: genPayments([
      { year: 2025, month: 1, paid: false },
      { year: 2025, month: 2, paid: false },
    ]),
    tests: [
      { testId: 'ct10', title: 'Mid-Term Math', marks: '68/100', grade: 'B-' },
    ],
  },
  {
    id: 's8', studentNo: 'STU-008', name: 'Noah Davis',
    centerId: 'c2', gradeId: 'g5', enrolled: 'Mar 5, 2025', status: 'Active', grade: 'A-',
    phone: '+1 555-008-0008', email: 'noah.d@scm.edu', address: '33 Spruce Rd, Westside',
    dob: 'Aug 7, 2014', whatsappNumber: '+1 555-008-0008', parentContactNumber: '+1 555-008-0099',
    attendance: [
      ...genAttendance(2025, 1, [2,3,6,7,8,9,10,13,14,15,16,17,20,21,22,23,24,27,28,29,30,31]),
      ...genAttendance(2025, 2, [3,4,5,6,7,10,11,12,13,14,18,19,20,21,24,25,26,27,28]),
    ],
    payment: genPayments([
      { year: 2025, month: 1, paid: true },
      { year: 2025, month: 2, paid: true },
    ]),
    tests: [
      { testId: 'ct7', title: 'Mid-Term Math', marks: '85/100', grade: 'A-' },
      { testId: 'ct7', title: 'Science Quiz', marks: '44/50', grade: 'A' },
    ],
  },
  {
    id: 's9', studentNo: 'STU-009', name: 'Emma Wilson',
    centerId: 'c1', gradeId: 'g3', enrolled: 'Jan 5, 2025', status: 'Active', grade: 'B+',
    phone: '+1 555-009-0009', email: 'emma.w@scm.edu', address: '44 Ash St, Downtown',
    dob: 'Jun 15, 2015', whatsappNumber: '+1 555-009-0009', parentContactNumber: '+1 555-009-0099',
    attendance: [
      ...genAttendance(2025, 1, [2,3,6,7,8,9,13,14,15,16,17,20,21,22,23,24,27,28,29,30,31]),
      ...genAttendance(2025, 2, [3,4,5,6,10,11,12,13,14,18,19,20,21,24,25,26,27,28]),
    ],
    payment: genPayments([
      { year: 2025, month: 1, paid: true },
      { year: 2025, month: 2, paid: true },
    ]),
    tests: [
      { testId: 'ct4', title: 'Mid-Term Math', marks: '80/100', grade: 'B+' },
    ],
  },
  {
    id: 's10', studentNo: 'STU-010', name: 'Ethan Lee',
    centerId: 'c3', gradeId: 'g7', enrolled: 'Feb 20, 2025', status: 'Active', grade: 'A',
    phone: '+1 555-010-0010', email: 'ethan.l@scm.edu', address: '55 Poplar Rd, Northgate',
    dob: 'Nov 3, 2014', whatsappNumber: '+1 555-010-0010', parentContactNumber: '+1 555-010-0099',
    attendance: [
      ...genAttendance(2025, 1, [2,3,6,7,8,9,10,13,14,15,16,17,20,21,22,23,24,27,28,29,30,31]),
      ...genAttendance(2025, 2, [3,4,5,6,7,10,11,12,13,14,18,19,20,21,24,25,26,27,28]),
    ],
    payment: genPayments([
      { year: 2025, month: 1, paid: true },
      { year: 2025, month: 2, paid: true },
    ]),
    tests: [
      { testId: 'ct9', title: 'Mid-Term Math', marks: '90/100', grade: 'A' },
    ],
  },
  {
    id: 's11', studentNo: 'STU-011', name: 'Ava Martinez',
    centerId: 'c5', gradeId: 'g11', enrolled: 'Dec 10, 2024', status: 'Active', grade: 'A+',
    phone: '+1 555-011-0011', email: 'ava.m@scm.edu', address: '66 Willow Lane, Southpark',
    dob: 'Mar 19, 2015', whatsappNumber: '+1 555-011-0011', parentContactNumber: '+1 555-011-0099',
    attendance: [
      ...genAttendance(2025, 1, [2,3,6,7,8,9,10,13,14,15,16,17,20,21,22,23,24,27,28,29,30,31]),
      ...genAttendance(2025, 2, [3,4,5,6,7,10,11,12,13,14,18,19,20,21,24,25,26,27,28]),
    ],
    payment: genPayments([
      { year: 2024, month: 12, paid: true },
      { year: 2025, month: 1,  paid: true },
      { year: 2025, month: 2,  paid: true },
    ]),
    tests: [
      { testId: 'ct13', title: 'Mid-Term Math', marks: '98/100', grade: 'A+' },
    ],
  },
  {
    id: 's12', studentNo: 'STU-012', name: 'Lucas Taylor',
    centerId: 'c6', gradeId: 'g15', enrolled: 'Mar 12, 2025', status: 'Active', grade: 'B',
    phone: '+1 555-012-0012', email: 'lucas.t@scm.edu', address: '77 Chestnut Blvd, Central',
    dob: 'Oct 25, 2014', whatsappNumber: '+1 555-012-0012', parentContactNumber: '+1 555-012-0099',
    attendance: [
      ...genAttendance(2025, 1, [2,3,6,7,8,9,10,13,14,15,16,17,20,21,22,23,24,27,28,29,30,31]),
      ...genAttendance(2025, 2, [3,4,5,6,7,10,11,12,13,14,18,19,20,21,24,25,26,27,28]),
    ],
    payment: genPayments([
      { year: 2025, month: 1, paid: true },
      { year: 2025, month: 2, paid: true },
    ]),
    tests: [
      { testId: 'ct15', title: 'Mid-Term Math', marks: '79/100', grade: 'B' },
    ],
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function getCenterById(id: string): Center | undefined {
  return CENTERS.find(c => c.id === id);
}

export function getGradeById(id: string): Grade | undefined {
  return GRADES.find(g => g.id === id);
}

export function getStudentById(id: string): Student | undefined {
  return STUDENTS.find(s => s.id === id);
}

export function getGradesByCenterId(centerId: string): Grade[] {
  return GRADES.filter(g => g.centerId === centerId);
}

export function getStudentsByGradeId(gradeId: string): Student[] {
  return STUDENTS.filter(s => s.gradeId === gradeId);
}

export function getStudentsByCenterId(centerId: string): Student[] {
  return STUDENTS.filter(s => s.centerId === centerId);
}

export function getStudentCount(centerId: string): number {
  return STUDENTS.filter(s => s.centerId === centerId).length;
}

/** Returns fee for a student's center */
export function getStudentFee(student: Student): number {
  const center = getCenterById(student.centerId);
  return center?.feePerMonth ?? 0;
}

/** Returns payment record for a specific month/year */
export function getStudentPaymentForMonth(
  student: Student,
  year: number,
  month: number
): PaymentRecord | undefined {
  const key = `${year}-${String(month).padStart(2, '0')}`;
  return student.payment.find(p => p.date.startsWith(key));
}

/** Total earned in a given month across all students */
export function getMonthlyEarnings(year: number, month: number): number {
  const key = `${year}-${String(month).padStart(2, '0')}`;
  let total = 0;
  for (const student of STUDENTS) {
    const payment = student.payment.find(p => p.date.startsWith(key));
    if (payment?.status) {
      total += getStudentFee(student);
    }
  }
  return total;
}

/** Expected earnings in a given month (all active students) */
export function getMonthlyExpected(year: number, month: number): number {
  const key = `${year}-${String(month).padStart(2, '0')}`;
  let total = 0;
  for (const student of STUDENTS) {
    if (student.payment.some(p => p.date.startsWith(key))) {
      total += getStudentFee(student);
    }
  }
  return total;
}

/** Earnings for each month of a year: returns array of { month, earned, expected } */
export function getYearlyBreakdown(year: number): { month: number; label: string; earned: number; expected: number }[] {
  const MONTH_LABELS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    label: MONTH_LABELS[i],
    earned: getMonthlyEarnings(year, i + 1),
    expected: getMonthlyExpected(year, i + 1),
  }));
}

/** Count present days for a student in a given month */
export function getAttendanceStats(student: Student, year: number, month: number) {
  const key = `${year}-${String(month).padStart(2, '0')}`;
  const records = student.attendance.filter(a => a.date.startsWith(key));
  const present = records.filter(a => a.present).length;
  const total = records.length;
  return { present, absent: total - present, total };
}

export const AVATAR_COLORS = ['#5B5FEF', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

export const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
];

// ─── Per-Grade Fee Overrides ─────────────────────────────────────────────────
// Maps gradeId → monthly fee (LKR). Falls back to center's feePerMonth if not set.

export const GRADE_FEES: Record<string, number> = {
  'g1': 2500, 'g2': 2800, 'g3': 3000,
  'g4': 2000, 'g5': 2200,
  'g6': 1800, 'g7': 2000, 'g8': 2200,
  'g9': 1500,
  'g10': 2200, 'g11': 2400, 'g12': 2600, 'g13': 2800,
  'g14': 2000, 'g15': 2200,
};

/** Get fee for a specific grade (falls back to center fee) */
export function getGradeFee(gradeId: string, centerId: string): number {
  if (GRADE_FEES[gradeId] !== undefined) return GRADE_FEES[gradeId];
  const center = getCenterById(centerId);
  return center?.feePerMonth ?? 0;
}

/** Update fee for a grade */
export function setGradeFee(gradeId: string, fee: number): void {
  GRADE_FEES[gradeId] = fee;
}

// ─── Center-Level Tests ───────────────────────────────────────────────────────

export const CENTER_TESTS: CenterTest[] = [
  { id: 'ct1', centerId: 'c1', gradeId: 'g1', title: 'Mid-Term Math',   totalMarks: 100, date: '2025-01-20' },
  { id: 'ct2', centerId: 'c1', gradeId: 'g1', title: 'Science Quiz',    totalMarks: 50,  date: '2025-01-28' },
  { id: 'ct3', centerId: 'c1', gradeId: 'g2', title: 'Mid-Term Math',   totalMarks: 100, date: '2025-01-20' },
  { id: 'ct4', centerId: 'c1', gradeId: 'g3', title: 'Mid-Term Math',   totalMarks: 100, date: '2025-01-20' },
  { id: 'ct5', centerId: 'c2', gradeId: 'g4', title: 'Mid-Term Math',   totalMarks: 100, date: '2025-01-20' },
  { id: 'ct6', centerId: 'c2', gradeId: 'g4', title: 'Science Quiz',    totalMarks: 50,  date: '2025-01-28' },
  { id: 'ct7', centerId: 'c2', gradeId: 'g5', title: 'Mid-Term Math',   totalMarks: 100, date: '2025-01-20' },
  { id: 'ct8', centerId: 'c3', gradeId: 'g6', title: 'Mid-Term Math',   totalMarks: 100, date: '2025-01-20' },
  { id: 'ct9', centerId: 'c3', gradeId: 'g7', title: 'Mid-Term Math',   totalMarks: 100, date: '2025-01-20' },
  { id: 'ct10',centerId: 'c4', gradeId: 'g9', title: 'Mid-Term Math',   totalMarks: 100, date: '2025-01-20' },
  { id: 'ct11',centerId: 'c5', gradeId: 'g10',title: 'Mid-Term Math',   totalMarks: 100, date: '2025-01-20' },
  { id: 'ct12',centerId: 'c5', gradeId: 'g10',title: 'Science Quiz',    totalMarks: 50,  date: '2025-01-28' },
  { id: 'ct13',centerId: 'c5', gradeId: 'g11',title: 'Mid-Term Math',   totalMarks: 100, date: '2025-01-20' },
  { id: 'ct14',centerId: 'c6', gradeId: 'g14',title: 'Mid-Term Math',   totalMarks: 100, date: '2025-01-20' },
  { id: 'ct15',centerId: 'c6', gradeId: 'g15',title: 'Mid-Term Math',   totalMarks: 100, date: '2025-01-20' },
];

/** Get tests for a specific center (optionally filtered by grade) */
export function getTestsForCenter(centerId: string, gradeId?: string): CenterTest[] {
  return CENTER_TESTS.filter(t =>
    t.centerId === centerId && (gradeId === undefined || t.gradeId === gradeId || t.gradeId === undefined)
  );
}

/** Get tests applicable to a student (by their centerId + gradeId) */
export function getTestsForStudent(student: Student): CenterTest[] {
  return CENTER_TESTS.filter(t =>
    t.centerId === student.centerId &&
    (t.gradeId === undefined || t.gradeId === student.gradeId)
  );
}

/** Add a new test to a center */
export function addCenterTest(test: Omit<CenterTest, 'id'>): CenterTest {
  const newTest: CenterTest = { ...test, id: `ct${Date.now()}` };
  CENTER_TESTS.push(newTest);
  return newTest;
}

/** Remove a test from a center */
export function removeCenterTest(testId: string): void {
  const idx = CENTER_TESTS.findIndex(t => t.id === testId);
  if (idx !== -1) CENTER_TESTS.splice(idx, 1);
}

/** Update an existing center test */
export function updateCenterTest(testId: string, updates: Partial<Omit<CenterTest,'id'>>): void {
  const t = CENTER_TESTS.find(t => t.id === testId);
  if (t) Object.assign(t, updates);
}
