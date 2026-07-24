import React, { useState, useEffect, useMemo } from 'react';
import { 
  FileText, 
  Clock, 
  CheckCircle2, 
  Send, 
  Award, 
  Sparkles, 
  Layers, 
  ArrowLeft, 
  BarChart3, 
  Bot, 
  ChevronRight, 
  RotateCcw,
  BookOpen,
  AlertTriangle,
  Bell,
  ShieldCheck,
  Scale
} from 'lucide-react';
import { ExamPaper, Question, EssayQuestion, AIEssayGradingResult, AIPaperEvaluationResult } from '../types';
import { ESSAY_MOCK_LIST } from '../data/mockQuestions';
import { generateFullPaperQuestions, getCategorySpecs } from '../utils/paperGenerator';

interface MockExamProps {
  papers: ExamPaper[];
  questions: Question[];
  onFinishExam: (paperId: string, score: number, userAnswers: Record<string, string>) => void;
}

export const MockExam: React.FC<MockExamProps> = ({
  papers,
  questions,
  onFinishExam
}) => {
  const [selectedPaper, setSelectedPaper] = useState<ExamPaper | null>(null);
  const [activeEssay, setActiveEssay] = useState<EssayQuestion | null>(null);
  const [paperRegionFilter, setPaperRegionFilter] = useState<string>('全部地区');
  
  // Exam session state
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [essayContent, setEssayContent] = useState<string>('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [secondsRemaining, setSecondsRemaining] = useState(120 * 60);
  const [isExamFinished, setIsExamFinished] = useState(false);
  const [examResultScore, setExamResultScore] = useState<number | null>(null);
  const [showAnswerSheet, setShowAnswerSheet] = useState(false);
  const [alertDismissed, setAlertDismissed] = useState(false);

  // AI 申论批改 State
  const [aiGradingLoading, setAiGradingLoading] = useState(false);
  const [aiGradingResult, setAiGradingResult] = useState<AIEssayGradingResult | null>(null);

  // AI 全套试卷阅卷诊断 State
  const [paperEvalLoading, setPaperEvalLoading] = useState(false);
  const [paperEvalResult, setPaperEvalResult] = useState<AIPaperEvaluationResult | null>(null);

  // Helper for dynamic countdown timer colors, badges & warning notifications
  const getTimerAlertConfig = (remaining: number, total: number) => {
    const mins = Math.floor(remaining / 60);
    const ratio = total > 0 ? remaining / total : 1;

    if (remaining <= 60) {
      return {
        level: 'critical',
        textColor: 'text-red-400 font-black animate-bounce',
        bgColor: 'bg-red-950/90 border-red-500/90 shadow-2xl ring-2 ring-red-500/80',
        badgeBg: 'bg-red-600 text-white font-black animate-pulse',
        badgeText: '⚡ 倒计时1分钟',
        alertNotice: '【考场高危警告】倒计时不足 1 分钟！全真模考系统即将强制收卷，请确保已全部填涂完成！',
        alertIcon: AlertTriangle,
        progressBg: 'bg-red-500',
        bannerStyle: 'bg-red-950/90 border-red-500 text-red-100 ring-1 ring-red-500/60'
      };
    } else if (remaining <= 5 * 60 || ratio <= 0.08) {
      return {
        level: 'urgent',
        textColor: 'text-rose-400 font-extrabold animate-pulse',
        bgColor: 'bg-rose-950/80 border-rose-500/80 shadow-xl shadow-rose-900/40 ring-1 ring-rose-500/50',
        badgeBg: 'bg-rose-600 text-white font-bold',
        badgeText: `🚨 冲刺仅剩 ${mins} 分钟`,
        alertNotice: `【考场高危提醒】距离本场考试结束仅剩 ${mins} 分钟！请抓紧时间核对答题卡填涂结果。`,
        alertIcon: AlertTriangle,
        progressBg: 'bg-rose-500',
        bannerStyle: 'bg-rose-950/90 border-rose-500 text-rose-100 ring-1 ring-rose-500/50'
      };
    } else if (remaining <= 15 * 60 || ratio <= 0.20) {
      return {
        level: 'warning',
        textColor: 'text-amber-400 font-bold animate-pulse',
        bgColor: 'bg-amber-950/80 border-amber-500/80 shadow-lg shadow-amber-900/30',
        badgeBg: 'bg-amber-500 text-slate-950 font-black',
        badgeText: `⚠️ 预警：剩余 ${mins} 分钟`,
        alertNotice: `【答题节奏预警】距离考试结束还有 ${mins} 分钟，请注意合理分配后续模块做题与涂卡卡点。`,
        alertIcon: Bell,
        progressBg: 'bg-amber-500',
        bannerStyle: 'bg-amber-950/90 border-amber-500 text-amber-100'
      };
    } else if (remaining <= 30 * 60 || ratio <= 0.35) {
      return {
        level: 'moderate',
        textColor: 'text-amber-300 font-semibold',
        bgColor: 'bg-slate-900 border-amber-800/60',
        badgeBg: 'bg-amber-950 text-amber-300 border border-amber-800',
        badgeText: `⏱️ 剩余 ${mins} 分钟`,
        alertNotice: null,
        alertIcon: Clock,
        progressBg: 'bg-amber-400',
        bannerStyle: 'bg-slate-900 border-slate-700 text-slate-200'
      };
    } else {
      return {
        level: 'normal',
        textColor: 'text-emerald-400 font-semibold',
        bgColor: 'bg-slate-900 border-emerald-800/60',
        badgeBg: 'bg-emerald-950 text-emerald-300 border border-emerald-800',
        badgeText: '⏱️ 时间充裕',
        alertNotice: null,
        alertIcon: Clock,
        progressBg: 'bg-emerald-500',
        bannerStyle: 'bg-slate-900 border-slate-700 text-slate-200'
      };
    }
  };

  // Countdown timer effect
  useEffect(() => {
    if ((!selectedPaper && !activeEssay) || isExamFinished) return;
    const interval = setInterval(() => {
      setSecondsRemaining(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          if (selectedPaper) {
            handleSubmitExam();
          } else if (activeEssay) {
            setIsExamFinished(true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [selectedPaper, activeEssay, isExamFinished]);

  const startPaperExam = (paper: ExamPaper) => {
    setSelectedPaper(paper);
    setActiveEssay(null);
    setUserAnswers({});
    setCurrentQuestionIndex(0);
    setSecondsRemaining(paper.durationMinutes * 60);
    setIsExamFinished(false);
    setExamResultScore(null);
    setAiGradingResult(null);
    setPaperEvalResult(null);
    setAlertDismissed(false);
  };

  const startEssayExam = (essay: EssayQuestion) => {
    setActiveEssay(essay);
    setSelectedPaper(null);
    setEssayContent('');
    setSecondsRemaining(180 * 60); // 180 mins for 申论
    setIsExamFinished(false);
    setExamResultScore(null);
    setAiGradingResult(null);
    setPaperEvalResult(null);
    setAlertDismissed(false);
  };

  const paperQuestions = useMemo(() => {
    if (!selectedPaper) return [];
    return generateFullPaperQuestions(selectedPaper, questions);
  }, [selectedPaper, questions]);

  const categorySpecs = useMemo(() => {
    if (!selectedPaper) return [];
    return getCategorySpecs(selectedPaper.totalQuestions);
  }, [selectedPaper]);

  const handleSelectAnswer = (qId: string, choice: string) => {
    setUserAnswers(prev => ({ ...prev, [qId]: choice }));
  };

  const handleSubmitExam = () => {
    if (selectedPaper) {
      let score = 0;
      const perQuestionPoint = 100 / (paperQuestions.length || 1);
      paperQuestions.forEach(q => {
        if (userAnswers[q.id] === q.answer) {
          score += perQuestionPoint;
        }
      });
      const finalScore = Math.round(score);
      setExamResultScore(finalScore);
      setIsExamFinished(true);
      onFinishExam(selectedPaper.id, finalScore, userAnswers);
    }
  };

  const handleGradeEssayWithAI = async () => {
    if (!essayContent.trim() || !activeEssay) return;
    setAiGradingLoading(true);
    try {
      const res = await fetch('/api/gemini/essay-grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: activeEssay.title,
          promptRequirement: activeEssay.requirement,
          userEssay: essayContent,
          targetScore: activeEssay.totalScore
        })
      });
      const data: AIEssayGradingResult = await res.json();
      setAiGradingResult(data);
      setIsExamFinished(true);
    } catch (err) {
      console.error('Error grading essay with Gemini AI:', err);
    } finally {
      setAiGradingLoading(false);
    }
  };

  const handleEvaluatePaperWithAI = async () => {
    if (!selectedPaper) return;
    setPaperEvalLoading(true);
    try {
      const timeSpentSeconds = selectedPaper.durationMinutes * 60 - secondsRemaining;
      const res = await fetch('/api/gemini/paper-eval', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paperTitle: selectedPaper.title,
          totalQuestions: paperQuestions.length,
          userAnswers,
          score: examResultScore,
          totalScore: selectedPaper.totalScore,
          timeSpentSeconds,
          questions: paperQuestions.map(q => ({
            category: q.category,
            stem: q.stem.slice(0, 50),
            userAns: userAnswers[q.id] || '未作答',
            correctAns: q.answer
          }))
        })
      });
      const data: AIPaperEvaluationResult = await res.json();
      setPaperEvalResult(data);
    } catch (err) {
      console.error('Error evaluating paper with Gemini AI:', err);
    } finally {
      setPaperEvalLoading(false);
    }
  };

  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) {
      return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // If viewing paper selection screen
  if (!selectedPaper && !activeEssay) {
    return (
      <div className="space-y-6">
        {/* Banner */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
                <FileText className="w-7 h-7 text-emerald-400" />
                <span>历年真题全真模考与申论AI批改</span>
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                包含国考、多省联考及各省份2010-2026年真题与全真预测套卷（共100余套），支持全真限时计时、答题卡定位与申论AI深度考官批改
              </p>
            </div>
            <div className="flex items-center space-x-2 text-xs text-indigo-300 bg-indigo-950/60 border border-indigo-800 px-3 py-2 rounded-xl">
              <Award className="w-4 h-4 text-indigo-400" />
              <span>智能评分算法与2026国考/省考评分细则实时对齐</span>
            </div>
          </div>
        </div>

        {/* Section 1: 行测全真套卷 */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-indigo-400" />
              <span>历年行测全真模考套卷 (2010 - 2026)</span>
            </h2>

            {/* Region Filter Buttons */}
            <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
              {['全部地区', '国家公务员考试(国考)', '多省联考', '浙江省考', '江苏省考', '广东省考', '山东省考', '四川省考', '北京市考', '河南省考', '湖北省考', '湖南省考', '陕西省考', '福建省考', '安徽省考', '河北省考', '上海市考'].map(reg => (
                <button
                  key={reg}
                  onClick={() => setPaperRegionFilter(reg)}
                  className={`px-3 py-1.5 rounded-xl font-medium whitespace-nowrap transition-all ${
                    paperRegionFilter === reg
                      ? 'bg-indigo-600 text-white font-bold shadow-md'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {reg === '国家公务员考试(国考)' ? '国考' : reg}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {papers
              .filter(p => paperRegionFilter === '全部地区' || p.region === paperRegionFilter)
              .map((p) => (
              <div
                key={p.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-indigo-500/50 transition-all flex flex-col justify-between space-y-4 group shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                      <span className="text-xs px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 font-bold border border-indigo-800">
                        {p.region}
                      </span>
                      {p.title.includes('行政执法') && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-300 font-bold border border-amber-800 flex items-center">
                          <Scale className="w-3 h-3 mr-1" />
                          行政执法类
                        </span>
                      )}
                      {(p.title.includes('公安') || p.id.includes('ga')) && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-teal-950 text-teal-300 font-bold border border-teal-800 flex items-center">
                          <ShieldCheck className="w-3 h-3 mr-1" />
                          广东公安特色
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400 flex items-center space-x-1 shrink-0">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span>{p.durationMinutes}分钟 / 100分</span>
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-100 text-sm group-hover:text-indigo-300 transition-colors">
                    {p.title}
                  </h3>

                  <p className="text-xs text-slate-400 mt-2">
                    全真{p.totalQuestions}题（常识判断、言语理解、数量关系、判断推理及资料分析）
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                  <span className="text-xs text-indigo-300 font-mono font-semibold bg-indigo-950/60 px-2.5 py-1 rounded-lg border border-indigo-800/80">
                    全真试卷 {p.totalQuestions} 题
                  </span>
                  <button
                    onClick={() => startPaperExam(p)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-medium shadow-md flex items-center space-x-1 transition-all"
                  >
                    <span>开始全真模考</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 2: 申论专项大作文与AI批改 */}
        <div className="space-y-4 pt-4">
          <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
            <Bot className="w-5 h-5 text-emerald-400" />
            <span>申论大作文在线实操与 Gemini AI 考官批改</span>
          </h2>

          <div className="grid grid-cols-1 gap-4">
            {ESSAY_MOCK_LIST.map((essay) => (
              <div
                key={essay.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-emerald-500/50 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2 text-xs flex-wrap gap-y-1">
                    <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-bold border border-emerald-800">
                      申论全真题
                    </span>
                    {essay.title.includes('行政执法') && (
                      <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 font-bold border border-amber-800 text-[10px] flex items-center">
                        <Scale className="w-3 h-3 mr-1" />
                        行政执法专项
                      </span>
                    )}
                    {(essay.title.includes('公安') || essay.id.includes('ga')) && (
                      <span className="px-2 py-0.5 rounded bg-teal-950 text-teal-300 font-bold border border-teal-800 text-[10px] flex items-center">
                        <ShieldCheck className="w-3 h-3 mr-1" />
                        广东公安特色专卷
                      </span>
                    )}
                    <span className="text-slate-400">{essay.year}年 {essay.region}</span>
                    <span className="text-slate-400">满分 {essay.totalScore}分</span>
                  </div>
                  <h3 className="font-bold text-slate-100 text-sm">
                    {essay.title}
                  </h3>
                  <p className="text-xs text-slate-400">
                    字数要求：{essay.wordLimit} | 考查要点：立意精准、政策用语规范、结构严密
                  </p>
                </div>

                <button
                  onClick={() => startEssayExam(essay)}
                  className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold shadow-md flex items-center space-x-1.5 transition-all self-start md:self-auto"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>在线写作与AI批改</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Active 行测 Exam View
  if (selectedPaper) {
    const currentQuestion = paperQuestions[currentQuestionIndex];
    const paperTotalSeconds = (selectedPaper.durationMinutes || 120) * 60;
    const paperTimerConfig = getTimerAlertConfig(secondsRemaining, paperTotalSeconds);
    const paperTimeProgressPercent = Math.min(100, Math.max(0, ((paperTotalSeconds - secondsRemaining) / paperTotalSeconds) * 100));

    return (
      <div className="space-y-4">
        {/* Top Sticky Bar: Timer & Progress */}
        <div className={`p-4 rounded-2xl sticky top-20 z-30 shadow-xl border transition-all ${paperTimerConfig.bgColor}`}>
          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                if (confirm('确认提前退出模考？未保存答卷进度将丢失。')) {
                  setSelectedPaper(null);
                }
              }}
              className="text-xs text-slate-300 hover:text-white flex items-center space-x-1 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>退出考试</span>
            </button>

            <div className="flex items-center space-x-3">
              {/* Dynamic Timer Display with Dynamic Font Color */}
              <div className="flex items-center space-x-2.5 bg-slate-950/90 px-3.5 py-1.5 rounded-xl border border-slate-800 shadow-inner">
                <Clock className={`w-4 h-4 ${paperTimerConfig.textColor}`} />
                <span className={`font-mono text-base font-bold ${paperTimerConfig.textColor}`}>
                  {formatTime(secondsRemaining)}
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${paperTimerConfig.badgeBg}`}>
                  {paperTimerConfig.badgeText}
                </span>
              </div>

              <button
                onClick={() => setShowAnswerSheet(!showAnswerSheet)}
                className="text-xs px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium flex items-center space-x-1 shadow-sm"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>答题卡 ({Object.keys(userAnswers).length}/{paperQuestions.length})</span>
              </button>
            </div>

            <button
              onClick={handleSubmitExam}
              disabled={isExamFinished}
              className="text-xs px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md flex items-center space-x-1 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>交卷评测</span>
            </button>
          </div>

          {/* Time Progress Line */}
          <div className="w-full bg-slate-950/60 h-1.5 rounded-full mt-3 overflow-hidden border border-slate-800/80">
            <div
              className={`h-full transition-all duration-1000 ${paperTimerConfig.progressBg}`}
              style={{ width: `${paperTimeProgressPercent}%` }}
            />
          </div>
        </div>

        {/* Dynamic Warning Notification Banner */}
        {paperTimerConfig.alertNotice && !isExamFinished && !alertDismissed && (
          <div className={`p-3.5 rounded-xl border text-xs flex items-center justify-between shadow-lg transition-all ${paperTimerConfig.bannerStyle}`}>
            <div className="flex items-center space-x-2.5">
              <paperTimerConfig.alertIcon className="w-4 h-4 shrink-0 animate-pulse" />
              <span className="font-bold">{paperTimerConfig.alertNotice}</span>
            </div>
            <button
              onClick={() => setAlertDismissed(true)}
              className="text-[10px] px-2 py-1 rounded bg-slate-950/40 hover:bg-slate-950/70 border border-slate-700/50 text-slate-200 font-mono shrink-0 ml-2"
            >
              已知晓
            </button>
          </div>
        )}

        {/* Answer Sheet Drawer */}
        {showAnswerSheet && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="text-xs font-bold text-slate-300 flex justify-between items-center border-b border-slate-800 pb-2">
              <span className="flex items-center space-x-1.5 text-indigo-300 font-bold">
                <Layers className="w-4 h-4 text-indigo-400" />
                <span>全真模考答题卡（按标准考试题型分布）</span>
              </span>
              <span className="text-slate-400 font-mono">已做 {Object.keys(userAnswers).length} / {paperQuestions.length} 题</span>
            </div>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
              {categorySpecs.map((spec, specIdx) => {
                const sectionQuestions = paperQuestions.slice(spec.startNum - 1, spec.endNum);
                return (
                  <div key={spec.category} className="space-y-2">
                    <div className="text-[11px] font-bold text-indigo-300 bg-indigo-950/80 px-2.5 py-1 rounded-lg border border-indigo-800/60 inline-block">
                      第{['一', '二', '三', '四', '五'][specIdx]}部分 {spec.category}（第{spec.startNum}-{spec.endNum}题，共{spec.count}题）
                    </div>
                    <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-15 gap-2">
                      {sectionQuestions.map((q, sIdx) => {
                        const globalIdx = spec.startNum - 1 + sIdx;
                        const isAnswered = !!userAnswers[q.id];
                        const isCurrent = globalIdx === currentQuestionIndex;
                        return (
                          <button
                            key={q.id}
                            onClick={() => {
                              setCurrentQuestionIndex(globalIdx);
                              setShowAnswerSheet(false);
                            }}
                            className={`h-8 rounded-lg text-xs font-mono font-bold transition-all ${
                              isCurrent
                                ? 'ring-2 ring-indigo-400 bg-indigo-600 text-white shadow-md'
                                : isAnswered
                                ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/50'
                                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:bg-slate-800'
                            }`}
                          >
                            {globalIdx + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Question Exam Interface */}
        {!isExamFinished ? (
          currentQuestion && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
              <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-3">
                <span className="font-mono text-indigo-400 font-bold">
                  第 {currentQuestionIndex + 1} / {paperQuestions.length} 题 [{currentQuestion.category}]
                </span>
                <span>考点：{currentQuestion.keyPoints.join(' / ')}</span>
              </div>

              {currentQuestion.materials && currentQuestion.materials.length > 0 && (
                <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 leading-relaxed space-y-2">
                  <div className="text-indigo-400 font-bold">给定资料内容：</div>
                  {currentQuestion.materials.map((m, mIdx) => (
                    <p key={mIdx}>{m}</p>
                  ))}
                </div>
              )}

              <div className="text-slate-100 font-medium text-base leading-relaxed">
                {currentQuestion.stem}
              </div>

              {/* Options */}
              <div className="space-y-2.5 pt-2">
                {currentQuestion.options?.map((opt) => {
                  const letter = opt.trim().charAt(0);
                  const isSelected = userAnswers[currentQuestion.id] === letter;
                  return (
                    <button
                      key={opt}
                      onClick={() => handleSelectAnswer(currentQuestion.id, letter)}
                      className={`w-full text-left p-4 rounded-xl border text-sm transition-all flex items-center space-x-3 ${
                        isSelected
                          ? 'bg-indigo-600/30 border-indigo-500 text-white font-bold ring-1 ring-indigo-500'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold ${
                        isSelected ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {letter}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Bottom Pagination */}
              <div className="flex justify-between items-center pt-4 border-t border-slate-800">
                <button
                  onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
                  disabled={currentQuestionIndex === 0}
                  className="px-4 py-2 rounded-xl bg-slate-800 disabled:opacity-40 text-xs text-slate-300"
                >
                  上一题
                </button>
                <span className="text-xs text-slate-500 font-mono">
                  {currentQuestionIndex + 1} of {paperQuestions.length}
                </span>
                <button
                  onClick={() => setCurrentQuestionIndex(Math.min(paperQuestions.length - 1, currentQuestionIndex + 1))}
                  disabled={currentQuestionIndex === paperQuestions.length - 1}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
                >
                  下一题
                </button>
              </div>
            </div>
          )
        ) : (
          /* Exam Result Summary Card */
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl text-center space-y-6">
            <div className="w-16 h-16 bg-emerald-500/20 border border-emerald-500/40 rounded-full flex items-center justify-center mx-auto text-emerald-400">
              <Award className="w-10 h-10" />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white">全真模考提交成功</h2>
              <p className="text-slate-400 text-xs mt-1">{selectedPaper.title}</p>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 max-w-sm mx-auto">
              <span className="text-slate-400 text-xs uppercase tracking-wider block">您的预测预估得分</span>
              <span className="text-5xl font-extrabold text-emerald-400 font-mono mt-1 block">
                {examResultScore} <span className="text-sm font-normal text-slate-400">/ 100分</span>
              </span>
            </div>

            {/* AI 智能阅卷诊断按钮 */}
            {!paperEvalResult && (
              <div className="pt-2">
                <button
                  onClick={handleEvaluatePaperWithAI}
                  disabled={paperEvalLoading}
                  className="px-6 py-3 bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl text-xs shadow-xl shadow-indigo-600/30 transition-all flex items-center space-x-2 mx-auto disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4 text-amber-300 animate-spin-slow" />
                  <span>{paperEvalLoading ? 'Gemini 全卷分析诊断中...' : '生成 AI 智能阅卷诊断报告'}</span>
                </button>
              </div>
            )}

            {/* AI 全卷阅卷诊断报告 */}
            {paperEvalResult && (
              <div className="bg-slate-950 border border-indigo-500/40 rounded-2xl p-6 text-left space-y-5 shadow-2xl mt-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-2">
                  <div className="flex items-center space-x-2">
                    <Bot className="w-6 h-6 text-indigo-400" />
                    <h3 className="text-base font-bold text-white">Gemini 3.6 全真模考阅卷诊断报告</h3>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800 text-xs font-bold font-mono">
                    {paperEvalResult.percentileRank}
                  </span>
                </div>

                {/* 模块击穿能力表 */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-400 block uppercase">行测各模块得分与针对性复习策略：</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {paperEvalResult.moduleBreakdown.map((mod, idx) => (
                      <div key={idx} className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1">
                        <div className="flex justify-between font-bold">
                          <span className="text-slate-200">{mod.moduleName}</span>
                          <span className="text-emerald-400 font-mono">正确率: {mod.accuracyRate}%</span>
                        </div>
                        <p className="text-[11px] text-slate-400">{mod.advice}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 答题速度与做题节奏评级 */}
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs space-y-1">
                  <span className="font-bold text-amber-400 block">⏱️ 答题节奏与时间把控诊断：</span>
                  <p className="text-slate-300">{paperEvalResult.timeEfficiencyAnalysis}</p>
                </div>

                {/* 主考官点评 */}
                <div className="bg-indigo-950/40 p-4 rounded-xl border border-indigo-800/60 text-xs space-y-1">
                  <span className="font-bold text-indigo-300 block">👨‍🏫 主考官深度点评与拟录取展望：</span>
                  <p className="text-slate-200 font-medium leading-relaxed">{paperEvalResult.examinerCritique}</p>
                </div>

                {/* 7天冲刺策略 */}
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
                  <span className="font-bold text-emerald-400 block">🚀 7天个性化冲刺提升行动计划：</span>
                  <ul className="list-disc list-inside text-slate-300 space-y-1">
                    {paperEvalResult.weeklyStrategyPlan.map((plan, idx) => (
                      <li key={idx}>{plan}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <div className="flex justify-center space-x-3 pt-2">
              <button
                onClick={() => setSelectedPaper(null)}
                className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700"
              >
                返回真题试卷库
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Active 申论 Essay View
  if (activeEssay) {
    const essayTotalSeconds = 180 * 60; // 3 Hours
    const essayTimerConfig = getTimerAlertConfig(secondsRemaining, essayTotalSeconds);
    const essayTimeProgressPercent = Math.min(100, Math.max(0, ((essayTotalSeconds - secondsRemaining) / essayTotalSeconds) * 100));

    return (
      <div className="space-y-4">
        {/* Top Sticky Bar: Timer & Progress */}
        <div className={`p-4 rounded-2xl sticky top-20 z-30 shadow-xl border transition-all ${essayTimerConfig.bgColor}`}>
          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                if (confirm('确认提前退出申论实操？未保存答卷内容将丢失。')) {
                  setActiveEssay(null);
                }
              }}
              className="text-xs text-slate-300 hover:text-white flex items-center space-x-1 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>返回申论题库</span>
            </button>

            <div className="flex items-center space-x-3">
              <span className="text-xs font-bold text-indigo-300 hidden md:inline">
                {activeEssay.year}年 {activeEssay.region} - 申论大作文
              </span>

              {/* Dynamic Countdown Timer Display */}
              <div className="flex items-center space-x-2.5 bg-slate-950/90 px-3.5 py-1.5 rounded-xl border border-slate-800 shadow-inner">
                <Clock className={`w-4 h-4 ${essayTimerConfig.textColor}`} />
                <span className={`font-mono text-base font-bold ${essayTimerConfig.textColor}`}>
                  {formatTime(secondsRemaining)}
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${essayTimerConfig.badgeBg}`}>
                  {essayTimerConfig.badgeText}
                </span>
              </div>
            </div>

            <button
              onClick={handleGradeEssayWithAI}
              disabled={aiGradingLoading || !essayContent.trim()}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-bold rounded-xl text-xs shadow-md flex items-center space-x-1.5 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{aiGradingLoading ? '评估中...' : '提交 AI 批改'}</span>
            </button>
          </div>

          {/* Time Progress Line */}
          <div className="w-full bg-slate-950/60 h-1.5 rounded-full mt-3 overflow-hidden border border-slate-800/80">
            <div
              className={`h-full transition-all duration-1000 ${essayTimerConfig.progressBg}`}
              style={{ width: `${essayTimeProgressPercent}%` }}
            />
          </div>
        </div>

        {/* Dynamic Warning Notification Banner */}
        {essayTimerConfig.alertNotice && !isExamFinished && !alertDismissed && (
          <div className={`p-3.5 rounded-xl border text-xs flex items-center justify-between shadow-lg transition-all ${essayTimerConfig.bannerStyle}`}>
            <div className="flex items-center space-x-2.5">
              <essayTimerConfig.alertIcon className="w-4 h-4 shrink-0 animate-pulse" />
              <span className="font-bold">{essayTimerConfig.alertNotice}</span>
            </div>
            <button
              onClick={() => setAlertDismissed(true)}
              className="text-[10px] px-2 py-1 rounded bg-slate-950/40 hover:bg-slate-950/70 border border-slate-700/50 text-slate-200 font-mono shrink-0 ml-2"
            >
              已知晓
            </button>
          </div>
        )}

        {/* Material & Prompt Box */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <h2 className="text-lg font-bold text-white">{activeEssay.title}</h2>
          
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 leading-relaxed space-y-2">
            <div className="text-indigo-400 font-bold">给定资料：</div>
            {activeEssay.materials.map((m, idx) => (
              <p key={idx}>{m}</p>
            ))}
          </div>

          <div className="bg-emerald-950/30 border border-emerald-800/60 rounded-xl p-4 text-xs text-emerald-200 leading-relaxed">
            <strong>【作答要求】:</strong> {activeEssay.requirement}（字数: {activeEssay.wordLimit}，满分{activeEssay.totalScore}分）
          </div>
        </div>

        {/* Essay Input Textarea */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span>考生申论答卷编辑区：</span>
            <span className="font-mono text-indigo-400">{essayContent.length} 字</span>
          </div>

          <textarea
            value={essayContent}
            onChange={(e) => setEssayContent(e.target.value)}
            rows={14}
            placeholder="请在此输入您的申论大作文内容（建议写明题目、立意、分论点及总结）..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 leading-relaxed placeholder-slate-600"
          />

          <div className="flex justify-end">
            <button
              onClick={handleGradeEssayWithAI}
              disabled={aiGradingLoading || !essayContent.trim()}
              className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-bold rounded-xl text-xs shadow-lg flex items-center space-x-2 transition-all"
            >
              <Sparkles className="w-4 h-4 text-amber-300 animate-spin-slow" />
              <span>{aiGradingLoading ? 'Gemini 阅卷考官评估中...' : '提交 Gemini AI 深度批改'}</span>
            </button>
          </div>
        </div>

        {/* AI Grading Output Card */}
        {aiGradingResult && (
          <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <Bot className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Gemini 申论官方阅卷报告</h3>
                  <p className="text-xs text-slate-400">依据国家公务员考试《申论》评分规则拆解</p>
                </div>
              </div>

              <div className="bg-slate-950 border border-emerald-500/50 px-4 py-2 rounded-xl text-center">
                <span className="text-[10px] text-slate-400 uppercase block">批改综合得分</span>
                <span className="text-3xl font-extrabold text-emerald-400 font-mono">
                  {aiGradingResult.score} <span className="text-xs text-slate-500 font-normal">/ {aiGradingResult.totalScore}分</span>
                </span>
              </div>
            </div>

            {/* Score Dimensions Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                <span className="text-[11px] text-slate-400 block">立意切合度</span>
                <span className="text-lg font-bold text-indigo-400 font-mono">{aiGradingResult.dimensionScores.titleMatch}分</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                <span className="text-[11px] text-slate-400 block">结构逻辑</span>
                <span className="text-lg font-bold text-indigo-400 font-mono">{aiGradingResult.dimensionScores.logicStructure}分</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                <span className="text-[11px] text-slate-400 block">论证深度</span>
                <span className="text-lg font-bold text-indigo-400 font-mono">{aiGradingResult.dimensionScores.argumentation}分</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                <span className="text-[11px] text-slate-400 block">公文用语规范</span>
                <span className="text-lg font-bold text-indigo-400 font-mono">{aiGradingResult.dimensionScores.policyLanguage}分</span>
              </div>
            </div>

            {/* Analysis Paragraphs */}
            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <strong className="text-indigo-400 block mb-1">【考官总评】:</strong>
                <p>{aiGradingResult.summary}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-emerald-950/30 p-4 rounded-xl border border-emerald-800/50">
                  <strong className="text-emerald-400 block mb-2">【得分亮点】:</strong>
                  <ul className="list-disc list-inside space-y-1">
                    {aiGradingResult.strengths.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-rose-950/30 p-4 rounded-xl border border-rose-800/50">
                  <strong className="text-rose-400 block mb-2">【失分缺陷】:</strong>
                  <ul className="list-disc list-inside space-y-1">
                    {aiGradingResult.weaknesses.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-indigo-950/40 p-4 rounded-xl border border-indigo-800/50">
                <strong className="text-indigo-300 block mb-2">【高分升华范例段落】:</strong>
                <p className="italic text-slate-200">{aiGradingResult.revisedParagraph}</p>
              </div>
            </div>

          </div>
        )}
      </div>
    );
  }

  return null;
};
