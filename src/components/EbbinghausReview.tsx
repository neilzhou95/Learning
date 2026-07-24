import React, { useState } from 'react';
import { 
  BrainCircuit, 
  RotateCcw, 
  CheckCircle, 
  XCircle, 
  HelpCircle, 
  Calendar, 
  TrendingUp, 
  Sparkles, 
  ChevronRight,
  ShieldAlert,
  Award
} from 'lucide-react';
import { EbbinghausItem, Question } from '../types';
import { processEbbinghausReview, EBBINGHAUS_STAGE_LABELS, calculateRetention } from '../data/ebbinghaus';

interface EbbinghausReviewProps {
  ebbinghausItems: EbbinghausItem[];
  questions: Question[];
  onUpdateEbbinghausItem: (updated: EbbinghausItem) => void;
}

export const EbbinghausReview: React.FC<EbbinghausReviewProps> = ({
  ebbinghausItems,
  questions,
  onUpdateEbbinghausItem
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  // Filter due items or active learning items
  const activeItems = ebbinghausItems.filter(item => item.status !== 'mastered');
  const currentItem = activeItems[currentIndex];
  const currentQuestion = currentItem ? questions.find(q => q.id === currentItem.questionId) : null;

  const handleReviewAction = (result: 'forgot' | 'unsure' | 'mastered') => {
    if (!currentItem) return;
    const updated = processEbbinghausReview(currentItem, result);
    onUpdateEbbinghausItem(updated);
    setShowAnswer(false);

    if (currentIndex >= activeItems.length - 1) {
      setCurrentIndex(0);
    }
  };

  const calculateOverallRetention = () => {
    if (ebbinghausItems.length === 0) return 100;
    const total = ebbinghausItems.reduce((acc, curr) => acc + calculateRetention(curr.lastReviewedAt, curr.stage), 0);
    return Math.round(total / ebbinghausItems.length);
  };

  return (
    <div className="space-y-6">
      
      {/* Banner & Memory Analytics Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
              <BrainCircuit className="w-7 h-7 text-indigo-400" />
              <span>艾宾浩斯遗忘曲线个性化复习</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              基于德国心理学家艾宾浩斯记忆遗忘规律算法，在黄金临界点自动推送今日到期错题，实现抗遗忘永久记忆
            </p>
          </div>

          <div className="flex items-center space-x-3 text-xs">
            <div className="bg-indigo-950/80 border border-indigo-800 rounded-xl px-4 py-2 text-indigo-200 text-center">
              <span className="text-[10px] text-indigo-400 block">艾宾浩斯综合记忆率</span>
              <span className="text-xl font-bold font-mono text-indigo-300">{calculateOverallRetention()}%</span>
            </div>
            <div className="bg-rose-950/80 border border-rose-800 rounded-xl px-4 py-2 text-rose-200 text-center">
              <span className="text-[10px] text-rose-400 block">待复习题量</span>
              <span className="text-xl font-bold font-mono text-rose-300">{activeItems.length} 道</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Review Flashcard Area */}
      {activeItems.length === 0 || !currentItem || !currentQuestion ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-4 shadow-xl">
          <div className="w-16 h-16 bg-emerald-500/20 border border-emerald-500/40 rounded-full flex items-center justify-center mx-auto text-emerald-400">
            <Award className="w-10 h-10" />
          </div>
          <h2 className="text-xl font-bold text-white">太棒了！今日待复习错题已全部清零</h2>
          <p className="text-slate-400 text-xs max-w-md mx-auto leading-relaxed">
            您已完成艾宾浩斯 Memory Cycle 记忆点的阶段性复习。遗忘曲线算法将在下个记忆时间节点自动提醒您！
          </p>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6 relative">
          
          {/* Card Top Info */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2 text-xs">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800 font-bold font-mono">
                卡片 {currentIndex + 1} / {activeItems.length}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
                记忆阶段: {EBBINGHAUS_STAGE_LABELS[currentItem.stage]}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
                已复习 {currentItem.reviewCount} 次
              </span>
            </div>

            {/* Memory Retention Bar */}
            <div className="flex items-center space-x-2 text-xs">
              <span className="text-slate-400">记忆遗忘预测率:</span>
              <div className="w-24 bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all ${
                    calculateRetention(currentItem.lastReviewedAt, currentItem.stage) > 60
                      ? 'bg-emerald-500'
                      : 'bg-rose-500'
                  }`}
                  style={{ width: `${calculateRetention(currentItem.lastReviewedAt, currentItem.stage)}%` }}
                />
              </div>
              <span className="font-mono font-bold text-slate-200">
                {calculateRetention(currentItem.lastReviewedAt, currentItem.stage)}%
              </span>
            </div>
          </div>

          {/* Question Materials / Stem */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-xs font-bold text-indigo-400">
              <span>【{currentQuestion.category}】</span>
              <span>{currentQuestion.year}年 {currentQuestion.region}</span>
            </div>

            {currentQuestion.materials && currentQuestion.materials.length > 0 && (
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 leading-relaxed">
                {currentQuestion.materials.map((m, mIdx) => (
                  <p key={mIdx}>{m}</p>
                ))}
              </div>
            )}

            <div className="text-slate-100 font-medium text-base leading-relaxed">
              {currentQuestion.stem}
            </div>

            {currentQuestion.options && currentQuestion.options.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                {currentQuestion.options.map((opt) => (
                  <div key={opt} className="bg-slate-950 border border-slate-800 p-3 rounded-xl text-xs text-slate-300">
                    {opt}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Show Answer Trigger or Reveal Box */}
          {!showAnswer ? (
            <div className="pt-4 text-center">
              <button
                onClick={() => setShowAnswer(true)}
                className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs shadow-lg transition-all"
              >
                点击翻牌，查看标准答案与解析
              </button>
            </div>
          ) : (
            <div className="space-y-5 pt-4 border-t border-slate-800 animate-fadeIn">
              <div className="bg-emerald-950/40 border border-emerald-800/80 rounded-xl p-4 text-xs text-emerald-200">
                <strong>【正确答案】:</strong> <span className="font-mono text-base font-bold text-emerald-400">{currentQuestion.answer}</span>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                <strong className="text-indigo-400 block mb-1">【考点解析】:</strong>
                {currentQuestion.explanation}
              </div>

              {/* Feedback Rating Buttons */}
              <div className="space-y-2 pt-2">
                <p className="text-xs text-center text-slate-400 font-medium">
                  请根据您的回想程度选择，算法将重新调整记忆复习周期：
                </p>

                <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto">
                  <button
                    onClick={() => handleReviewAction('forgot')}
                    className="p-3 rounded-xl bg-rose-600/20 border border-rose-500/50 hover:bg-rose-600/30 text-rose-300 font-bold text-xs flex flex-col items-center justify-center space-y-1 transition-all"
                  >
                    <XCircle className="w-5 h-5 text-rose-400" />
                    <span>遗忘 (5分钟后重来)</span>
                  </button>

                  <button
                    onClick={() => handleReviewAction('unsure')}
                    className="p-3 rounded-xl bg-amber-600/20 border border-amber-500/50 hover:bg-amber-600/30 text-amber-300 font-bold text-xs flex flex-col items-center justify-center space-y-1 transition-all"
                  >
                    <HelpCircle className="w-5 h-5 text-amber-400" />
                    <span>模糊 (保持原阶段)</span>
                  </button>

                  <button
                    onClick={() => handleReviewAction('mastered')}
                    className="p-3 rounded-xl bg-emerald-600/20 border border-emerald-500/50 hover:bg-emerald-600/30 text-emerald-300 font-bold text-xs flex flex-col items-center justify-center space-y-1 transition-all"
                  >
                    <CheckCircle className="w-5 h-5 text-emerald-400" />
                    <span>掌握 (升级下阶段)</span>
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

      {/* Ebbinghaus Stages Timeline Reference */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3">
        <h3 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-indigo-400" />
          <span>艾宾浩斯 8 阶段记忆复习时间轴原理</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 pt-2">
          {EBBINGHAUS_STAGE_LABELS.map((lbl, sIdx) => (
            <div key={lbl} className="bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-center">
              <span className="text-[10px] text-slate-500 block font-mono">Stage {sIdx}</span>
              <span className="text-xs font-bold text-slate-300 mt-0.5 block">{lbl}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
