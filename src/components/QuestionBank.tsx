import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  RotateCcw, 
  Bookmark, 
  BookmarkCheck, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  HelpCircle, 
  Layers, 
  Brain, 
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Flame,
  BookOpenCheck
} from 'lucide-react';
import { Question, QuestionFilter, ExamRegion, ExecutiveCategory, ExamSubject } from '../types';

interface QuestionBankProps {
  questions: Question[];
  bookmarks: string[];
  errorQuestionIds: string[];
  onToggleBookmark: (id: string) => void;
  onAddToEbbinghaus: (id: string) => void;
  onAddErrorLog: (qId: string, userAns: string, correctAns: string) => void;
}

const ALL_REGIONS: ExamRegion[] = [
  '国家公务员考试(国考)',
  '多省联考',
  '浙江省考',
  '江苏省考',
  '广东省考',
  '山东省考',
  '四川省考',
  '北京市考',
  '河南省考',
  '湖北省考',
  '湖南省考',
  '陕西省考',
  '福建省考',
  '安徽省考',
  '河北省考',
  '上海市考'
];

const ALL_CATEGORIES: (ExecutiveCategory | '申论综合')[] = [
  '常识判断',
  '言语理解与表达',
  '数量关系',
  '判断推理',
  '资料分析',
  '申论综合'
];

export const QuestionBank: React.FC<QuestionBankProps> = ({
  questions,
  bookmarks,
  errorQuestionIds,
  onToggleBookmark,
  onAddToEbbinghaus,
  onAddErrorLog
}) => {
  const [filter, setFilter] = useState<QuestionFilter>({
    keyword: '',
    yearRange: [2010, 2026],
    regions: [],
    subjects: [],
    categories: [],
    difficulties: [],
    onlyErrors: false,
    onlyBookmarked: false
  });

  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  // AI 举一反三 Modal state
  const [aiVariantLoading, setAiVariantLoading] = useState<Record<string, boolean>>({});
  const [aiVariants, setAiVariants] = useState<Record<string, any>>({});

  // Filter logic
  const filteredQuestions = useMemo(() => {
    return questions.filter(q => {
      // Keyword search
      if (filter.keyword.trim()) {
        const kw = filter.keyword.toLowerCase();
        const matchStem = q.stem.toLowerCase().includes(kw);
        const matchCode = q.code.toLowerCase().includes(kw);
        const matchKeyPoint = q.keyPoints.some(k => k.toLowerCase().includes(kw));
        const matchSource = q.source.toLowerCase().includes(kw);
        if (!matchStem && !matchCode && !matchKeyPoint && !matchSource) return false;
      }

      // Year range
      if (q.year < filter.yearRange[0] || q.year > filter.yearRange[1]) return false;

      // Regions
      if (filter.regions.length > 0 && !filter.regions.includes(q.region)) return false;

      // Subjects
      if (filter.subjects.length > 0 && !filter.subjects.includes(q.subject)) return false;

      // Categories
      if (filter.categories.length > 0 && !filter.categories.includes(q.category)) return false;

      // Difficulties
      if (filter.difficulties.length > 0 && !filter.difficulties.includes(q.difficulty)) return false;

      // Only Errors
      if (filter.onlyErrors && !errorQuestionIds.includes(q.id)) return false;

      // Only Bookmarked
      if (filter.onlyBookmarked && !bookmarks.includes(q.id)) return false;

      return true;
    });
  }, [questions, filter, bookmarks, errorQuestionIds]);

  const toggleRegion = (reg: ExamRegion) => {
    setFilter(prev => {
      const exists = prev.regions.includes(reg);
      return {
        ...prev,
        regions: exists ? prev.regions.filter(r => r !== reg) : [...prev.regions, reg]
      };
    });
  };

  const toggleCategory = (cat: ExecutiveCategory | '申论综合') => {
    setFilter(prev => {
      const exists = prev.categories.includes(cat);
      return {
        ...prev,
        categories: exists ? prev.categories.filter(c => c !== cat) : [...prev.categories, cat]
      };
    });
  };

  const handleSelectOption = (q: Question, optionLetter: string) => {
    setSelectedAnswers(prev => ({ ...prev, [q.id]: optionLetter }));
    if (optionLetter !== q.answer) {
      onAddErrorLog(q.id, optionLetter, q.answer);
      onAddToEbbinghaus(q.id);
    }
  };

  const handleFetchAiVariant = async (q: Question) => {
    setAiVariantLoading(prev => ({ ...prev, [q.id]: true }));
    try {
      const res = await fetch('/api/gemini/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionText: q.stem,
          options: q.options,
          correctAnswer: q.answer,
          userAnswer: selectedAnswers[q.id],
          subject: q.subject,
          type: q.category
        })
      });
      const data = await res.json();
      setAiVariants(prev => ({ ...prev, [q.id]: data }));
    } catch (err) {
      console.error('Failed to generate AI variant:', err);
    } finally {
      setAiVariantLoading(prev => ({ ...prev, [q.id]: false }));
    }
  };

  const resetFilters = () => {
    setFilter({
      keyword: '',
      yearRange: [2010, 2025],
      regions: [],
      subjects: [],
      categories: [],
      difficulties: [],
      onlyErrors: false,
      onlyBookmarked: false
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Search Bar & Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
                <BookOpenCheck className="w-7 h-7 text-indigo-400" />
                <span>近15年国省考真题库智能检索</span>
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                支持2010-2025年行测（常识/言语/数量/判断/资料）与申论全维度精准筛选与AI深度举一反三
              </p>
            </div>

            {/* Quick Stat Badges */}
            <div className="flex items-center space-x-3 text-xs">
              <div className="bg-slate-800/90 border border-slate-700/80 rounded-xl px-3 py-2 text-slate-300">
                收录题目 <span className="font-bold text-indigo-400 text-sm">{questions.length}</span> 道
              </div>
              <div className="bg-slate-800/90 border border-slate-700/80 rounded-xl px-3 py-2 text-slate-300">
                已检索匹配 <span className="font-bold text-emerald-400 text-sm">{filteredQuestions.length}</span> 道
              </div>
            </div>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
            <input
              type="text"
              value={filter.keyword}
              onChange={(e) => setFilter(prev => ({ ...prev, keyword: e.target.value }))}
              placeholder="搜索考点、关键字（如：新质生产力、行政处罚、基期量计算、逆否命题、主要矛盾...）"
              className="w-full pl-12 pr-28 py-3 bg-slate-950/80 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
            {filter.keyword && (
              <button
                onClick={() => setFilter(prev => ({ ...prev, keyword: '' }))}
                className="absolute right-12 top-3 text-slate-400 hover:text-white text-xs bg-slate-800 px-2 py-1 rounded-md"
              >
                清除
              </button>
            )}
            <button
              onClick={() => setShowFiltersMobile(!showFiltersMobile)}
              className="md:hidden absolute right-3 top-2.5 text-xs bg-indigo-600 hover:bg-indigo-500 text-white p-1.5 rounded-lg flex items-center space-x-1"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Filter Panel */}
      <div className={`bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-5 ${showFiltersMobile ? 'block' : 'hidden md:block'}`}>
        
        {/* Row 1: Years & Subject & Mode Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-4 border-b border-slate-800">
          {/* Year Range Slider */}
          <div>
            <div className="flex justify-between items-center text-xs text-slate-300 mb-2 font-medium">
              <span>试题年份跨度</span>
              <span className="text-indigo-400 font-bold">{filter.yearRange[0]}年 - {filter.yearRange[1]}年</span>
            </div>
            <div className="flex items-center space-x-3">
              <input
                type="range"
                min={2010}
                max={2025}
                value={filter.yearRange[0]}
                onChange={(e) => setFilter(prev => ({ ...prev, yearRange: [Number(e.target.value), prev.yearRange[1]] }))}
                className="w-full accent-indigo-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
              <input
                type="range"
                min={2010}
                max={2025}
                value={filter.yearRange[1]}
                onChange={(e) => setFilter(prev => ({ ...prev, yearRange: [prev.yearRange[0], Number(e.target.value)] }))}
                className="w-full accent-indigo-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* Subject Filter */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">考试科目</label>
            <div className="flex space-x-2">
              {(['全部', '行测', '申论'] as const).map((sub) => {
                const isSelected = sub === '全部' 
                  ? filter.subjects.length === 0 
                  : filter.subjects.includes(sub as ExamSubject);
                return (
                  <button
                    key={sub}
                    onClick={() => {
                      if (sub === '全部') setFilter(prev => ({ ...prev, subjects: [] }));
                      else setFilter(prev => ({ ...prev, subjects: [sub as ExamSubject] }));
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {sub}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Filter Toggles */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">专项刷题模式</label>
            <div className="flex space-x-2">
              <button
                onClick={() => setFilter(prev => ({ ...prev, onlyErrors: !prev.onlyErrors }))}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center space-x-1 transition-all ${
                  filter.onlyErrors
                    ? 'bg-rose-600/30 text-rose-300 border-rose-500/50'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-rose-400" />
                <span>仅看我的错题</span>
              </button>
              <button
                onClick={() => setFilter(prev => ({ ...prev, onlyBookmarked: !prev.onlyBookmarked }))}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center space-x-1 transition-all ${
                  filter.onlyBookmarked
                    ? 'bg-amber-600/30 text-amber-300 border-amber-500/50'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5 text-amber-400" />
                <span>仅看我的收藏</span>
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: Region Filter */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span>招考省份 / 考试类型</span>
            {filter.regions.length > 0 && (
              <button
                onClick={() => setFilter(prev => ({ ...prev, regions: [] }))}
                className="text-indigo-400 hover:underline"
              >
                重置地区选框
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {ALL_REGIONS.map((reg) => {
              const isSelected = filter.regions.includes(reg);
              return (
                <button
                  key={reg}
                  onClick={() => toggleRegion(reg)}
                  className={`px-2.5 py-1 rounded-lg text-xs border transition-all ${
                    isSelected
                      ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/50 font-medium'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {reg}
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 3: Category Filter */}
        <div className="space-y-2 pt-2 border-t border-slate-800/80">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span>行测/申论 五大核心模块</span>
            {filter.categories.length > 0 && (
              <button
                onClick={() => setFilter(prev => ({ ...prev, categories: [] }))}
                className="text-indigo-400 hover:underline"
              >
                重置模块选框
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {ALL_CATEGORIES.map((cat) => {
              const isSelected = filter.categories.includes(cat);
              return (
                <button
                  key={cat}
                  onClick={() => toggleCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs border transition-all ${
                    isSelected
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 font-medium'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Reset All Filters Footer */}
        <div className="flex justify-end pt-2 border-t border-slate-800">
          <button
            onClick={resetFilters}
            className="text-xs text-slate-400 hover:text-slate-200 flex items-center space-x-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>重置所有检索条件</span>
          </button>
        </div>
      </div>

      {/* Question Results List */}
      <div className="space-y-4">
        {filteredQuestions.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
            <HelpCircle className="w-12 h-12 text-slate-600 mx-auto mb-3 animate-bounce" />
            <p className="text-base font-medium text-slate-300">未找到符合当前筛选条件的真题</p>
            <p className="text-xs text-slate-500 mt-1">请尝试放宽年份限制或重置检索选项</p>

            <button
              onClick={resetFilters}
              className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-medium shadow-md transition-all"
            >
              一键重置筛选
            </button>
          </div>
        ) : (
          filteredQuestions.map((q, idx) => {
            const isBookmarked = bookmarks.includes(q.id);
            const userSelected = selectedAnswers[q.id];
            const isExpanded = expandedSolutions[q.id];
            const isWrong = userSelected && userSelected !== q.answer;
            const isCorrect = userSelected && userSelected === q.answer;
            const aiVariant = aiVariants[q.id];
            const isAiLoading = aiVariantLoading[q.id];

            return (
              <div
                key={q.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md hover:border-slate-700 transition-all space-y-4"
              >
                {/* Question Header Metadata */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-bold">
                      #{idx + 1} [{q.code}]
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {q.year}年
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {q.region}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                      {q.category}
                    </span>
                    <span className="text-amber-400 font-semibold">
                      难度 {'★'.repeat(q.difficulty)}
                    </span>
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onToggleBookmark(q.id)}
                      className={`p-1.5 rounded-lg border text-xs flex items-center space-x-1 transition-all ${
                        isBookmarked
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      {isBookmarked ? (
                        <>
                          <BookmarkCheck className="w-4 h-4 text-amber-400" />
                          <span className="hidden sm:inline">已收藏</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-4 h-4" />
                          <span className="hidden sm:inline">收藏</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Materials section if any */}
                {q.materials && q.materials.length > 0 && (
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 leading-relaxed space-y-2">
                    <div className="text-indigo-400 font-bold mb-1 flex items-center space-x-1">
                      <Layers className="w-3.5 h-3.5" />
                      <span>给定材料 / 资料分析源数据：</span>
                    </div>
                    {q.materials.map((mat, mIdx) => (
                      <p key={mIdx}>{mat}</p>
                    ))}
                  </div>
                )}

                {/* Question Stem */}
                <div className="text-slate-100 font-medium text-sm leading-relaxed whitespace-pre-line">
                  {q.stem}
                </div>

                {/* Options List for Multiple Choice */}
                {q.options && q.options.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    {q.options.map((opt) => {
                      const letter = opt.trim().charAt(0);
                      const isOptionSelected = userSelected === letter;
                      const isThisCorrect = q.answer === letter;

                      let btnStyle = 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700';

                      if (userSelected) {
                        if (isThisCorrect) {
                          btnStyle = 'bg-emerald-950/80 border-emerald-500 text-emerald-200 font-medium ring-1 ring-emerald-500';
                        } else if (isOptionSelected) {
                          btnStyle = 'bg-rose-950/80 border-rose-500 text-rose-200 font-medium ring-1 ring-rose-500';
                        }
                      }

                      return (
                        <button
                          key={opt}
                          onClick={() => handleSelectOption(q, letter)}
                          className={`w-full text-left p-3 rounded-xl border text-xs leading-snug transition-all flex items-start space-x-2 ${btnStyle}`}
                        >
                          <span className="font-bold font-mono">{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Feedback Indicator */}
                {userSelected && (
                  <div className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
                    isCorrect 
                      ? 'bg-emerald-950/40 border-emerald-800/80 text-emerald-300' 
                      : 'bg-rose-950/40 border-rose-800/80 text-rose-300'
                  }`}>
                    <div className="flex items-center space-x-2">
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span>回答正确！正确答案：<strong className="font-mono text-sm">{q.answer}</strong></span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-rose-400" />
                          <span>回答错误。你的选择：<strong className="font-mono">{userSelected}</strong>，正确答案：<strong className="font-mono text-sm">{q.answer}</strong> (已自动加入艾宾浩斯复习队列)</span>
                        </>
                      )}
                    </div>

                    <button
                      onClick={() => setExpandedSolutions(prev => ({ ...prev, [q.id]: !prev[q.id] }))}
                      className="text-xs underline font-medium text-indigo-300 hover:text-indigo-200"
                    >
                      {isExpanded ? '收起解析' : '查看详尽解析'}
                    </button>
                  </div>
                )}

                {/* Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                    <span className="text-slate-500">考点标签：</span>
                    {q.keyPoints.map(kp => (
                      <span key={kp} className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                        {kp}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center space-x-2">
                    {/* Toggle Solution button */}
                    <button
                      onClick={() => setExpandedSolutions(prev => ({ ...prev, [q.id]: !prev[q.id] }))}
                      className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center space-x-1"
                    >
                      <span>{isExpanded ? '隐藏解析' : '展开解析'}</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>

                    {/* Gemini AI Variant Button */}
                    <button
                      onClick={() => handleFetchAiVariant(q)}
                      disabled={isAiLoading}
                      className="text-xs px-3 py-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-medium shadow-md flex items-center space-x-1 transition-all"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                      <span>{isAiLoading ? 'AI生成变式中...' : 'AI 举一反三变式训练'}</span>
                    </button>
                  </div>
                </div>

                {/* Expanded Solution Drawer */}
                {isExpanded && (
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs space-y-3 mt-3">
                    <div className="flex items-center justify-between text-indigo-400 font-bold border-b border-slate-800 pb-2">
                      <span>题目名师标准解析：</span>
                      <span>来源: {q.source}</span>
                    </div>
                    <div className="text-slate-300 leading-relaxed whitespace-pre-line">
                      {q.explanation}
                    </div>
                  </div>
                )}

                {/* Gemini AI Variant Box */}
                {aiVariant && (
                  <div className="bg-indigo-950/40 border border-indigo-500/40 rounded-xl p-5 space-y-3 mt-3 relative overflow-hidden">
                    <div className="flex items-center space-x-2 text-indigo-300 font-bold text-xs">
                      <Brain className="w-4 h-4 text-indigo-400" />
                      <span>Gemini AI 智能深度剖析与演练变式：</span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      <strong>【解题秒杀技巧】:</strong> {aiVariant.keyTechnique}
                    </p>

                    {aiVariant.similarQuestion && (
                      <div className="bg-slate-900 border border-indigo-500/30 rounded-xl p-4 space-y-2 mt-2">
                        <div className="text-amber-300 font-bold text-xs flex items-center space-x-1">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{aiVariant.similarQuestion.title || '同考点巩固变式题'}</span>
                        </div>
                        <p className="text-xs text-slate-200 font-medium">
                          {aiVariant.similarQuestion.stem}
                        </p>
                        {aiVariant.similarQuestion.options && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                            {aiVariant.similarQuestion.options.map((opt: string) => (
                              <div key={opt} className="bg-slate-950 p-2 rounded-lg text-xs text-slate-300 border border-slate-800">
                                {opt}
                              </div>
                            ))}
                          </div>
                        )}
                        <div className="text-xs text-emerald-400 pt-2 font-mono">
                          答案: {aiVariant.similarQuestion.answer} | 解析: {aiVariant.similarQuestion.explanation}
                        </div>
                      </div>
                    )}
                  </div>
                )}

              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
