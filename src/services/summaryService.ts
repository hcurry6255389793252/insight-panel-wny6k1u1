import type { DailySummary, MetricSnapshot, DateRange } from '../types';
import { generateId } from '../utils/stringUtils';
import { startOfDay, getDaysBetween } from '../utils/dateUtils';
import { aggregateMetricSnapshots } from '../utils/metricsUtils';

let summaries: DailySummary[] = [];

export function createSummary(
  date: Date,
  highlights: string[],
  notesCount: number,
  metricsSnapshot: MetricSnapshot[],
  mood: 'positive' | 'neutral' | 'negative'
): DailySummary {
  if (highlights.length === 0) throw new Error('Summaries must have at least one highlight');
  if (notesCount < 0) throw new Error('Notes count cannot be negative');

  const existingSummary = getSummaryByDate(date);
  if (existingSummary) {
    throw new Error(`Summary for ${date.toISOString().split('T')[0]} already exists`);
  }

  const summary: DailySummary = {
    id: generateId(),
    date: startOfDay(date),
    highlights,
    notesCount,
    metricsSnapshot,
    mood,
  };

  summaries.push(summary);
  return summary;
}

export function updateSummary(
  id: string,
  updates: Partial<Pick<DailySummary, 'highlights' | 'mood' | 'metricsSnapshot'>>
): DailySummary {
  const index = summaries.findIndex((s) => s.id === id);
  if (index === -1) throw new Error(`Summary with id "${id}" not found`);

  if (updates.highlights && updates.highlights.length === 0) {
    throw new Error('Summaries must have at least one highlight');
  }

  summaries[index] = {
    ...summaries[index],
    ...updates,
  };

  return summaries[index];
}

export function deleteSummary(id: string): boolean {
  const index = summaries.findIndex((s) => s.id === id);
  if (index === -1) return false;
  summaries.splice(index, 1);
  return true;
}

export function getSummaryById(id: string): DailySummary | undefined {
  return summaries.find((s) => s.id === id);
}

export function getSummaryByDate(date: Date): DailySummary | undefined {
  const dayStart = startOfDay(date);
  return summaries.find((s) => s.date.getTime() === dayStart.getTime());
}

export function getSummariesByDateRange(range: DateRange): DailySummary[] {
  return summaries
    .filter((s) => s.date >= range.start && s.date <= range.end)
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}

export function getRecentSummaries(count: number = 7): DailySummary[] {
  return [...summaries]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, count);
}

export function getMoodDistribution(range?: DateRange): {
  positive: number;
  neutral: number;
  negative: number;
} {
  const filtered = range
    ? summaries.filter((s) => s.date >= range.start && s.date <= range.end)
    : summaries;

  return filtered.reduce(
    (acc, s) => {
      acc[s.mood]++;
      return acc;
    },
    { positive: 0, neutral: 0, negative: 0 }
  );
}

export function getWeeklyOverview(weekStart: Date): {
  summaries: DailySummary[];
  totalNotes: number;
  dominantMood: 'positive' | 'neutral' | 'negative';
  metricsOverview: { totalChange: number; averageValue: number; trendDirection: 'up' | 'down' | 'stable' };
  completeness: number;
} {
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);

  const weeklySummaries = getSummariesByDateRange({ start: weekStart, end: weekEnd });
  const totalNotes = weeklySummaries.reduce((acc, s) => acc + s.notesCount, 0);

  const moodDist = getMoodDistribution({ start: weekStart, end: weekEnd });
  const dominantMood = moodDist.positive >= moodDist.negative
    ? moodDist.positive >= moodDist.neutral ? 'positive' : 'neutral'
    : moodDist.negative >= moodDist.neutral ? 'negative' : 'neutral';

  const allSnapshots = weeklySummaries.flatMap((s) => s.metricsSnapshot);
  const metricsOverview = aggregateMetricSnapshots(allSnapshots);

  const daysInRange = getDaysBetween(weekStart, weekEnd) + 1;
  const completeness = (weeklySummaries.length / daysInRange) * 100;

  return {
    summaries: weeklySummaries,
    totalNotes,
    dominantMood,
    metricsOverview,
    completeness,
  };
}

export function getSummariesCount(): number {
  return summaries.length;
}

export function clearSummaries(): void {
  summaries = [];
}
