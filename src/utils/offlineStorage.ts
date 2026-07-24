import { ExamPaper, Question, ErrorLog, EbbinghausItem, GamificationState } from '../types';
import { INITIAL_QUESTIONS, INITIAL_PAPERS } from '../data/mockQuestions';

const STORAGE_KEYS = {
  DOWNLOADED_PAPERS: 'gongkao_downloaded_papers',
  OFFLINE_QUESTIONS: 'gongkao_offline_questions',
  EBBINGHAUS_ITEMS: 'gongkao_ebbinghaus_items',
  ERROR_LOGS: 'gongkao_error_logs',
  GAME_STATE: 'gongkao_game_state',
  BOOKMARKS: 'gongkao_bookmarks',
  OFFLINE_PRACTICE_SESSIONS: 'gongkao_offline_sessions'
};

export interface OfflinePracticeSession {
  id: string;
  paperId?: string;
  questionCount: number;
  score: number;
  answers: Record<string, string>;
  completedAt: string;
  synced: boolean;
}

export const offlineStorage = {
  // Check browser online status
  isOnline(): boolean {
    if (typeof navigator !== 'undefined' && 'onLine' in navigator) {
      return navigator.onLine;
    }
    return true;
  },

  // Download paper for offline practice
  downloadPaper(paperId: string): boolean {
    const downloaded = this.getDownloadedPaperIds();
    if (!downloaded.includes(paperId)) {
      downloaded.push(paperId);
      localStorage.setItem(STORAGE_KEYS.DOWNLOADED_PAPERS, JSON.stringify(downloaded));
    }
    
    // Cache related questions locally
    const paper = INITIAL_PAPERS.find(p => p.id === paperId);
    if (paper) {
      const existingOfflineQuestions = this.getOfflineQuestions();
      const newQuestions = INITIAL_QUESTIONS.filter(q => paper.questionIds.includes(q.id));
      
      const mergedMap = new Map<string, Question>();
      existingOfflineQuestions.forEach(q => mergedMap.set(q.id, q));
      newQuestions.forEach(q => mergedMap.set(q.id, q));
      
      localStorage.setItem(STORAGE_KEYS.OFFLINE_QUESTIONS, JSON.stringify(Array.from(mergedMap.values())));
    }
    return true;
  },

  removeDownloadedPaper(paperId: string) {
    const downloaded = this.getDownloadedPaperIds().filter(id => id !== paperId);
    localStorage.setItem(STORAGE_KEYS.DOWNLOADED_PAPERS, JSON.stringify(downloaded));
  },

  getDownloadedPaperIds(): string[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.DOWNLOADED_PAPERS);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error('Failed to load downloaded papers:', e);
    }
    // Default papers marked as downloaded in initial data
    return INITIAL_PAPERS.filter(p => p.isDownloaded).map(p => p.id);
  },

  getOfflineQuestions(): Question[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.OFFLINE_QUESTIONS);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error('Failed to load offline questions:', e);
    }
    return INITIAL_QUESTIONS;
  },

  // Ebbinghaus Items Persistence
  getEbbinghausItems(): EbbinghausItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.EBBINGHAUS_ITEMS);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error('Error reading Ebbinghaus items:', e);
    }
    // Return sample initial items for demo
    const now = new Date();
    return [
      {
        id: 'ebb-q-gk-2025-01',
        questionId: 'q-gk-2025-01',
        firstFailedAt: new Date(now.getTime() - 3600000 * 24).toISOString(),
        lastReviewedAt: new Date(now.getTime() - 3600000 * 12).toISOString(),
        nextReviewAt: new Date(now.getTime() - 1000 * 60).toISOString(), // Due now
        stage: 1,
        reviewCount: 2,
        masteryLevel: 2,
        retentionEstimate: 45,
        status: 'due'
      },
      {
        id: 'ebb-q-gk-2023-sl-01',
        questionId: 'q-gk-2023-sl-01',
        firstFailedAt: new Date(now.getTime() - 3600000 * 48).toISOString(),
        lastReviewedAt: new Date(now.getTime() - 3600000 * 24).toISOString(),
        nextReviewAt: new Date(now.getTime() - 50000).toISOString(), // Due now
        stage: 2,
        reviewCount: 3,
        masteryLevel: 1,
        retentionEstimate: 30,
        status: 'due'
      }
    ];
  },

  saveEbbinghausItems(items: EbbinghausItem[]) {
    localStorage.setItem(STORAGE_KEYS.EBBINGHAUS_ITEMS, JSON.stringify(items));
  },

  // Error Logs Persistence
  getErrorLogs(): ErrorLog[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ERROR_LOGS);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error('Error reading Error logs:', e);
    }
    return [
      {
        id: 'err-1',
        questionId: 'q-gk-2025-01',
        userAnswer: 'D',
        correctAnswer: 'A',
        mistakeReason: '概念模糊',
        customNote: '混淆了上层建筑与经济基础在发展新质生产力中的关系，注意科技创新是关键切入点。',
        createdAt: new Date().toISOString(),
        timesWrong: 2
      },
      {
        id: 'err-2',
        questionId: 'q-gk-2023-sl-01',
        userAnswer: 'C',
        correctAnswer: 'B',
        mistakeReason: '公式公式记错',
        customNote: '拆解工程问题时忘记将甲乙合作6小时从甲工作14小时中提取出来。',
        createdAt: new Date().toISOString(),
        timesWrong: 3
      }
    ];
  },

  saveErrorLogs(logs: ErrorLog[]) {
    localStorage.setItem(STORAGE_KEYS.ERROR_LOGS, JSON.stringify(logs));
  },

  // Game Profile Persistence
  getGameState(): GamificationState {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.GAME_STATE);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error('Error loading game state:', e);
    }
    return {
      level: 5,
      exp: 420,
      maxExp: 1000,
      coins: 1280,
      energy: 8,
      maxEnergy: 10,
      streakDays: 7,
      rankTitle: '黄金面霸',
      currentQuestLevel: 3,
      starsMap: { 1: 3, 2: 3, 3: 2 },
      achievements: [
        { id: 'ach-1', title: '刷题达人', description: '累计完成50道历年真题练习', unlocked: true, icon: '🔥' },
        { id: 'ach-2', title: '资料分析魔术师', description: '资料分析模块连胜10题', unlocked: true, icon: '📊' },
        { id: 'ach-3', title: '申论笔杆子', description: '完成一次AI申论深度批改并获得80分以上', unlocked: false, icon: '✍️' },
        { id: 'ach-4', title: '遗忘对抗者', description: '利用艾宾浩斯复习消灭20道错题', unlocked: true, icon: '🧠' },
        { id: 'ach-5', title: '离线备考狂人', description: '成功下载3套试卷并在离线状态下完成模考', unlocked: false, icon: '⚡' }
      ]
    };
  },

  saveGameState(state: GamificationState) {
    localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify(state));
  },

  // Bookmarks
  getBookmarkedQuestionIds(): string[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BOOKMARKS);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error('Error loading bookmarks:', e);
    }
    return ['q-gk-2025-01', 'q-zj-2023-03'];
  },

  saveBookmarks(ids: string[]) {
    localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(ids));
  },

  // Offline Sessions Sync Queue
  getOfflineSessions(): OfflinePracticeSession[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.OFFLINE_PRACTICE_SESSIONS);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error('Error loading offline sessions:', e);
    }
    return [];
  },

  saveOfflineSession(session: OfflinePracticeSession) {
    const list = this.getOfflineSessions();
    list.push(session);
    localStorage.setItem(STORAGE_KEYS.OFFLINE_PRACTICE_SESSIONS, JSON.stringify(list));
  },

  markSessionsSynced() {
    const list = this.getOfflineSessions().map(s => ({ ...s, synced: true }));
    localStorage.setItem(STORAGE_KEYS.OFFLINE_PRACTICE_SESSIONS, JSON.stringify(list));
  }
};
