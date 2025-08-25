
export enum Role {
  EMPLOYEE = 'Employee',
  SUPERVISOR = 'Supervisor',
  MANAGER = 'Manager',
  PROGRAM_MANAGER = 'Program Manager',
  DIRECTOR = 'Director',
  HR_ADMIN = 'HR Admin',
}

export interface User {
  id: string;
  employeeNumber: string;
  name: string;
  role: Role;
  managerId?: string;
  reports?: string[];
}

export enum Competency {
  KNOWLEDGE_ROLE = 'Knowledge Specific to Role',
  KNOWLEDGE_COMPANY = 'Knowledge Specific to Company',
  QUALITY_OF_WORK = 'Quality of Work',
  COMMUNICATION = 'Communication',
  ATTITUDE = 'Attitude',
  TEAMWORK = 'Teamwork',
  DEPENDABILITY = 'Dependability',
  ADAPTABILITY = 'Adaptability',
  QUANTITY_OF_WORK = 'Quantity of Work',
  RESPONSIBILITY = 'Responsibility',
  SAFETY_PRACTICES = 'Safety Practices',
  PROBLEM_SOLVING = 'Problem Solving',
  INITIATIVE = 'Initiative',
  ATTENDANCE = 'Attendance',
}

export interface LogEntry {
  id: string;
  date: string;
  competency: Competency;
  level: number;
  notes: string;
  isPositive: boolean;
  authorId: string;
}

export enum ApprovalStatus {
  PENDING = 'Pending',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
}

export interface Approval {
  role: Role;
  approverId: string;
  approverName: string;
  status: ApprovalStatus;
  timestamp?: string;
  rejectionReason?: string;
  signature?: string;
}

export enum EvaluationStatus {
  IN_PROGRESS = 'In Progress',
  PENDING_EMPLOYEE_REVIEW = 'Pending Employee Review',
  PENDING_MANAGER_APPROVAL = 'Pending Manager Approval',
  PENDING_PROGRAM_MANAGER_REVIEW = 'Pending Program Manager Review',
  PENDING_HR_REVIEW = 'Pending HR Review',
  COMPLETED = 'Completed',
  REJECTED = 'Rejected',
}

export interface Evaluation {
  employeeId: string;
  startDate: string;
  logs: LogEntry[];
  status: EvaluationStatus;
  finalScore: number;
  competencyScores: Record<Competency, number>;
  strengths?: string;
  weaknesses?: string;
  feedback?: string;
  approvals: Approval[];
}

export interface CompetencyFramework {
  name: Competency;
  definition: string;
  levels: string[];
}
