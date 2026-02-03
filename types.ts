
export enum Subject {
  MATH = 'Math',
  LANGUAGE = 'Language',
  SCIENCE = 'Science'
}

export interface Challenge {
  question: string;
  subTopic: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  hint: string;
}

export interface UserStats {
  points: number;
  badges: string[];
  level: number;
}

export type GameState = 'HOME' | 'QUIZ' | 'LIVE_CHAT' | 'REWARD' | 'LEVEL_UP';
