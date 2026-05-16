import type { DayType, MenuItem } from '../types';

export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });
}

export function formatDateShort(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric', weekday: 'short' });
}

export function getDayType(dateStr?: string): DayType {
  const d = dateStr ? new Date(dateStr + 'T00:00:00') : new Date();
  const dow = d.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  if (dow === 6) return 'saturday';
  if (dow === 0) return 'sunday';
  return 'weekday';
}

export function getMondayOfWeek(dateStr?: string): string {
  const d = dateStr ? new Date(dateStr + 'T00:00:00') : new Date();
  const dow = d.getDay();
  const diff = dow === 0 ? -6 : 1 - dow;
  d.setDate(d.getDate() + diff);
  return d.toISOString().slice(0, 10);
}

export function getWeekDates(mondayStr: string): string[] {
  const dates: string[] = [];
  const d = new Date(mondayStr + 'T00:00:00');
  for (let i = 0; i < 7; i++) {
    dates.push(d.toISOString().slice(0, 10));
    d.setDate(d.getDate() + 1);
  }
  return dates;
}

export function daysUntil(dateStr: string): number {
  const target = new Date(dateStr + 'T00:00:00');
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export const WEEKDAY_MENU: MenuItem[] = [
  { id: 'w1', time: '電車内 8:00〜8:15', duration: 15, content: 'スタディサプリ TEPPAN英単語', purpose: '語彙の土台作り' },
  { id: 'w2', time: '昼休み', duration: 30, content: 'スタディサプリ Part5・基礎文法', purpose: '1文処理力を上げる' },
  { id: 'w3', time: '日中30分ブロック内', duration: 15, content: '単語復習 or 1文読解', purpose: '朝・昼にやった内容を定着させる' },
  { id: 'w4', time: '帰宅動線', duration: 15, content: '短文リスニング', purpose: '英語の音に慣れる' },
  { id: 'w5', time: '風呂上がり', duration: 15, content: 'AI復習・間違い確認', purpose: '理解の穴を潰す' },
  { id: 'w6', time: '寝る前', duration: 30, content: '短文リスニング＋音読', purpose: '聞ける英文を増やす' },
];

export const SATURDAY_MENU: MenuItem[] = [
  { id: 's1', time: '1. 単語復習', duration: 20, content: 'スタディサプリ TEPPAN英単語', purpose: '語彙の土台作り' },
  { id: 's2', time: '2. リスニング基礎', duration: 40, content: 'スタディサプリ Part1・Part2', purpose: '短い英文を聞き取る練習' },
  { id: 's3', time: '3. 実戦演習', duration: 30, content: '公式問題集 Part1・Part2', purpose: '実戦形式で確認' },
  { id: 's4', time: '4. 復習', duration: 40, content: '聞き取れなかった英文の復習', purpose: '聞こえなかった原因を分析する' },
  { id: 's5', time: '5. 音読・シャドーイング', duration: 20, content: '音読・シャドーイング', purpose: '英語の音と意味をつなげる' },
];

export const SUNDAY_MENU: MenuItem[] = [
  { id: 'su1', time: '1. 単語復習', duration: 20, content: 'スタディサプリ TEPPAN英単語', purpose: '語彙の土台作り' },
  { id: 'su2', time: '2. 文法基礎', duration: 40, content: 'スタディサプリ Part5・文法', purpose: '基礎文法と短文処理' },
  { id: 'su3', time: '3. 実戦演習', duration: 30, content: '公式問題集 Part5', purpose: '実戦形式で確認' },
  { id: 'su4', time: '4. 文構造確認', duration: 40, content: '間違えた英文の文構造確認', purpose: '主語・動詞・目的語・修飾語を確認する' },
  { id: 'su5', time: '5. 読解練習', duration: 20, content: '短いPart7を1〜2題', purpose: '短い英文読解に慣れる' },
];

export function getMenuForDay(dayType: DayType): MenuItem[] {
  if (dayType === 'saturday') return SATURDAY_MENU;
  if (dayType === 'sunday') return SUNDAY_MENU;
  return WEEKDAY_MENU;
}

export function getTargetMinutesForDay(dayType: DayType): number {
  if (dayType === 'saturday' || dayType === 'sunday') return 150;
  return 120;
}

export const SCORE_ROADMAP: { month: string; target: number }[] = [
  { month: '2026-05', target: 375 },
  { month: '2026-06', target: 500 },
  { month: '2026-07', target: 540 },
  { month: '2026-08', target: 570 },
  { month: '2026-09', target: 600 },
  { month: '2026-10', target: 630 },
  { month: '2026-11', target: 660 },
  { month: '2026-12', target: 690 },
  { month: '2027-01', target: 720 },
  { month: '2027-02', target: 750 },
  { month: '2027-03', target: 780 },
  { month: '2027-04', target: 800 },
];

export function getCurrentMonthTarget(): number {
  const now = new Date();
  const key = now.toISOString().slice(0, 7);
  const entry = SCORE_ROADMAP.find(r => r.month === key);
  return entry?.target ?? 800;
}
