
export enum AppMode {
  LOGIN = 'LOGIN',
  DASHBOARD = 'DASHBOARD'
}

export enum Feature {
  CHAT = 'CHAT',
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  PPT = 'PPT',
  CORRECTOR = 'CORRECTOR'
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  attachment?: {
    name: string;
    mimeType: string;
    data: string; // Base64
  };
  timestamp: number;
}

export interface User {
  email: string;
  name: string;
}

export interface SlideData {
  title: string;
  content: string[];
  notes: string;
}

export interface CorrectionResult {
  original: string;
  corrected: string;
  explanation: string;
  grade?: string;
}

// --- New Types for Pipeline Corrector ---

export interface StudentSubmission {
  id: string;
  fileName: string;
  studentName: string;
  className: string;
  score: number; // 0-100
  feedback: string;
  corrections: string; // Specific points
  status: 'PROCESSING' | 'COMPLETED' | 'ERROR';
  timestamp: number;
}

export interface CorrectionPipeline {
  id: string;
  topic: string;
  referenceFile?: {
    name: string;
    data: string; // Base64
    mimeType: string;
  };
  submissions: StudentSubmission[];
  createdAt: number;
}
