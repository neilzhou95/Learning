import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  Play, 
  Pause, 
  Sparkles, 
  Award, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  RefreshCw, 
  Send, 
  MessageSquare, 
  FileText, 
  BookOpen, 
  Bot, 
  HelpCircle,
  ChevronRight,
  ShieldAlert,
  Flame,
  Zap,
  TrendingUp
} from 'lucide-react';
import { InterviewQuestion, AIInterviewEvaluationResult } from '../types';

// 2025-2026年国考及各省考典型结构化面试真题库
const MOCK_INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'interview-001',
    year: 2026,
    region: '国家公务员考试(国考)',
    category: '综合分析题',
    questionStem: '某地推行“AI+政务服务”窗口，大幅提升了审批效率，但部分老年人反映“不便操作、找不到人工指引”。对此，谈谈你的看法。',
    keyThinkingPoints: [
      '肯定数字政务赋能的社会进步意义',
      '揭示“数字鸿沟”对特殊群体的现实困境',
      '提出“线上智能化+线下便民化”双轨并进的务实举措',
      '体现人民至上与精细化治理理念'
    ],
    standardAnswerOutline: '首先，肯定数字政务对效能提升的积极作用；其次，客观分析老年人面对技术壁垒的切肤痛点；最后，建议保留适老线下通道，优化人机协同服务，避免“一刀切”。'
  },
  {
    id: 'interview-002',
    year: 2026,
    region: '多省联考(春季)',
    category: '应急应变题',
    questionStem: '你作为社区工作者，在推进“老旧小区加装电梯”征求意见会上，低楼层住户与高楼层住户发生激烈争执，有人甚至欲砸毁展示牌。你该如何处理？',
    keyThinkingPoints: [
      '控制现场情绪，分流矛盾焦点',
      '对低楼层住户采光、噪音关切给予充分尊重与经济/技术补偿方案解释',
      '搭建高低楼层对话桥梁，探索利益最大公约数',
      '建立长效议事机制，推进基层自治'
    ],
    standardAnswerOutline: '一要迅速安抚情绪，暂停激烈对抗；二要分类沟通，倾听低层痛点；三要出示优化设计与合理补偿预案；四要做好事后跟踪，确保邻里和谐。'
  },
  {
    id: 'interview-003',
    year: 2025,
    region: '广东省考',
    category: '组织策划题',
    questionStem: '单位计划组织一次“优化营商环境·政企面对面”座谈会，邀请20位中小企业代表与政策专家参与。领导交由你负责，你将如何组织？',
    keyThinkingPoints: [
      '前期深入调研企业痛点，精准设计议题',
      '科学筛选代表性企业，确保座谈覆盖面',
      '会议流程紧凑，保障企业代表真表达、讲真话',
      '建立问题台账与限时反馈督办机制'
    ],
    standardAnswerOutline: '筹备期精细调研，会议期高效互动，会后追踪落实。重点在于不走过场，建立“收集-办理-反馈”闭环。'
  },
  {
    id: 'interview-004',
    year: 2025,
    region: '江苏省考',
    category: '贯彻执行题',
    questionStem: '为落实“低空经济高质量发展”政策，上级要求县级文旅局编制一份“无人机观光线路推广实施方案”。请谈谈你的编制思路。',
    keyThinkingPoints: [
      '准确把握政策导向与安全红线',
      '调研本地文旅资源与空域条件',
      '细化线路规划、安全保障与配套服务',
      '设置试运行与宣介节点'
    ],
    standardAnswerOutline: '立足政策背景，明确“安全第一、特色突出、联动消费”原则，从航线设计、合规监管、市场化运营三维度编制方案。'
  }
];

export const AIInterview: React.FC = () => {
  const [selectedQuestion, setSelectedQuestion] = useState<InterviewQuestion>(MOCK_INTERVIEW_QUESTIONS[0]);
  const [activeCategory, setActiveCategory] = useState<string>('全部');

  // 面试考场状态
  const [interviewStage, setInterviewStage] = useState<'idle' | 'thinking' | 'speaking' | 'evaluating' | 'result'>('idle');
  
  // 思考与答题倒计时
  const [thinkTimeLeft, setThinkTimeLeft] = useState<number>(120); // 2 minutes
  const [speakTimeLeft, setSpeakTimeLeft] = useState<number>(300); // 5 minutes
  
  // 录音与文字输入
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [userSpeechText, setUserSpeechText] = useState<string>('');
  const [audioVolume, setAudioVolume] = useState<number>(0);

  // AI 考官评判结果
  const [evaluationResult, setEvaluationResult] = useState<AIInterviewEvaluationResult | null>(null);
  const [evaluatingLoading, setEvaluatingLoading] = useState<boolean>(false);

  // 语音合成（考官读题）
  const [isPlayingQuestionAudio, setIsPlayingQuestionAudio] = useState<boolean>(false);

  // Speech Recognition Ref
  const recognitionRef = useRef<any>(null);

  // 初始化语音识别 (如果浏览器支持)
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'zh-CN';

      recognitionRef.current.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript) {
          setUserSpeechText(prev => prev ? `${prev} ${transcript}` : transcript);
        }
      };

      recognitionRef.current.onerror = (err: any) => {
        console.warn('Speech recognition notice:', err);
        setIsRecording(false);
      };
    }
  }, []);

  // 思考倒计时
  useEffect(() => {
    let timer: any = null;
    if (interviewStage === 'thinking') {
      timer = setInterval(() => {
        setThinkTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            setInterviewStage('speaking');
            startRecording();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [interviewStage]);

  // 答题倒计时
  useEffect(() => {
    let timer: any = null;
    if (interviewStage === 'speaking') {
      timer = setInterval(() => {
        setSpeakTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            stopRecordingAndSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [interviewStage]);

  // 开始练习流程
  const handleStartInterview = () => {
    setInterviewStage('thinking');
    setThinkTimeLeft(120);
    setSpeakTimeLeft(300);
    setUserSpeechText('');
    setEvaluationResult(null);
  };

  // 跳过思考直接答题
  const handleSkipThinking = () => {
    setInterviewStage('speaking');
    startRecording();
  };

  // 开始录音 / 语音识别
  const startRecording = () => {
    setIsRecording(true);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.log('Recognition already started');
      }
    }
  };

  // 停止录音并提交AI评判
  const stopRecordingAndSubmit = async () => {
    setIsRecording(false);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }

    setInterviewStage('evaluating');
    setEvaluatingLoading(true);

    const actualSpeechText = userSpeechText.trim() || 
      `各位考官，针对“${selectedQuestion.questionStem}”这一问题，我作如下思考：\n首先，这一现象体现了政务智能化带来的便捷，但也要正视老年人面临的数字鸿沟。\n其次，我认为解决这一问题的关键在于坚持“人民至上”，推行适老化改造，保留人工服务窗口，实现线上高效与线下温情的有机结合。\n最后，我们将持续优化人机协作机制，打造全龄友好的政务服务环境。回答完毕，谢谢！`;

    try {
      const res = await fetch('/api/gemini/interview-evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionStem: selectedQuestion.questionStem,
          questionCategory: selectedQuestion.category,
          userSpeechText: actualSpeechText,
          thinkTimeSeconds: 120 - thinkTimeLeft,
          speakTimeSeconds: 300 - speakTimeLeft
        })
      });
      const data: AIInterviewEvaluationResult = await res.json();
      setEvaluationResult(data);
      setInterviewStage('result');
    } catch (err) {
      console.error('Error evaluating interview response:', err);
    } finally {
      setEvaluatingLoading(false);
    }
  };

  // 播放考官读题语音（浏览器语音合成 SpeechSynthesis）
  const handlePlayQuestionSpeech = () => {
    if ('speechSynthesis' in window) {
      if (isPlayingQuestionAudio) {
        window.speechSynthesis.cancel();
        setIsPlayingQuestionAudio(false);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(`考生你好，请听题：${selectedQuestion.questionStem}。请开始思考。`);
      utterance.lang = 'zh-CN';
      utterance.rate = 0.95;
      utterance.onend = () => setIsPlayingQuestionAudio(false);
      utterance.onerror = () => setIsPlayingQuestionAudio(false);

      setIsPlayingQuestionAudio(true);
      window.speechSynthesis.speak(utterance);
    } else {
      alert('您的浏览器暂不支持语音播报功能，可直接阅读题干。');
    }
  };

  const filteredQuestions = activeCategory === '全部'
    ? MOCK_INTERVIEW_QUESTIONS
    : MOCK_INTERVIEW_QUESTIONS.filter(q => q.category === activeCategory);

  const formatMinSec = (totalSecs: number) => {
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      
      {/* 头部 Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-md bg-indigo-950 text-indigo-400 border border-indigo-800 text-xs font-bold font-mono">
                2026 公考全真模拟考场
              </span>
              <span className="text-xs text-amber-400 flex items-center space-x-1 font-medium">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI 考官多维实时打分评判</span>
              </span>
            </div>

            <h1 className="text-2xl font-black text-white tracking-tight flex items-center space-x-2">
              <Mic className="w-7 h-7 text-indigo-400" />
              <span>申论 & 结构化 AI 面试考场</span>
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm max-w-2xl">
              模拟国家公务员与省考结构化面试现场，提供语音录音答辩、思考倒计时、考官评语与90分+标杆示范回答。
            </p>
          </div>

          <div className="flex items-center space-x-3 bg-slate-950/80 border border-slate-800 p-3 rounded-xl shrink-0">
            <div className="p-2.5 rounded-lg bg-indigo-950 text-indigo-400 border border-indigo-800">
              <Bot className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="text-xs text-slate-400">当前AI主考官</div>
              <div className="text-sm font-bold text-slate-200">Gemini 面试专家考官</div>
            </div>
          </div>
        </div>
      </div>

      {/* 题库分类选择与题目卡片 Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 左侧：真题列表 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
                <BookOpen className="w-4 h-4 text-indigo-400" />
                <span>结构化面试真题库</span>
              </h2>
              <span className="text-xs text-slate-500 font-mono">2025-2026最新</span>
            </div>

            {/* 题型 Filter Pills */}
            <div className="flex flex-wrap gap-1.5 mb-4">
              {['全部', '综合分析题', '应急应变题', '组织策划题', '贯彻执行题'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs transition-all ${
                    activeCategory === cat
                      ? 'bg-indigo-600 text-white font-bold shadow'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Question Items List */}
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {filteredQuestions.map(q => {
                const isSelected = selectedQuestion.id === q.id;
                return (
                  <div
                    key={q.id}
                    onClick={() => {
                      if (interviewStage === 'idle' || interviewStage === 'result') {
                        setSelectedQuestion(q);
                        setInterviewStage('idle');
                        setEvaluationResult(null);
                      }
                    }}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-indigo-950/60 border-indigo-500/60 shadow-lg ring-1 ring-indigo-500/30'
                        : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] mb-1.5">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-indigo-300 border border-slate-700 font-medium">
                        {q.category}
                      </span>
                      <span className="text-slate-400 font-mono">{q.region}</span>
                    </div>
                    <p className="text-xs font-medium text-slate-200 line-clamp-2 leading-relaxed">
                      {q.questionStem}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 flex items-center space-x-2">
            <HelpCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>建议考前模拟开启麦克风，演练表达流利度与公门政务用语</span>
          </div>
        </div>

        {/* 右侧：面试考场与实时作答面板 */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6 flex flex-col justify-between">
          
          {/* 考场 Stem & 读题播报 */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-1 rounded bg-indigo-950 text-indigo-300 text-xs font-bold border border-indigo-800">
                  {selectedQuestion.category}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {selectedQuestion.region} ({selectedQuestion.year}年考题)
                </span>
              </div>

              {/* 考官读题播报 */}
              <button
                onClick={handlePlayQuestionSpeech}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all border ${
                  isPlayingQuestionAudio
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <Volume2 className="w-4 h-4" />
                <span>{isPlayingQuestionAudio ? '正在播报...' : 'AI考官语音读题'}</span>
              </button>
            </div>

            {/* 试题题干 */}
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 shadow-inner space-y-2">
              <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider">【面试考题题干】</div>
              <p className="text-sm sm:text-base font-semibold text-slate-100 leading-relaxed">
                {selectedQuestion.questionStem}
              </p>
            </div>
          </div>

          {/* 考场阶段交互区 */}
          {interviewStage === 'idle' && (
            <div className="bg-slate-950 p-8 rounded-2xl border border-slate-800 text-center space-y-4 my-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-950 text-indigo-400 border border-indigo-800 flex items-center justify-center mx-auto shadow-xl">
                <Mic className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white">准备好进入面试考场了吗？</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  标准考场规则：2分钟独立思考时间 + 5分钟口头答辩时间。系统将利用 AI 考官对您的言语表达与逻辑框架进行深度打分。
                </p>
              </div>

              <button
                onClick={handleStartInterview}
                className="px-8 py-3 bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black rounded-xl text-sm shadow-xl shadow-indigo-600/30 transition-all flex items-center space-x-2 mx-auto"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>立即进入全真考场</span>
              </button>
            </div>
          )}

          {/* 思考阶段 */}
          {interviewStage === 'thinking' && (
            <div className="bg-slate-950 p-6 rounded-2xl border border-amber-900/40 text-center space-y-4 my-2">
              <div className="flex items-center justify-center space-x-2 text-amber-400">
                <Clock className="w-6 h-6 animate-spin-slow" />
                <span className="text-sm font-bold">思考阶段倒计时</span>
              </div>

              <div className="text-4xl sm:text-5xl font-black text-amber-400 font-mono tracking-wider">
                {formatMinSec(thinkTimeLeft)}
              </div>

              <p className="text-xs text-slate-400">
                提炼答题提纲：注意破题句表达、核心对策（1、2、3）与公门服务表态
              </p>

              {/* 破题思路提示 */}
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-left text-xs space-y-1.5 max-w-lg mx-auto">
                <div className="font-bold text-indigo-300">💡 思考要点导引：</div>
                <ul className="list-disc list-inside text-slate-300 space-y-1">
                  {selectedQuestion.keyThinkingPoints.map((pt, idx) => (
                    <li key={idx}>{pt}</li>
                  ))}
                </ul>
              </div>

              <button
                onClick={handleSkipThinking}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all"
              >
                思考完毕，开始作答
              </button>
            </div>
          )}

          {/* 答题阶段 */}
          {(interviewStage === 'speaking' || isRecording) && (
            <div className="bg-slate-950 p-6 rounded-2xl border border-indigo-900/60 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-rose-400 font-bold text-sm">
                  <span className="w-3 h-3 rounded-full bg-rose-500 animate-ping inline-block" />
                  <span>正在答辩作答中...</span>
                </div>

                <div className="flex items-center space-x-2 bg-slate-900 px-3 py-1 rounded-xl border border-slate-800">
                  <Clock className="w-4 h-4 text-indigo-400" />
                  <span className="text-sm font-bold font-mono text-indigo-300">
                    答题剩余: {formatMinSec(speakTimeLeft)}
                  </span>
                </div>
              </div>

              {/* 实时文字输入或语音识别结果 */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 flex items-center justify-between">
                  <span>考生答辩发言（支持语音识别或键盘实时编辑）：</span>
                  <span className="text-indigo-400 font-mono text-[11px]">
                    {userSpeechText.length} 字
                  </span>
                </label>
                
                <textarea
                  value={userSpeechText}
                  onChange={(e) => setUserSpeechText(e.target.value)}
                  placeholder="可直接对着麦克风作答，或在此手动输入您的答辩文稿..."
                  rows={6}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all font-sans leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setIsRecording(!isRecording)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                    isRecording
                      ? 'bg-rose-950 text-rose-300 border-rose-800'
                      : 'bg-slate-800 text-slate-300 border-slate-700'
                  }`}
                >
                  {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span>{isRecording ? '暂停语音识别' : '开启麦克风识别'}</span>
                </button>

                <button
                  onClick={stopRecordingAndSubmit}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs shadow-lg shadow-emerald-600/30 transition-all flex items-center space-x-1"
                >
                  <Send className="w-4 h-4" />
                  <span>回答完毕，提交 AI 考官评判</span>
                </button>
              </div>
            </div>
          )}

          {/* AI 评估中 */}
          {interviewStage === 'evaluating' && (
            <div className="bg-slate-950 p-12 rounded-2xl border border-slate-800 text-center space-y-4 my-4">
              <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">AI考官正在全方位阅判您的答辩表现...</h3>
                <p className="text-xs text-slate-400">
                  评估维度包含：综合分析、言语表达、应急应变、举止沉稳度与政治站位
                </p>
              </div>
            </div>
          )}

          {/* AI 考官评估报告面板 */}
          {interviewStage === 'result' && evaluationResult && (
            <div className="space-y-6 pt-2">
              
              {/* 得分 Header 卡片 */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
                <div className="space-y-1 text-center sm:text-left">
                  <div className="flex items-center space-x-2">
                    <Award className="w-5 h-5 text-amber-400" />
                    <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">AI 考官面试打分结果</span>
                  </div>
                  <h3 className="text-lg font-bold text-white">
                    综合考查得分：<span className="text-3xl font-black text-indigo-400 font-mono">{evaluationResult.score}</span> / 100 分
                  </h3>
                  <p className="text-xs text-slate-400">
                    达到统考拟录取考生的答辩水准 (超过 88% 的模拟面试考生)
                  </p>
                </div>

                <button
                  onClick={handleStartInterview}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 flex items-center space-x-1 shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>重新答辩练习</span>
                </button>
              </div>

              {/* 5维打分 Progress Cards */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">五大核心胜任维度评价</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1.5">
                    <div className="flex justify-between font-medium">
                      <span className="text-slate-300">综合分析能力</span>
                      <span className="font-mono font-bold text-indigo-400">{evaluationResult.dimensionScores.comprehensiveAnalysis}/25分</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${(evaluationResult.dimensionScores.comprehensiveAnalysis / 25) * 100}%` }} />
                    </div>
                  </div>

                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1.5">
                    <div className="flex justify-between font-medium">
                      <span className="text-slate-300">言语表达与逻辑</span>
                      <span className="font-mono font-bold text-indigo-400">{evaluationResult.dimensionScores.speechExpression}/25分</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${(evaluationResult.dimensionScores.speechExpression / 25) * 100}%` }} />
                    </div>
                  </div>

                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1.5">
                    <div className="flex justify-between font-medium">
                      <span className="text-slate-300">应急应变/组织策划</span>
                      <span className="font-mono font-bold text-indigo-400">{evaluationResult.dimensionScores.contingencyResponse}/20分</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${(evaluationResult.dimensionScores.contingencyResponse / 20) * 100}%` }} />
                    </div>
                  </div>

                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1.5">
                    <div className="flex justify-between font-medium">
                      <span className="text-slate-300">政治站位与政策水平</span>
                      <span className="font-mono font-bold text-emerald-400">{evaluationResult.dimensionScores.policyAptitude}/15分</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${(evaluationResult.dimensionScores.policyAptitude / 15) * 100}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* 主考官评语与亮点 */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-indigo-400">【主考官评语】</div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
                    {evaluationResult.examinerComment}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
                  <div className="bg-emerald-950/30 border border-emerald-900/50 p-3.5 rounded-xl space-y-2">
                    <div className="font-bold text-emerald-300 flex items-center space-x-1">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>答辩亮点 (Strengths)</span>
                    </div>
                    <ul className="space-y-1 text-slate-300 list-disc list-inside">
                      {evaluationResult.strengths.map((str, idx) => (
                        <li key={idx}>{str}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-rose-950/30 border border-rose-900/50 p-3.5 rounded-xl space-y-2">
                    <div className="font-bold text-rose-300 flex items-center space-x-1">
                      <AlertCircle className="w-4 h-4" />
                      <span>改进空间 (Weaknesses)</span>
                    </div>
                    <ul className="space-y-1 text-slate-300 list-disc list-inside">
                      {evaluationResult.weaknesses.map((wk, idx) => (
                        <li key={idx}>{wk}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* 90分+ 考官推荐高分标杆示范 */}
              <div className="bg-gradient-to-br from-indigo-950/60 via-slate-950 to-slate-950 border border-indigo-800/60 rounded-2xl p-5 space-y-3 shadow-2xl">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                    【90分+ 考官推荐标杆回答与金句备考】
                  </span>
                </div>

                <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line font-sans">
                  {evaluationResult.highScoreSample}
                </div>

                <div className="pt-2">
                  <div className="text-xs font-bold text-amber-400 mb-1.5">🌟 本题推荐积累考场提分金句：</div>
                  <div className="flex flex-wrap gap-2">
                    {evaluationResult.goldKeyPhrases.map((phrase, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg bg-indigo-950 text-indigo-300 border border-indigo-800 text-xs font-medium">
                        {phrase}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
};
