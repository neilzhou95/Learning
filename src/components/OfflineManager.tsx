import React, { useState } from 'react';
import { 
  Download, 
  Wifi, 
  WifiOff, 
  Database, 
  RefreshCw, 
  Trash2, 
  CheckCircle2, 
  HardDrive, 
  Zap,
  Clock,
  Sparkles
} from 'lucide-react';
import { ExamPaper } from '../types';
import { offlineStorage, OfflinePracticeSession } from '../utils/offlineStorage';

interface OfflineManagerProps {
  papers: ExamPaper[];
  isOffline: boolean;
  setIsOffline: (val: boolean) => void;
  onPaperDownloadChange: () => void;
}

export const OfflineManager: React.FC<OfflineManagerProps> = ({
  papers,
  isOffline,
  setIsOffline,
  onPaperDownloadChange
}) => {
  const [downloadedIds, setDownloadedIds] = useState<string[]>(offlineStorage.getDownloadedPaperIds());
  const [offlineSessions, setOfflineSessions] = useState<OfflinePracticeSession[]>(offlineStorage.getOfflineSessions());
  const [isSyncing, setIsSyncing] = useState(false);

  const handleToggleDownload = (paperId: string) => {
    if (downloadedIds.includes(paperId)) {
      offlineStorage.removeDownloadedPaper(paperId);
      setDownloadedIds(prev => prev.filter(id => id !== paperId));
    } else {
      offlineStorage.downloadPaper(paperId);
      setDownloadedIds(prev => [...prev, paperId]);
    }
    onPaperDownloadChange();
  };

  const handleSyncCloud = () => {
    setIsSyncing(true);
    setTimeout(() => {
      offlineStorage.markSessionsSynced();
      setOfflineSessions(offlineStorage.getOfflineSessions());
      setIsSyncing(false);
      alert('已成功将离线练习记录与新增错题同步至云端！');
    }, 1200);
  };

  const calculatedMB = (downloadedIds.length * 4.2).toFixed(1);

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
              <Download className="w-7 h-7 text-indigo-400" />
              <span>离线模式管理与全真试卷包本地缓存</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              支持无网络环境（如地铁、无网自习室）离线刷新题库与全真模考，联网后自动同步刷题记录与错题
            </p>
          </div>

          {/* Toggle Online/Offline Switch */}
          <div className="flex items-center space-x-3 bg-slate-950 p-2 rounded-2xl border border-slate-800 self-start md:self-auto">
            <button
              onClick={() => setIsOffline(false)}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all ${
                !isOffline 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Wifi className="w-4 h-4" />
              <span>在线连接</span>
            </button>

            <button
              onClick={() => setIsOffline(true)}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all ${
                isOffline 
                  ? 'bg-amber-600 text-white shadow-md animate-pulse' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <WifiOff className="w-4 h-4" />
              <span>离线模式</span>
            </button>
          </div>
        </div>
      </div>

      {/* Storage Quota & Sync Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <HardDrive className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block">本地存储占用容量</span>
            <span className="text-xl font-bold text-white font-mono">{calculatedMB} MB</span>
            <span className="text-[10px] text-slate-500 block">IndexedDB / LocalStorage</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block">已离线下载试卷套数</span>
            <span className="text-xl font-bold text-white font-mono">{downloadedIds.length} / {papers.length} 套</span>
            <span className="text-[10px] text-emerald-400 block">可随时无网全真模考</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 block">未同步离线练习局数</span>
            <span className="text-xl font-bold text-amber-400 font-mono">
              {offlineSessions.filter(s => !s.synced).length} 局
            </span>
          </div>

          <button
            onClick={handleSyncCloud}
            disabled={isSyncing}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md flex items-center space-x-1 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? '云端同步中...' : '一键云端同步'}</span>
          </button>
        </div>
      </div>

      {/* Paper Download Packs List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h2 className="text-base font-bold text-white flex items-center space-x-2">
          <Database className="w-5 h-5 text-indigo-400" />
          <span>历年真题离线试卷包离线下载库</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {papers.map((p) => {
            const isDownloaded = downloadedIds.includes(p.id);
            return (
              <div
                key={p.id}
                className={`border rounded-2xl p-5 flex items-center justify-between transition-all ${
                  isDownloaded
                    ? 'bg-slate-900/90 border-indigo-500/40 ring-1 ring-indigo-500/20'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="space-y-1 max-w-xs">
                  <div className="flex items-center space-x-2 text-xs">
                    <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 font-bold border border-indigo-800">
                      {p.region}
                    </span>
                    <span className="text-slate-400">{p.year}年</span>
                  </div>
                  <h3 className="font-bold text-slate-100 text-sm truncate">
                    {p.title}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    试卷包大小: ~{p.fileSizeMb || 4.2} MB
                  </p>
                </div>

                <button
                  onClick={() => handleToggleDownload(p.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all ${
                    isDownloaded
                      ? 'bg-slate-800 hover:bg-rose-950 text-rose-300 border border-slate-700 hover:border-rose-800'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md'
                  }`}
                >
                  {isDownloaded ? (
                    <>
                      <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                      <span>删除本地包</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>下载离线包</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
