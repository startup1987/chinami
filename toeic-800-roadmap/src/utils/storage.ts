import type { AppData, StudyRecord, WeeklyReview, ScoreRecord, DailyCheck, AppSettings } from '../types';

const STORAGE_KEY = 'toeic800_data';

const defaultData: AppData = {
  studyRecords: [],
  weeklyReviews: [],
  scoreRecords: [],
  dailyChecks: [],
  settings: {
    nextIPTestDate: '',
    currentScoreEstimate: 375,
  },
};

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData;
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return {
      studyRecords: parsed.studyRecords ?? [],
      weeklyReviews: parsed.weeklyReviews ?? [],
      scoreRecords: parsed.scoreRecords ?? [],
      dailyChecks: parsed.dailyChecks ?? [],
      settings: parsed.settings ?? defaultData.settings,
    };
  } catch {
    return defaultData;
  }
}

export function saveData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function resetData(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function exportData(): string {
  const data = loadData();
  return JSON.stringify(data, null, 2);
}

export function importData(json: string): boolean {
  try {
    const parsed = JSON.parse(json) as Partial<AppData>;
    const data: AppData = {
      studyRecords: parsed.studyRecords ?? [],
      weeklyReviews: parsed.weeklyReviews ?? [],
      scoreRecords: parsed.scoreRecords ?? [],
      dailyChecks: parsed.dailyChecks ?? [],
      settings: parsed.settings ?? defaultData.settings,
    };
    saveData(data);
    return true;
  } catch {
    return false;
  }
}

export function saveStudyRecord(record: StudyRecord): void {
  const data = loadData();
  const idx = data.studyRecords.findIndex(r => r.id === record.id);
  if (idx >= 0) {
    data.studyRecords[idx] = record;
  } else {
    data.studyRecords.push(record);
  }
  saveData(data);
}

export function deleteStudyRecord(id: string): void {
  const data = loadData();
  data.studyRecords = data.studyRecords.filter(r => r.id !== id);
  saveData(data);
}

export function saveWeeklyReview(review: WeeklyReview): void {
  const data = loadData();
  const idx = data.weeklyReviews.findIndex(r => r.id === review.id);
  if (idx >= 0) {
    data.weeklyReviews[idx] = review;
  } else {
    data.weeklyReviews.push(review);
  }
  saveData(data);
}

export function saveScoreRecord(record: ScoreRecord): void {
  const data = loadData();
  const idx = data.scoreRecords.findIndex(r => r.id === record.id);
  if (idx >= 0) {
    data.scoreRecords[idx] = record;
  } else {
    data.scoreRecords.push(record);
  }
  saveData(data);
}

export function deleteScoreRecord(id: string): void {
  const data = loadData();
  data.scoreRecords = data.scoreRecords.filter(r => r.id !== id);
  saveData(data);
}

export function saveDailyCheck(check: DailyCheck): void {
  const data = loadData();
  const idx = data.dailyChecks.findIndex(c => c.date === check.date);
  if (idx >= 0) {
    data.dailyChecks[idx] = check;
  } else {
    data.dailyChecks.push(check);
  }
  saveData(data);
}

export function saveSettings(settings: AppSettings): void {
  const data = loadData();
  data.settings = settings;
  saveData(data);
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
