import { EbbinghausItem } from '../types';

// Ebbinghaus interval minutes table
export const EBBINGHAUS_STAGES_MINUTES = [
  5,        // Stage 0: 5 min
  30,       // Stage 1: 30 min
  12 * 60,  // Stage 2: 12 hours
  24 * 60,  // Stage 3: 1 day
  2 * 24 * 60, // Stage 4: 2 days
  4 * 24 * 60, // Stage 5: 4 days
  7 * 24 * 60, // Stage 6: 7 days
  15 * 24 * 60 // Stage 7: 15 days
];

export const EBBINGHAUS_STAGE_LABELS = [
  '5分钟内',
  '30分钟后',
  '12小时后',
  '1天后',
  '2天后',
  '4天后',
  '7天后',
  '15天后'
];

/**
 * Calculate approximate memory retention percentage based on time passed and current stage
 * Formula derived from Ebbinghaus retention: R = e^(-t / S)
 */
export function calculateRetention(lastReviewedAtISO: string, stage: number): number {
  const lastTime = new Date(lastReviewedAtISO).getTime();
  const now = new Date().getTime();
  const minutesPassed = Math.max(0, (now - lastTime) / (1000 * 60));
  
  const targetMinutes = EBBINGHAUS_STAGES_MINUTES[Math.min(stage, EBBINGHAUS_STAGES_MINUTES.length - 1)];
  
  // Halflife estimate relative to stage target
  const ratio = minutesPassed / targetMinutes;
  const retention = Math.round(100 * Math.exp(-0.5 * ratio));
  
  return Math.min(100, Math.max(10, retention));
}

/**
 * Handle user feedback when reviewing a question card in Ebbinghaus Mode
 */
export function processEbbinghausReview(
  item: EbbinghausItem,
  result: 'forgot' | 'unsure' | 'mastered'
): EbbinghausItem {
  const now = new Date();
  let newStage = item.stage;
  let newMastery = item.masteryLevel;
  let newStatus = item.status;

  if (result === 'forgot') {
    newStage = 0;
    newMastery = Math.max(1, newMastery - 1);
    newStatus = 'due';
  } else if (result === 'unsure') {
    newStage = Math.max(0, newStage - 1);
    newStatus = 'learning';
  } else if (result === 'mastered') {
    newStage = Math.min(EBBINGHAUS_STAGES_MINUTES.length - 1, newStage + 1);
    newMastery = Math.min(5, newMastery + 1);
    if (newStage >= 6 && newMastery >= 4) {
      newStatus = 'mastered';
    } else {
      newStatus = 'learning';
    }
  }

  const nextIntervalMinutes = EBBINGHAUS_STAGES_MINUTES[newStage];
  const nextReviewDate = new Date(now.getTime() + nextIntervalMinutes * 60 * 1000);

  return {
    ...item,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: nextReviewDate.toISOString(),
    stage: newStage,
    masteryLevel: newMastery,
    reviewCount: item.reviewCount + 1,
    retentionEstimate: calculateRetention(now.toISOString(), newStage),
    status: newStatus
  };
}

/**
 * Generate default initial Ebbinghaus item when user makes a mistake
 */
export function createEbbinghausItem(questionId: string): EbbinghausItem {
  const now = new Date();
  const nextIntervalMinutes = EBBINGHAUS_STAGES_MINUTES[0]; // 5 minutes
  const nextReviewDate = new Date(now.getTime() + nextIntervalMinutes * 60 * 1000);

  return {
    id: 'ebb-' + questionId + '-' + Date.now(),
    questionId,
    firstFailedAt: now.toISOString(),
    lastReviewedAt: now.toISOString(),
    nextReviewAt: nextReviewDate.toISOString(),
    stage: 0,
    reviewCount: 1,
    masteryLevel: 1,
    retentionEstimate: 100,
    status: 'due'
  };
}
