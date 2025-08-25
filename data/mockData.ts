

import { User, Role, Evaluation, EvaluationStatus, ApprovalStatus, Competency, LogEntry } from '../types';
import { COMPETENCIES, INITIAL_SCORE } from '../constants';

const createInitialUsers = (): User[] => [
  { id: '1', employeeNumber: 'EMP001', name: 'Alice Johnson', role: Role.EMPLOYEE, managerId: '2' },
  { id: '2', employeeNumber: 'SUP001', name: 'Bob Williams', role: Role.SUPERVISOR, managerId: '3', reports: ['1'] },
  { id: '3', employeeNumber: 'MAN001', name: 'Charlie Brown', role: Role.MANAGER, managerId: '4', reports: ['2'] },
  { id: '4', employeeNumber: 'PM001', name: 'Diana Prince', role: Role.PROGRAM_MANAGER, managerId: '5', reports: ['3'] },
  { id: '5', employeeNumber: 'DIR001', name: 'Ethan Hunt', role: Role.DIRECTOR },
  { id: '6', employeeNumber: 'HR001', name: 'Fiona Glenanne', role: Role.HR_ADMIN },
  { id: '7', employeeNumber: 'EMP002', name: 'George Costanza', role: Role.EMPLOYEE, managerId: '2' },
];

const createInitialEvaluations = (users: User[]): Evaluation[] => {
  const employeeUsers = users.filter(u => u.role === Role.EMPLOYEE || u.role === Role.SUPERVISOR);
  
  return employeeUsers.map(employee => {
    const manager = users.find(u => u.id === employee.managerId);
    const progManager = manager ? users.find(u => u.id === manager.managerId) : undefined;
    const hrAdmin = users.find(u => u.role === Role.HR_ADMIN);

    const initialLogs: LogEntry[] = [
      { id: `log-${employee.id}-1`, date: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString(), competency: Competency.TEAMWORK, level: 4, notes: 'Excellent collaboration on the Q2 project.', isPositive: true, authorId: '2' },
      { id: `log-${employee.id}-2`, date: new Date(Date.now() - 50 * 24 * 60 * 60 * 1000).toISOString(), competency: Competency.ATTENDANCE, level: 2, notes: 'Arrived late to two team meetings this month.', isPositive: false, authorId: '2' },
    ];
    
    const competencyScores = COMPETENCIES.reduce((acc, comp) => {
        acc[comp] = INITIAL_SCORE;
        return acc;
    }, {} as Record<Competency, number>);

    // A simple calculation for demo purposes
    competencyScores[Competency.TEAMWORK] = 3.1;
    competencyScores[Competency.ATTENDANCE] = 2.9;
    const finalScore = Object.values(competencyScores).reduce((a, b) => a + b, 0) / COMPETENCIES.length;


    const approvals = [
        { role: Role.EMPLOYEE, approverId: employee.id, approverName: employee.name, status: ApprovalStatus.PENDING },
        ...(manager ? [{ role: Role.MANAGER, approverId: manager.id, approverName: manager.name, status: ApprovalStatus.PENDING }] : []),
        ...(progManager ? [{ role: Role.PROGRAM_MANAGER, approverId: progManager.id, approverName: progManager.name, status: ApprovalStatus.PENDING }] : []),
        ...(hrAdmin ? [{ role: Role.HR_ADMIN, approverId: hrAdmin.id, approverName: hrAdmin.name, status: ApprovalStatus.PENDING }] : []),
    ];

    return {
      employeeId: employee.id,
      startDate: new Date(Date.now() - 260 * 24 * 60 * 60 * 1000).toISOString(),
      logs: initialLogs,
      status: EvaluationStatus.IN_PROGRESS,
      finalScore: finalScore,
      competencyScores: competencyScores,
      approvals: approvals,
      strengths: 'Good team player with strong collaborative skills.',
      weaknesses: 'Punctuality needs improvement, especially for internal meetings.',
      feedback: 'Overall a solid performance. Focus on time management to reach the next level.'
    };
  });
};

const USERS_KEY = 'intelliRateUsers';
const EVALUATIONS_KEY = 'intelliRateEvaluations';

const initializeData = <T,>(key: string, initialDataFactory: () => T[]): T[] => {
  try {
    const storedData = localStorage.getItem(key);
    if (storedData) {
      return JSON.parse(storedData);
    }
  } catch (e) {
    console.error(`Failed to parse data from localStorage for key "${key}"`, e);
  }

  const initialData = initialDataFactory();
  try {
    localStorage.setItem(key, JSON.stringify(initialData));
  } catch (e) {
    console.error(`Failed to save initial data to localStorage for key "${key}"`, e);
  }
  return initialData;
};

let users: User[] = initializeData(USERS_KEY, createInitialUsers);
let evaluations: Evaluation[] = initializeData(EVALUATIONS_KEY, () => createInitialEvaluations(users));


export const dataProvider = {
  getUsers: (): User[] => users,
  getUserById: (id: string): User | undefined => users.find(u => u.id === id),
  getEvaluations: (): Evaluation[] => evaluations,
  getEvaluationByEmployeeId: (employeeId: string): Evaluation | undefined => evaluations.find(e => e.employeeId === employeeId),
  updateEvaluation: (updatedEval: Evaluation): void => {
    evaluations = evaluations.map(e => e.employeeId === updatedEval.employeeId ? updatedEval : e);
    localStorage.setItem(EVALUATIONS_KEY, JSON.stringify(evaluations));
  },
  addUser: (user: Omit<User, 'id'>): User => {
    const newUser: User = { ...user, id: String(Date.now()) };
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    // Also create a new evaluation for them
    const newEval: Evaluation = {
        employeeId: newUser.id,
        startDate: new Date().toISOString(),
        logs: [],
        status: EvaluationStatus.IN_PROGRESS,
        finalScore: INITIAL_SCORE,
        competencyScores: COMPETENCIES.reduce((acc, comp) => ({ ...acc, [comp]: INITIAL_SCORE }), {} as Record<Competency, number>),
        approvals: [] // Will be populated later
    };
    evaluations.push(newEval);
    localStorage.setItem(EVALUATIONS_KEY, JSON.stringify(evaluations));
    return newUser;
  },
  removeUser: (userId: string): void => {
    users = users.filter(u => u.id !== userId);
    evaluations = evaluations.filter(e => e.employeeId !== userId);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(EVALUATIONS_KEY, JSON.stringify(evaluations));
  }
};