import React from 'react';
import { 
  BookOpen, 
  FileText, 
  BrainCircuit, 
  PieChart, 
  WifiOff, 
  Wifi, 
  Gamepad2, 
  Download, 
  Zap, 
  Award,
  Sparkles,
  Mic
} from 'lucide-react';
import { GamificationState } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOffline: boolean;
  setIsOffline: (val: boolean) => void;
  gameState: GamificationState;
  dueCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  isOffline,
  setIsOffline,
  gameState,
  dueCount
}) => {
  const navItems = [
    { id: 'bank', label: '真题检索题库', icon: BookOpen, badge: '15年真题' },
    { id: 'exam', label: '全真在线模考', icon: FileText, badge: 'AI阅卷' },
    { id: 'interview', label: '申论&AI面试', icon: Mic, badge: 'AI考官', badgeColor: 'bg-indigo-500 text-white font-bold' },
    { 
      id: 'ebbinghaus', 
      label: '艾宾浩斯复习', 
      icon: BrainCircuit, 
      badge: dueCount > 0 ? `${dueCount}题到期` : undefined,
      badgeColor: 'bg-rose-500 text-white animate-pulse'
    },
    { id: 'analytics', label: '错题雷达分析', icon: PieChart },
    { id: 'offline', label: '离线模式管理', icon: Download, badge: isOffline ? '离线中' : undefined },
    { id: 'game', label: '真题闯关对战', icon: Gamepad2, badge: 'HOT', badgeColor: 'bg-amber-500 text-white font-bold' }
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur border-b border-slate-800 text-slate-100 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & System Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('bank')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 ring-1 ring-white/20">
              <Sparkles className="w-6 h-6 text-white animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
                  国省考15年真题库
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  艾宾浩斯AI版
                </span>
              </div>
              <p className="text-xs text-slate-400 font-normal hidden sm:block">
                2010-2025国考/省考行测·申论智能备考系统
              </p>
            </div>
          </div>

          {/* Navigation Links (Desktop) */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-indigo-600/30 text-indigo-200 border border-indigo-500/50 shadow-inner'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-sans font-bold ${
                        item.badgeColor || 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* User Gamification Bar & Offline Status */}
          <div className="flex items-center space-x-3">
            {/* Gamification Status Pills */}
            <div className="hidden lg:flex items-center space-x-3 bg-slate-800/80 border border-slate-700/60 rounded-full px-3 py-1 text-xs">
              <div className="flex items-center space-x-1 text-amber-400 font-semibold" title="当前等级称号">
                <Award className="w-3.5 h-3.5" />
                <span>Lv.{gameState.level} {gameState.rankTitle}</span>
              </div>
              <div className="w-px h-3 bg-slate-700" />
              <div className="flex items-center space-x-1 text-emerald-400 font-medium" title="体力值">
                <Zap className="w-3.5 h-3.5" />
                <span>{gameState.energy}/{gameState.maxEnergy}</span>
              </div>
            </div>

            {/* Offline Mode Toggle Button */}
            <button
              onClick={() => setIsOffline(!isOffline)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                isOffline
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-600'
              }`}
              title={isOffline ? '当前为离线模式 (使用本地真题包)' : '切换至离线模式练习'}
            >
              {isOffline ? (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-400" />
                  <span>离线模式</span>
                </>
              ) : (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                  <span>在线同步</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Tab bar at top */}
      <div className="md:hidden flex items-center overflow-x-auto px-2 py-2 space-x-1 border-t border-slate-800 bg-slate-900/90 no-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex-shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-300 bg-slate-800/60 hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
              {item.badge && (
                <span className="text-[9px] px-1 rounded bg-rose-500 text-white font-bold">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
};
