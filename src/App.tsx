import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { QuestionBank } from './components/QuestionBank';
import { MockExam } from './components/MockExam';
import { AIInterview } from './components/AIInterview';
import { EbbinghausReview } from './components/EbbinghausReview';
import { ErrorAnalytics } from './components/ErrorAnalytics';
import { OfflineManager } from './components/OfflineManager';
import { GameMode } from './components/GameMode';

import { INITIAL_QUESTIONS, INITIAL_PAPERS } from './data/mockQuestions';
import { offlineStorage } from './utils/offlineStorage';
import { createEbbinghausItem } from './data/ebbinghaus';
import { EbbinghausItem, ErrorLog, GamificationState } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('bank');
  const [isOffline, setIsOffline] = useState<boolean>(!offlineStorage.isOnline());

  // Core Persistent State
  const [questions, setQuestions] = useState(INITIAL_QUESTIONS);
  const [papers, setPapers] = useState(INITIAL_PAPERS);
  const [bookmarks, setBookmarks] = useState<string[]>(offlineStorage.getBookmarkedQuestionIds());
  const [errorLogs, setErrorLogs] = useState<ErrorLog[]>(offlineStorage.getErrorLogs());
  const [ebbinghausItems, setEbbinghausItems] = useState<EbbinghausItem[]>(offlineStorage.getEbbinghausItems());
  const [gameState, setGameState] = useState<GamificationState>(offlineStorage.getGameState());

  // Listen to network status
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Save changes to offlineStorage
  useEffect(() => {
    offlineStorage.saveBookmarks(bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    offlineStorage.saveErrorLogs(errorLogs);
  }, [errorLogs]);

  useEffect(() => {
    offlineStorage.saveEbbinghausItems(ebbinghausItems);
  }, [ebbinghausItems]);

  useEffect(() => {
    offlineStorage.saveGameState(gameState);
  }, [gameState]);

  // Handlers
  const handleToggleBookmark = (id: string) => {
    setBookmarks(prev => {
      const exists = prev.includes(id);
      return exists ? prev.filter(bId => bId !== id) : [...prev, id];
    });
  };

  const handleAddToEbbinghaus = (questionId: string) => {
    setEbbinghausItems(prev => {
      const existingIdx = prev.findIndex(item => item.questionId === questionId);
      if (existingIdx >= 0) return prev; // already present
      const newItem = createEbbinghausItem(questionId);
      return [...prev, newItem];
    });
  };

  const handleAddErrorLog = (questionId: string, userAnswer: string, correctAnswer: string) => {
    setErrorLogs(prev => {
      const existingIdx = prev.findIndex(e => e.questionId === questionId);
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          timesWrong: updated[existingIdx].timesWrong + 1,
          userAnswer
        };
        return updated;
      } else {
        const newLog: ErrorLog = {
          id: 'err-' + Date.now(),
          questionId,
          userAnswer,
          correctAnswer,
          mistakeReason: '概念模糊',
          createdAt: new Date().toISOString(),
          timesWrong: 1
        };
        return [...prev, newLog];
      }
    });
  };

  const handleUpdateEbbinghausItem = (updated: EbbinghausItem) => {
    setEbbinghausItems(prev => prev.map(item => item.id === updated.id ? updated : item));
  };

  const handleFinishExam = (paperId: string, score: number, userAnswers: Record<string, string>) => {
    // Add EXP & Coins
    setGameState(prev => ({
      ...prev,
      exp: prev.exp + score * 3,
      coins: prev.coins + Math.round(score * 0.8)
    }));

    if (isOffline) {
      offlineStorage.saveOfflineSession({
        id: 'sess-' + Date.now(),
        paperId,
        questionCount: Object.keys(userAnswers).length,
        score,
        answers: userAnswers,
        completedAt: new Date().toISOString(),
        synced: false
      });
    }
  };

  const dueEbbinghausCount = ebbinghausItems.filter(i => i.status === 'due').length;
  const errorQuestionIds = errorLogs.map(e => e.questionId);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* Top Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOffline={isOffline}
        setIsOffline={setIsOffline}
        gameState={gameState}
        dueCount={dueEbbinghausCount}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'bank' && (
          <QuestionBank
            questions={questions}
            bookmarks={bookmarks}
            errorQuestionIds={errorQuestionIds}
            onToggleBookmark={handleToggleBookmark}
            onAddToEbbinghaus={handleAddToEbbinghaus}
            onAddErrorLog={handleAddErrorLog}
          />
        )}

        {activeTab === 'exam' && (
          <MockExam
            papers={papers}
            questions={questions}
            onFinishExam={handleFinishExam}
          />
        )}

        {activeTab === 'interview' && (
          <AIInterview />
        )}

        {activeTab === 'ebbinghaus' && (
          <EbbinghausReview
            ebbinghausItems={ebbinghausItems}
            questions={questions}
            onUpdateEbbinghausItem={handleUpdateEbbinghausItem}
          />
        )}

        {activeTab === 'analytics' && (
          <ErrorAnalytics
            errorLogs={errorLogs}
            questions={questions}
            onStartTargetedPractice={(cat) => {
              setActiveTab('bank');
            }}
          />
        )}

        {activeTab === 'offline' && (
          <OfflineManager
            papers={papers}
            isOffline={isOffline}
            setIsOffline={setIsOffline}
            onPaperDownloadChange={() => {
              // Refresh state
            }}
          />
        )}

        {activeTab === 'game' && (
          <GameMode
            gameState={gameState}
            setGameState={setGameState}
            questions={questions}
            errorQuestionIds={errorQuestionIds}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>中国公务员考试 (国考/省考) 15年真题智能备考与艾宾浩斯复习系统</span>
          <span>技术支持: Gemini 3.6 Flash AI 引擎 · 本地/离线双模引擎</span>
        </div>
      </footer>

    </div>
  );
}
