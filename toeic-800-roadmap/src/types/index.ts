export interface StudyRecord {
  id: string;
  date: string; // YYYY-MM-DD
  durationMinutes: number;
  completedMenuItems: string[];
  memo: string;
  weakness: string;
  tomorrow: string;
  rating: number; // 1-5
}

export interface WeeklyReview {
  id: string;
  weekStart: string; // YYYY-MM-DD (Monday)
  actualHours: number;
  vocabulary: string;
  listening: string;
  part5: string;
  shortReading: string;
  officialBook: string;
  achievements: string;
  challenges: string;
  nextWeekFocus: string;
}

export interface ScoreRecord {
  id: string;
  date: string; // YYYY-MM-DD
  listening: number;
  reading: number;
  total: number;
  impression: string;
  nextChallenge: string;
}

export interface DailyCheck {
  date: string; // YYYY-MM-DD
  checkedItems: string[];
}

export interface AppSettings {
  nextIPTestDate: string;
  currentScoreEstimate: number;
}

export interface MenuItem {
  id: string;
  time: string;
  duration: number; // minutes
  content: string;
  purpose: string;
}

export type DayType = 'weekday' | 'saturday' | 'sunday';

export interface AppData {
  studyRecords: StudyRecord[];
  weeklyReviews: WeeklyReview[];
  scoreRecords: ScoreRecord[];
  dailyChecks: DailyCheck[];
  settings: AppSettings;
}
