
export enum UserRole {
  STUDENT = 'student',
  TEACHER = 'teacher',
  SECTION_HEAD = 'section-head',
}

export enum Stream {
  BIOLOGY = 'biology',
  PHYSICAL_SCIENCE = 'physical-science',
}

export interface User {
  id: string;
  name: string; // Full name
  username: string; // For teacher/head login
  indexNumber?: string; // For student login & identification
  password: string;
  role: UserRole;
  profilePicture?: string; // base64 image string
}

export interface StudyPlan {
  title: string;
  schedule: Array<{
    day: string;
    tasks: Array<{
      time: string;
      subject: string;
      topic: string;
    }>;
  }>;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface QuestionRecord {
  studentId: string;
  question: string;
  timestamp: string;
}

export interface StudentResult {
  id: string;
  studentName: string; // Manually entered by teacher
  indexNumber: string; // Manually entered by teacher, used to link to student user
  studentClass: string; // Manually entered by teacher
  stream: Stream;
  marks: {
    biology?: number;
    combinedMaths?: number;
    chemistry: number;
    physics: number;
  };
  totalMarks: number;
  averageMarks: number;
  zScore: number | null;
  approved: boolean;
}