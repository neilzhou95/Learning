export type ExamSubject = '行测' | '申论';

export type ExecutiveCategory = 
  | '常识判断'
  | '言语理解与表达'
  | '数量关系'
  | '判断推理'
  | '资料分析';

export type QuestionType = '单选题' | '多选题' | '不定项' | '材料分析题' | '申论写作';

export type ExamRegion = 
  | '国家公务员考试(国考)'
  | '多省联考'
  | '浙江省考'
  | '江苏省考'
  | '广东省考'
  | '山东省考'
  | '四川省考'
  | '北京市考'
  | '河南省考'
  | '湖北省考'
  | '湖南省考'
  | '陕西省考'
  | '福建省考'
  | '安徽省考'
  | '河北省考'
  | '上海市考';

export interface Question {
  id: string;
  code: string; // e.g. GK-2026-X-001
  year: number; // 2010 - 2026
  region: ExamRegion;
  subject: ExamSubject;
  category: ExecutiveCategory | '申论综合';
  subCategory?: string; // e.g. 逻辑判断, 图形推理, 逻辑填空, 现期量计算
  questionType: QuestionType;
  stem: string; // 题干
  materials?: string[]; // 资料分析材料或申论给定资料
  options?: string[]; // A, B, C, D
  answer: string; // "A" or "A,B" or reference text
  explanation: string; // 详尽解析
  keyPoints: string[]; // 核心考点标签
  difficulty: number; // 1 - 5
  source: string; // 2024年国考行政职业能力测验（地市级）第12题
}

export interface EssayQuestion {
  id: string;
  year: number;
  region: ExamRegion;
  title: string;
  materials: string[];
  requirement: string;
  wordLimit: string; // e.g. "800-1000字"
  totalScore: number;
  referencePoints: string[];
  sampleEssay: string;
}

export interface ExamPaper {
  id: string;
  title: string;
  year: number; // 2010 - 2025
  region: ExamRegion;
  subject: ExamSubject;
  durationMinutes: number; // e.g., 120
  totalQuestions: number;
  totalScore: number;
  questionIds: string[];
  isDownloaded?: boolean;
  fileSizeMb?: number;
}

export interface EbbinghausItem {
  id: string;
  questionId: string;
  firstFailedAt: string;
  lastReviewedAt: string;
  nextReviewAt: string;
  stage: number; // 0: 5m, 1: 30m, 2: 12h, 3: 1d, 4: 2d, 5: 4d, 6: 7d, 7: 15d
  reviewCount: number;
  masteryLevel: number; // 1 (陌生) to 5 (牢记)
  retentionEstimate: number; // 0 - 100%
  status: 'due' | 'learning' | 'mastered';
}

export type MistakeReason = 
  | '粗心大意' 
  | '概念模糊' 
  | '公式公式记错' 
  | '解题技巧缺失' 
  | '临场时间不足' 
  | '看错选项';

export interface ErrorLog {
  id: string;
  questionId: string;
  userAnswer: string;
  correctAnswer: string;
  mistakeReason: MistakeReason;
  customNote?: string;
  createdAt: string;
  timesWrong: number;
}

export interface GamificationState {
  level: number;
  exp: number;
  maxExp: number;
  coins: number;
  energy: number;
  maxEnergy: number;
  streakDays: number;
  rankTitle: string; // 青铜考霸, 白银学霸, 黄金面霸, 紫金笔杆子, 王者公考状元
  currentQuestLevel: number; // 1 to 20
  starsMap: Record<number, number>; // levelIndex -> 1..3 stars
  achievements: {
    id: string;
    title: string;
    description: string;
    unlocked: boolean;
    icon: string;
  }[];
}

export interface AIEssayGradingResult {
  score: number;
  totalScore: number;
  dimensionScores: {
    titleMatch: number;
    logicStructure: number;
    argumentation: number;
    policyLanguage: number;
  };
  summary: string;
  strengths: string[];
  weaknesses: string[];
  improvementSuggestions: string[];
  revisedParagraph: string;
}

export interface AIPaperEvaluationResult {
  overallScore: number;
  totalScore: number;
  percentileRank: string; // e.g. "超越全国 94.2% 的同岗考生"
  timeEfficiencyRating: string; // e.g. "答题节奏良好 (平均每题48秒)"
  moduleBreakdown: {
    moduleName: string;
    accuracyRate: number;
    score: number;
    advice: string;
  }[];
  timeEfficiencyAnalysis: string;
  examinerCritique: string;
  weeklyStrategyPlan: string[];
}

export interface InterviewQuestion {
  id: string;
  year: number;
  region: string;
  category: '综合分析题' | '应急应变题' | '组织策划题' | '人际关系题' | '贯彻执行题';
  questionStem: string;
  keyThinkingPoints: string[];
  standardAnswerOutline: string;
}

export interface AIInterviewEvaluationResult {
  score: number;
  dimensionScores: {
    comprehensiveAnalysis: number; // 综合分析能力 (0-25)
    speechExpression: number; // 言语表达能力 (0-25)
    contingencyResponse: number; // 应急应变/组织策划 (0-20)
    demeanorBearing: number; // 举止仪表与表达沉稳度 (0-15)
    policyAptitude: number; // 政治站位与政策理论水平 (0-15)
  };
  examinerComment: string;
  strengths: string[];
  weaknesses: string[];
  highScoreSample: string;
  goldKeyPhrases: string[];
}

export interface QuestionFilter {
  keyword: string;
  yearRange: [number, number]; // e.g. [2010, 2025]
  regions: ExamRegion[];
  subjects: ExamSubject[];
  categories: (ExecutiveCategory | '申论综合')[];
  difficulties: number[];
  onlyErrors: boolean;
  onlyBookmarked: boolean;
}
