export interface Student {
  id: string; // from firebase auth/users or generated
  name: string;
  fatherName: string;
  className: string;
  mobileNumber: string;
  address: string;
  admissionDate: string;
}

export interface FeeRecord {
  totalFees: number;
  paidFees: number;
  remainingFees: number;
  lastPaymentDate?: string;
}

export interface Notice {
  id: string;
  title: string;
  description: string;
  date: string;
}

export interface AttendanceRecord {
  status: 'Present' | 'Absent';
}
