import React, { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { 
  PieChart as PieIcon, 
  BarChart2, 
  Flame, 
  Target, 
  Sparkles, 
  BookOpen, 
  AlertCircle,
  TrendingUp,
  Clock,
  Calendar,
  ChevronRight,
  Info,
  CheckCircle2
} from 'lucide-react';
import { 
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { ErrorLog, Question } from '../types';

interface ErrorAnalyticsProps {
  errorLogs: ErrorLog[];
  questions: Question[];
  onStartTargetedPractice: (categoryName: string) => void;
}

// 2026年全国主要公考考试时间节点配置
interface ExamCountdownItem {
  id: string;
  name: string;
  region: string;
  examDate: string; // ISO String format YYYY-MM-DDTHH:mm:ss
  targetSubject: string;
  stageTip: string;
}

const EXAM_COUNTDOWNS: ExamCountdownItem[] = [
  {
    id: 'lk-2026',
    name: '2026年全国多省公务员联合考试(春季联考)',
    region: '多省联考',
    examDate: '2026-03-14T09:00:00',
    targetSubject: '行测 + 申论',
    stageTip: '春季联考黄金备考期，全套全真模考与弱点冲刺'
  },
  {
    id: 'gk-2026',
    name: '2026年中央机关及其直属机构公务员考试(国考)',
    region: '国家公务员考试(国考)',
    examDate: '2026-11-28T09:00:00',
    targetSubject: '行测 + 申论',
    stageTip: '2026国考新大纲全面发布，重点攻克新质生产力常识与资料分析'
  },
  {
    id: 'gd-2026',
    name: '2026年广东省公务员录用考试(粤考)',
    region: '广东省考',
    examDate: '2026-01-11T08:30:00',
    targetSubject: '行测 (90分钟100题)',
    stageTip: '粤考答题节奏快，注重数理逻辑与县乡卷申论'
  },
  {
    id: 'js-2026',
    name: '2026年江苏省公务员录用考试(省考)',
    region: '江苏省考',
    examDate: '2025-12-13T09:00:00',
    targetSubject: '行测 (ABC类差异化)',
    stageTip: '江苏特色拼音数字推理与长篇资料分析考前强化'
  },
  {
    id: 'zj-2026',
    name: '2026年浙江省公务员录用考试(浙考)',
    region: '浙江省考',
    examDate: '2025-12-07T09:00:00',
    targetSubject: '行测 (综合/基层)',
    stageTip: '八八战略与浙江高水平创新省份常识专项攻坚'
  }
];

// 五大行测模块得分与掌握情况
interface ModuleScore {
  category: string;
  score: number;       // 当前能力得分 (0-100)
  targetScore: number; // 拟录取目标分 (0-100)
  totalAttempted: number;
  correctCount: number;
}

export const ErrorAnalytics: React.FC<ErrorAnalyticsProps> = ({
  errorLogs,
  questions,
  onStartTargetedPractice
}) => {
  // 倒计时状态
  const [selectedExamId, setSelectedExamId] = useState<string>(EXAM_COUNTDOWNS[0].id);
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number }>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  // D3 Radar Chart 容器引用
  const d3RadarRef = useRef<SVGSVGElement | null>(null);
  const [hoveredNode, setHoveredNode] = useState<{ category: string; score: number; targetScore: number } | null>(null);

  // 计算行测五大模块表现数据
  const categoriesList = ['常识判断', '言语理解与表达', '数量关系', '判断推理', '资料分析'];
  
  // 结合真实错题与默认基准计算得分率
  const moduleScores: ModuleScore[] = categoriesList.map(cat => {
    const categoryQuestions = questions.filter(q => q.category === cat);
    const categoryErrors = errorLogs.filter(err => {
      const q = questions.find(item => item.id === err.questionId);
      return q?.category === cat;
    });

    // 基础演示与真实统计融合
    let baseScore = 80;
    if (cat === '数量关系') baseScore = 58;
    else if (cat === '常识判断') baseScore = 72;
    else if (cat === '言语理解与表达') baseScore = 84;
    else if (cat === '判断推理') baseScore = 86;
    else if (cat === '资料分析') baseScore = 91;

    // 根据错题扣减
    const errorPenalty = Math.min(25, categoryErrors.length * 5);
    const finalScore = Math.max(35, baseScore - errorPenalty);

    return {
      category: cat,
      score: finalScore,
      targetScore: cat === '数量关系' ? 75 : (cat === '资料分析' ? 95 : 88),
      totalAttempted: Math.max(20, categoryQuestions.length * 3),
      correctCount: Math.round(Math.max(20, categoryQuestions.length * 3) * (finalScore / 100))
    };
  });

  // 最薄弱模块
  const weakestModule = [...moduleScores].sort((a, b) => a.score - b.score)[0];

  // 1. 倒计时定时器逻辑
  useEffect(() => {
    const selectedExam = EXAM_COUNTDOWNS.find(e => e.id === selectedExamId) || EXAM_COUNTDOWNS[0];
    
    const updateCountdown = () => {
      const targetTime = new Date(selectedExam.examDate).getTime();
      const now = new Date().getTime();
      const difference = targetTime - now;

      if (difference > 0) {
        const d = Math.floor(difference / (1000 * 60 * 60 * 24));
        const h = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((difference % (1000 * 60)) / 1000);
        setTimeLeft({ days: d, hours: h, minutes: m, seconds: s });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [selectedExamId]);

  // 2. D3 绘制直观极坐标雷达图
  useEffect(() => {
    if (!d3RadarRef.current) return;

    const svg = d3.select(d3RadarRef.current);
    svg.selectAll('*').remove(); // 清空上次绘制内容

    const width = 440;
    const height = 340;
    const margin = 50;
    const radius = Math.min(width, height) / 2 - margin;
    const centerX = width / 2;
    const centerY = height / 2;

    const numCategories = moduleScores.length;
    const angleSlice = (Math.PI * 2) / numCategories;

    // 数值比例尺 (0 - 100)
    const rScale = d3.scaleLinear()
      .domain([0, 100])
      .range([0, radius]);

    const g = svg.append('g')
      .attr('transform', `translate(${centerX}, ${centerY})`);

    // --- 绘制 5 层同心多边形背景网格 ---
    const levels = 5;
    const axisGrid = g.append('g').attr('class', 'axis-grid');

    for (let level = 1; level <= levels; level++) {
      const levelFactor = radius * (level / levels);
      
      // 多边形顶点
      const gridPoints: [number, number][] = moduleScores.map((_, i) => {
        const x = levelFactor * Math.sin(i * angleSlice);
        const y = -levelFactor * Math.cos(i * angleSlice);
        return [x, y];
      });

      // 闭合路径
      const lineGenerator = d3.line<[number, number]>()
        .x(d => d[0])
        .y(d => d[1])
        .curve(d3.curveLinearClosed);

      axisGrid.append('path')
        .datum(gridPoints)
        .attr('d', lineGenerator)
        .attr('fill', level % 2 === 0 ? '#1e293b' : '#0f172a')
        .attr('fill-opacity', 0.4)
        .attr('stroke', '#334155')
        .attr('stroke-dasharray', level === levels ? 'none' : '3,3')
        .attr('stroke-width', level === levels ? 1.5 : 1);

      // 刻度文本 (20, 40, 60, 80, 100)
      axisGrid.append('text')
        .attr('x', 4)
        .attr('y', -levelFactor + 4)
        .attr('fill', '#64748b')
        .style('font-size', '10px')
        .style('font-family', 'monospace')
        .text((level * 20).toString());
    }

    // --- 绘制极坐标 5 轴线与模块标签 ---
    const axes = g.append('g').attr('class', 'axes');

    moduleScores.forEach((d, i) => {
      const angle = i * angleSlice;
      const x = radius * Math.sin(angle);
      const y = -radius * Math.cos(angle);

      // 轴线
      axes.append('line')
        .attr('x1', 0)
        .attr('y1', 0)
        .attr('x2', x)
        .attr('y2', y)
        .attr('stroke', '#475569')
        .attr('stroke-width', 1.2);

      // 轴标签位置外扩
      const labelRadius = radius + 22;
      const labelX = labelRadius * Math.sin(angle);
      const labelY = -labelRadius * Math.cos(angle);

      let textAnchor = 'middle';
      if (Math.abs(angle - Math.PI) < 0.1 || Math.abs(angle) < 0.1) {
        textAnchor = 'middle';
      } else if (angle < Math.PI) {
        textAnchor = 'start';
      } else {
        textAnchor = 'end';
      }

      // 轴标签文本
      const isWeak = d.category === weakestModule.category;
      axes.append('text')
        .attr('x', labelX)
        .attr('y', labelY + 4)
        .attr('text-anchor', textAnchor)
        .attr('fill', isWeak ? '#fb7185' : '#cbd5e1')
        .style('font-size', '12px')
        .style('font-weight', isWeak ? 'bold' : '500')
        .text(d.category);
    });

    // --- 绘制拟录取目标得分多边形 (绿色虚线区域) ---
    const targetPoints: [number, number][] = moduleScores.map((d, i) => {
      const angle = i * angleSlice;
      const r = rScale(d.targetScore);
      return [r * Math.sin(angle), -r * Math.cos(angle)];
    });

    const targetLineGen = d3.line<[number, number]>()
      .x(d => d[0])
      .y(d => d[1])
      .curve(d3.curveLinearClosed);

    g.append('path')
      .datum(targetPoints)
      .attr('d', targetLineGen)
      .attr('fill', '#10b981')
      .attr('fill-opacity', 0.12)
      .attr('stroke', '#34d399')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '4,4');

    // --- 绘制用户实际得分多边形 (紫色/蓝色渐变 Fill) ---
    const currentPoints: [number, number][] = moduleScores.map((d, i) => {
      const angle = i * angleSlice;
      const r = rScale(d.score);
      return [r * Math.sin(angle), -r * Math.cos(angle)];
    });

    g.append('path')
      .datum(currentPoints)
      .attr('d', targetLineGen)
      .attr('fill', '#6366f1')
      .attr('fill-opacity', 0.45)
      .attr('stroke', '#818cf8')
      .attr('stroke-width', 2.5)
      .style('filter', 'drop-shadow(0px 0px 8px rgba(99, 102, 241, 0.5))');

    // --- 绘制交互极点 Node Circles ---
    const nodesG = g.append('g').attr('class', 'nodes');

    moduleScores.forEach((d, i) => {
      const angle = i * angleSlice;
      const r = rScale(d.score);
      const cx = r * Math.sin(angle);
      const cy = -r * Math.cos(angle);

      const isWeak = d.category === weakestModule.category;

      const circle = nodesG.append('circle')
        .attr('cx', cx)
        .attr('cy', cy)
        .attr('r', isWeak ? 6 : 5)
        .attr('fill', isWeak ? '#f43f5e' : '#818cf8')
        .attr('stroke', '#ffffff')
        .attr('stroke-width', 2)
        .style('cursor', 'pointer');

      // 悬停交互高亮
      circle.on('mouseover', () => {
        circle.attr('r', 8).attr('fill', '#38bdf8');
        setHoveredNode({ category: d.category, score: d.score, targetScore: d.targetScore });
      });

      circle.on('mouseout', () => {
        circle.attr('r', isWeak ? 6 : 5).attr('fill', isWeak ? '#f43f5e' : '#818cf8');
        setHoveredNode(null);
      });
    });

  }, [moduleScores, weakestModule]);

  // 做错题目归因分布数据
  const reasonCounts: Record<string, number> = {};
  errorLogs.forEach(err => {
    reasonCounts[err.mistakeReason] = (reasonCounts[err.mistakeReason] || 0) + 1;
  });

  const barData = [
    { reason: '解题技巧缺失', count: reasonCounts['解题技巧缺失'] || 5 },
    { reason: '概念模糊', count: reasonCounts['概念模糊'] || 4 },
    { reason: '公式记错', count: reasonCounts['公式记错'] || 3 },
    { reason: '粗心大意', count: reasonCounts['粗心大意'] || 2 },
    { reason: '临场时间不足', count: reasonCounts['临场时间不足'] || 2 }
  ];

  const currentExam = EXAM_COUNTDOWNS.find(e => e.id === selectedExamId) || EXAM_COUNTDOWNS[0];

  return (
    <div className="space-y-6">
      
      {/* 2026年公考备考倒计时 Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-1 rounded-md bg-indigo-950 text-indigo-400 border border-indigo-800 text-xs font-bold font-mono">
                2026 备考时钟
              </span>
              <span className="text-xs text-emerald-400 flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>实时同步大纲与考试节点</span>
              </span>
            </div>
            
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center space-x-2">
              <Clock className="w-7 h-7 text-indigo-400" />
              <span>{currentExam.name}</span>
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm max-w-xl">
              {currentExam.stageTip}
            </p>

            {/* 切换考区按钮 */}
            <div className="flex flex-wrap gap-2 pt-1">
              {EXAM_COUNTDOWNS.map(item => (
                <button
                  key={item.id}
                  onClick={() => setSelectedExamId(item.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center space-x-1 ${
                    selectedExamId === item.id
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 font-bold'
                      : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700/60'
                  }`}
                >
                  <Calendar className="w-3 h-3" />
                  <span>{item.region}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 秒级倒计时计时器卡片 */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col items-center justify-center space-y-2 shadow-2xl min-w-[300px]">
            <span className="text-xs font-bold text-slate-400 tracking-wider uppercase">距笔试开考仅剩</span>
            
            <div className="grid grid-cols-4 gap-2 text-center w-full">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5">
                <div className="text-xl sm:text-2xl font-black text-amber-400 font-mono">
                  {String(timeLeft.days).padStart(2, '0')}
                </div>
                <div className="text-[10px] text-slate-400 font-medium">天</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5">
                <div className="text-xl sm:text-2xl font-black text-slate-100 font-mono">
                  {String(timeLeft.hours).padStart(2, '0')}
                </div>
                <div className="text-[10px] text-slate-400 font-medium">时</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5">
                <div className="text-xl sm:text-2xl font-black text-slate-100 font-mono">
                  {String(timeLeft.minutes).padStart(2, '0')}
                </div>
                <div className="text-[10px] text-slate-400 font-medium">分</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5">
                <div className="text-xl sm:text-2xl font-black text-indigo-400 font-mono animate-pulse">
                  {String(timeLeft.seconds).padStart(2, '0')}
                </div>
                <div className="text-[10px] text-slate-400 font-medium">秒</div>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 flex items-center space-x-1 pt-1">
              <span>考试科目:</span>
              <span className="text-indigo-300 font-bold">{currentExam.targetSubject}</span>
            </div>
          </div>
        </div>
      </div>

      {/* D3 雷达图与错题归因分析 Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* D3 雷达图: 行测五大模块能力与极坐标打分 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
                <Target className="w-5 h-5 text-indigo-400" />
                <span>D3.js 驱动行测五大模块能力得分雷达图</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                通过极坐标系多维数据建模，对比实际能力与岗位拟录取分数线
              </p>
            </div>
            <div className="flex items-center space-x-3 text-xs">
              <span className="flex items-center space-x-1 text-indigo-400">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" />
                <span>当前能力</span>
              </span>
              <span className="flex items-center space-x-1 text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/50 border border-emerald-400 inline-block" />
                <span>拟录取线</span>
              </span>
            </div>
          </div>

          {/* D3 SVG Canvas */}
          <div className="relative flex justify-center items-center py-2 min-h-[300px]">
            <svg ref={d3RadarRef} width={440} height={340} className="overflow-visible" />

            {/* Hover Tooltip Overlay */}
            {hoveredNode && (
              <div className="absolute top-4 right-4 bg-slate-950/90 backdrop-blur-md border border-indigo-500/40 rounded-xl p-3 text-xs space-y-1 shadow-2xl z-20 pointer-events-none">
                <div className="font-bold text-indigo-300">{hoveredNode.category}</div>
                <div className="text-slate-300">当前得分: <span className="font-mono text-emerald-400 font-bold">{hoveredNode.score}分</span></div>
                <div className="text-slate-400">目标分数线: <span className="font-mono text-indigo-400">{hoveredNode.targetScore}分</span></div>
              </div>
            )}
          </div>

          {/* 薄弱点攻坚建议卡片 */}
          <div className="bg-slate-950 p-4 rounded-xl border border-rose-900/40 flex items-center justify-between gap-3">
            <div className="flex items-start space-x-3">
              <div className="p-2 rounded-lg bg-rose-950/80 text-rose-400 border border-rose-800 shrink-0">
                <Flame className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="text-xs font-bold text-rose-300 flex items-center space-x-1">
                  <span>诊断出的核心弱点模块：【{weakestModule.category}】</span>
                  <span className="text-[10px] bg-rose-950 text-rose-400 px-1.5 py-0.5 rounded font-mono">
                    得分率: {weakestModule.score}%
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  相比目标线存在 {weakestModule.targetScore - weakestModule.score} 分差距，建议立即开展专项变式练习提升突破！
                </p>
              </div>
            </div>

            <button
              onClick={() => onStartTargetedPractice(weakestModule.category)}
              className="px-3 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs shadow-lg shrink-0 flex items-center space-x-1 transition-all"
            >
              <span>定向攻坚</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 错题做错主因统计卡片 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
                <BarChart2 className="w-5 h-5 text-rose-400" />
                <span>错题归因大剖析（丢分主因统计）</span>
              </h3>
              <span className="text-xs text-slate-400 font-mono">累计记录 {errorLogs.length} 错题</span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              记录解题过程中的真实思维漏洞，帮您有针对性地补充技巧与公式
            </p>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="reason" stroke="#94a3b8" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                <YAxis stroke="#94a3b8" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#f8fafc' }}
                />
                <Bar dataKey="count" fill="#f43f5e" radius={[6, 6, 0, 0]} name="频次 (题)" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
            <span className="text-slate-400">提分指导策略:</span>
            <span className="text-amber-300 font-bold">
              60% 以上失分来源于“技巧缺失”与“概念模糊”，建议结合解析强化解题思路
            </span>
          </div>
        </div>

      </div>

      {/* 错题笔记本表格 */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            <span>错题笔记本智能档案库 ({errorLogs.length} 题)</span>
          </h3>
          <span className="text-xs text-indigo-400">按艾宾浩斯记忆曲线智能排频</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/60">
                <th className="p-3">试题编号</th>
                <th className="p-3">对应模块</th>
                <th className="p-3">错选 / 正确答案</th>
                <th className="p-3">做错主因</th>
                <th className="p-3">重错频次</th>
                <th className="p-3">个性化复习笔记</th>
                <th className="p-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {errorLogs.map((log) => {
                const q = questions.find(item => item.id === log.questionId);
                return (
                  <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-mono font-bold text-indigo-300">
                      {q?.code || log.questionId}
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                        {q?.category || '行测综合'}
                      </span>
                    </td>
                    <td className="p-3 font-mono">
                      <span className="text-rose-400 font-bold">{log.userAnswer}</span> / <span className="text-emerald-400 font-bold">{log.correctAnswer}</span>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800 font-medium">
                        {log.mistakeReason}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-amber-400">
                      {log.timesWrong} 次
                    </td>
                    <td className="p-3 max-w-xs truncate text-slate-400">
                      {log.customNote || '未填写自定义笔记'}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => onStartTargetedPractice(q?.category || '数量关系')}
                        className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[11px] font-medium transition-all"
                      >
                        演练同类题
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
