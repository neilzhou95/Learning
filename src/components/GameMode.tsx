import React, { useState, useEffect } from 'react';
import { 
  Gamepad2, 
  Swords, 
  Trophy, 
  Zap, 
  Coins, 
  Star, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Award, 
  Sparkles, 
  RotateCcw,
  Bot,
  Flame,
  ChevronRight,
  ShoppingBag,
  Sparkle,
  Heart,
  Lightbulb,
  Hourglass,
  HelpCircle,
  Skull,
  Shield,
  Volume2,
  VolumeX,
  Target
} from 'lucide-react';
import { GamificationState, Question } from '../types';

interface GameModeProps {
  gameState: GamificationState;
  setGameState: React.Dispatch<React.SetStateAction<GamificationState>>;
  questions: Question[];
  errorQuestionIds: string[];
}

interface ItemInventory {
  superMushroom: number; // +50 HP
  invincibilityStar: number; // 免伤1次
  stopWatch: number; // +15秒
  fireFlower: number; // 排除2项
}

export const GameMode: React.FC<GameModeProps> = ({
  gameState,
  setGameState,
  questions,
  errorQuestionIds
}) => {
  const [activeTab, setActiveTab] = useState<'quest' | 'arena' | 'shop' | 'achievements'>('quest');
  const [soundEffects, setSoundEffects] = useState(true);

  // Player inventory for Nintendo items
  const [inventory, setInventory] = useState<ItemInventory>({
    superMushroom: 2,
    invincibilityStar: 1,
    stopWatch: 3,
    fireFlower: 2
  });

  // Floating retro notification popup
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // --- 真题闯关 (Quest Mode) Session State ---
  const [activeQuestLevel, setActiveQuestLevel] = useState<number | null>(null);
  const [questQuestionIndex, setQuestQuestionIndex] = useState(0);
  const [questCombo, setQuestCombo] = useState(0);
  const [questScore, setQuestScore] = useState(0);
  const [questSelectedOpt, setQuestSelectedOpt] = useState<string | null>(null);
  const [questFinished, setQuestFinished] = useState(false);
  const [questTimeLeft, setQuestTimeLeft] = useState(20);
  const [eliminatedOptions, setEliminatedOptions] = useState<string[]>([]);
  const [starBonusTriggered, setStarBonusTriggered] = useState(false);

  // --- 错题 Boss 对战 (Battle Arena) Session State ---
  const [inBattle, setInBattle] = useState(false);
  const [selectedBossIndex, setSelectedBossIndex] = useState(0);
  const [userHp, setUserHp] = useState(100);
  const [bossHp, setBossHp] = useState(100);
  const [battleQuestionIdx, setBattleQuestionIdx] = useState(0);
  const [battleTimeLeft, setBattleTimeLeft] = useState(15);
  const [battleLog, setBattleLog] = useState<string[]>([]);
  const [battleWinner, setBattleWinner] = useState<'user' | 'boss' | null>(null);
  const [isStarShieldActive, setIsStarShieldActive] = useState(false);
  const [lastDamagePopup, setLastDamagePopup] = useState<string | null>(null);

  // Boss definitions (Nintendo Style)
  const BOSSES = [
    {
      name: '👾 数量思维陷阱库巴 (Koopa Quant Slime)',
      title: '数理逻辑魔王',
      category: '数量关系',
      maxHp: 120,
      avatar: '👾',
      bgGradient: 'from-amber-950/80 to-red-950/80 border-amber-600',
      description: '掌握各种工程与行程计算迷局，专门袭击计算粗心的考生！'
    },
    {
      name: '👹 逻辑混乱大魔王 (Bowser Logic Master)',
      title: '推理解谜教主',
      category: '判断推理',
      maxHp: 150,
      avatar: '👹',
      bgGradient: 'from-purple-950/80 to-indigo-950/80 border-purple-600',
      description: '设置假言命题与图形旋转九宫格陷阱，试图扰乱你的理性判断！'
    },
    {
      name: '🐉 资料计算迷雾龙 (Data Overload Dragon)',
      title: '高难资分巨兽',
      category: '资料分析',
      maxHp: 180,
      avatar: '🐉',
      bgGradient: 'from-blue-950/80 to-cyan-950/80 border-blue-600',
      description: '吐出海量两期比重与基期计算迷雾，需要精准截位直算方能破解！'
    },
    {
      name: '👻 常识冷门幽灵 (Trivia Phantom)',
      title: '古今考点幽灵',
      category: '常识判断',
      maxHp: 100,
      avatar: '👻',
      bgGradient: 'from-emerald-950/80 to-teal-950/80 border-emerald-600',
      description: '游走于党史法规与齐鲁粤港大湾区考点之间，防不胜防！'
    }
  ];

  // Quest World Levels (Super Mario Bros. Style Map)
  const QUEST_WORLDS = [
    { id: 1, name: 'World 1-1 蘑菇常识平原', region: '国家公务员考试(国考)', category: '常识判断', difficulty: '入门级', icon: '🍄', rewardCoins: 80, rewardExp: 100 },
    { id: 2, name: 'World 2-1 耀西言语森林', region: '多省联考', category: '言语理解与表达', difficulty: '进阶级', icon: '🌿', rewardCoins: 100, rewardExp: 130 },
    { id: 3, name: 'World 3-1 库巴数理迷宫', region: '浙江省考', category: '数量关系', difficulty: '硬核级', icon: '🏰', rewardCoins: 140, rewardExp: 180 },
    { id: 4, name: 'World 4-1 塞尔达逻辑机关岛', region: '江苏省考', category: '判断推理', difficulty: '精英级', icon: '⚡', rewardCoins: 160, rewardExp: 200 },
    { id: 5, name: 'World 5-1 瓦力欧资分算力城', region: '广东省考', category: '资料分析', difficulty: '专家级', icon: '📊', rewardCoins: 180, rewardExp: 240 },
    { id: 6, name: 'World 6-1 联考真题高能秘境', region: '山东省考', category: '常识判断', difficulty: '地狱级', icon: '🔥', rewardCoins: 220, rewardExp: 300 },
    { id: 7, name: 'World 7-1 国考状元金冠巅峰', region: '国家公务员考试(国考)', category: '申论综合', difficulty: '传说级', icon: '👑', rewardCoins: 300, rewardExp: 450 }
  ];

  // Questions pools
  const questQuestions = questions.slice(0, 5); // 5 per quest session
  const battleQuestions = errorQuestionIds.length > 0 
    ? questions.filter(q => errorQuestionIds.includes(q.id))
    : questions;

  // Timers for Quest and Battle
  useEffect(() => {
    if (activeQuestLevel === null || questFinished) return;
    const interval = setInterval(() => {
      setQuestTimeLeft(prev => {
        if (prev <= 1) {
          // Quest time out, counts as wrong answer
          handleQuestAnswer('');
          return 20;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeQuestLevel, questQuestionIndex, questFinished]);

  useEffect(() => {
    if (!inBattle || battleWinner) return;
    const interval = setInterval(() => {
      setBattleTimeLeft(prev => {
        if (prev <= 1) {
          // Battle timeout
          if (isStarShieldActive) {
            setIsStarShieldActive(false);
            setBattleLog(logs => ['⭐ 【无敌星星生效】抵挡了本次超时重创！无敌防护消失！', ...logs]);
          } else {
            setUserHp(h => Math.max(0, h - 25));
            setLastDamagePopup('-25 HP');
            setBattleLog(logs => ['💥 【超时缺答】受到魔王 25 点重创！', ...logs]);
          }
          nextBattleQuestion();
          return 15;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [inBattle, battleWinner, battleQuestionIdx, isStarShieldActive]);

  // Check battle finish
  useEffect(() => {
    if (bossHp <= 0 && inBattle && !battleWinner) {
      setBattleWinner('user');
      showToast('🎉 VICTORIOUS! 击败真题魔王，获得 200 考币 + 400 经验！');
      setGameState(prev => ({
        ...prev,
        exp: prev.exp + 400,
        coins: prev.coins + 200
      }));
    } else if (userHp <= 0 && inBattle && !battleWinner) {
      setBattleWinner('boss');
      showToast('💀 GAME OVER... 你被魔王击倒，请前往道具屋补充蘑菇重整旗鼓！');
    }
  }, [userHp, bossHp, inBattle, battleWinner]);

  // --- Quest Mode Mechanics ---
  const startQuestLevel = (worldId: number) => {
    if (gameState.energy < 1) {
      showToast('⚠️ 体力不足！请休息恢复体力后再挑战！');
      return;
    }
    setGameState(prev => ({ ...prev, energy: prev.energy - 1 }));
    setActiveQuestLevel(worldId);
    setQuestQuestionIndex(0);
    setQuestCombo(0);
    setQuestScore(0);
    setQuestSelectedOpt(null);
    setQuestFinished(false);
    setQuestTimeLeft(20);
    setEliminatedOptions([]);
    setStarBonusTriggered(false);
  };

  const handleQuestAnswer = (choice: string) => {
    if (questSelectedOpt !== null) return;
    setQuestSelectedOpt(choice);

    const currentQ = questQuestions[questQuestionIndex] || questions[0];
    const isCorrect = choice === currentQ.answer;

    if (isCorrect) {
      const newCombo = questCombo + 1;
      setQuestCombo(newCombo);
      const points = 20 + newCombo * 5;
      setQuestScore(s => s + points);
      showToast(`✨ PERFECT! +${points}分 | 连击 🔥 x${newCombo}`);

      // Random Question Mark Block ❓ bonus event (20% chance)
      if (Math.random() < 0.35 && !starBonusTriggered) {
        setStarBonusTriggered(true);
        setGameState(prev => ({ ...prev, coins: prev.coins + 30 }));
        showToast('❓ 撞击【问号砖块】！意外掉落 🪙 30 金币！');
      }
    } else {
      setQuestCombo(0);
      showToast('❌ MISS! 答错了，连击中断！');
    }

    setTimeout(() => {
      if (questQuestionIndex + 1 < questQuestions.length) {
        setQuestQuestionIndex(i => i + 1);
        setQuestSelectedOpt(null);
        setQuestTimeLeft(20);
        setEliminatedOptions([]);
        setStarBonusTriggered(false);
      } else {
        setQuestFinished(true);
        const bonusCoins = Math.round(questScore / 2);
        setGameState(prev => ({
          ...prev,
          exp: prev.exp + questScore * 2,
          coins: prev.coins + bonusCoins
        }));
      }
    }, 1200);
  };

  // --- Item Usage in Quest/Battle ---
  const useFireFlowerInQuest = () => {
    if (inventory.fireFlower <= 0) {
      showToast('🛒 智慧之花不足，请先去奇诺比奥道具屋购买！');
      return;
    }
    const currentQ = questQuestions[questQuestionIndex] || questions[0];
    const wrongOpts = currentQ.options.filter(o => o.charAt(0) !== currentQ.answer);
    const toEliminate = wrongOpts.slice(0, 2).map(o => o.charAt(0));
    setEliminatedOptions(toEliminate);
    setInventory(prev => ({ ...prev, fireFlower: prev.fireFlower - 1 }));
    showToast('💡 智慧之花生效！成功排除2个错误干扰项！');
  };

  const useStopWatchInQuest = () => {
    if (inventory.stopWatch <= 0) {
      showToast('🛒 停滞怀表不足！');
      return;
    }
    setQuestTimeLeft(t => t + 15);
    setInventory(prev => ({ ...prev, stopWatch: prev.stopWatch - 1 }));
    showToast('⏱️ 停滞怀表发动！倒计时延长 +15 秒！');
  };

  // --- Battle Arena Mechanics ---
  const startBossBattle = (bossIdx: number) => {
    setSelectedBossIndex(bossIdx);
    const targetBoss = BOSSES[bossIdx];
    setUserHp(100);
    setBossHp(targetBoss.maxHp);
    setBattleQuestionIdx(0);
    setBattleTimeLeft(15);
    setInBattle(true);
    setBattleWinner(null);
    setIsStarShieldActive(false);
    setBattleLog([`⚔️ 擂台开启！【${targetBoss.name}】登场！HP: ${targetBoss.maxHp}`]);
  };

  const handleBattleAttack = (choice: string) => {
    const q = battleQuestions[battleQuestionIdx % battleQuestions.length];
    const isCorrect = choice === q.answer;

    if (isCorrect) {
      const dmg = Math.floor(Math.random() * 15) + 30; // 30-45 dmg
      setBossHp(h => Math.max(0, h - dmg));
      setLastDamagePopup(`💥 -${dmg} HP`);
      setBattleLog(logs => [
        `⚔️【极光斩】回答正确！对魔王造成 ${dmg} 点暴击伤害！`,
        ...logs
      ]);
    } else {
      if (isStarShieldActive) {
        setIsStarShieldActive(false);
        setBattleLog(logs => [
          `⭐【无敌星星】回答错误，但无敌护盾为你吸收了所有伤害！`,
          ...logs
        ]);
      } else {
        const bossDmg = Math.floor(Math.random() * 10) + 20; // 20-30 dmg
        setUserHp(h => Math.max(0, h - bossDmg));
        setLastDamagePopup(`💀 -${bossDmg} HP`);
        setBattleLog(logs => [
          `💥【魔王反击】答错！正确答案是 [${q.answer}]，你受到 ${bossDmg} 点重创！`,
          ...logs
        ]);
      }
    }

    nextBattleQuestion();
  };

  const nextBattleQuestion = () => {
    setBattleQuestionIdx(i => i + 1);
    setBattleTimeLeft(15);
  };

  const useSuperMushroomInBattle = () => {
    if (inventory.superMushroom <= 0) {
      showToast('🛒 超级蘑菇数量不足！');
      return;
    }
    setUserHp(h => Math.min(100, h + 50));
    setInventory(prev => ({ ...prev, superMushroom: prev.superMushroom - 1 }));
    setBattleLog(logs => ['🍄 【1-UP!】吃下超级蘑菇，恢复 50 点生命值！', ...logs]);
    showToast('🍄 吃下超级蘑菇！HP +50！');
  };

  const useInvincibilityStarInBattle = () => {
    if (inventory.invincibilityStar <= 0) {
      showToast('🛒 无敌星星不足！');
      return;
    }
    setIsStarShieldActive(true);
    setInventory(prev => ({ ...prev, invincibilityStar: prev.invincibilityStar - 1 }));
    setBattleLog(logs => ['⭐ 【无敌模式】开启无敌星星护盾！下次答错免扣血！', ...logs]);
    showToast('⭐ 无敌星星激活！防御罩已开启！');
  };

  // --- Shop Purchases ---
  const buyItem = (itemKey: keyof ItemInventory, cost: number, itemName: string) => {
    if (gameState.coins < cost) {
      showToast('🪙 金币不足，请多去闯关赚取金币！');
      return;
    }
    setGameState(prev => ({ ...prev, coins: prev.coins - cost }));
    setInventory(prev => ({ ...prev, [itemKey]: prev[itemKey] + 1 }));
    showToast(`🛒 购买成功！获得 1 个【${itemName}】！`);
  };

  return (
    <div className="space-y-6">
      {/* Toast floating popup */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-amber-400 text-slate-950 px-4 py-2.5 rounded-2xl font-bold shadow-2xl border-2 border-amber-200 animate-bounce text-xs flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-slate-950" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner - Nintendo Retro Arcade Style */}
      <div className="bg-gradient-to-r from-red-950 via-slate-900 to-indigo-950 border-2 border-red-500/40 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        {/* Decorative background shapes */}
        <div className="absolute top-2 right-4 text-6xl opacity-15 select-none pointer-events-none">
          🍄 ⭐ ❓ 🪙
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full bg-red-600 text-white font-black text-xs tracking-wider uppercase border border-red-400 shadow-sm">
                Nintendo Style
              </span>
              <span className="text-xs text-amber-300 font-mono flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>真题创意趣味闯关系统</span>
              </span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center space-x-2">
              <Gamepad2 className="w-8 h-8 text-amber-400 animate-pulse" />
              <span>超级考霸历险记 (Super Exam Bros.)</span>
            </h1>
            <p className="text-slate-300 text-xs">
              融合近15年国考省考真题库，以任天堂经典关卡与错题擂台设计，助你轻松通关公考！
            </p>
          </div>

          {/* Nintendo Arcade Status HUD Bar */}
          <div className="bg-slate-950/80 border-2 border-amber-500/40 rounded-2xl p-3 flex items-center gap-4 text-xs font-mono shadow-inner">
            <div className="flex items-center space-x-1 text-red-400 font-bold">
              <Heart className="w-4 h-4 fill-red-500 text-red-500" />
              <span>HP 100/100</span>
            </div>
            <div className="h-4 w-px bg-slate-800" />
            <div className="flex items-center space-x-1 text-amber-400 font-bold">
              <Coins className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>🪙 {gameState.coins}</span>
            </div>
            <div className="h-4 w-px bg-slate-800" />
            <div className="flex items-center space-x-1 text-emerald-400 font-bold">
              <Zap className="w-4 h-4 text-emerald-400" />
              <span>⚡ {gameState.energy}/10</span>
            </div>
            <button
              onClick={() => setSoundEffects(!soundEffects)}
              className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors ml-1"
              title="切换游戏音效"
            >
              {soundEffects ? <Volume2 className="w-4 h-4 text-amber-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            </button>
          </div>
        </div>

        {/* Navigation Tabs (World Map / Boss Battle / Toad Shop / Badges) */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-slate-800/80 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('quest')}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center space-x-2 whitespace-nowrap ${
              activeTab === 'quest'
                ? 'bg-red-600 text-white shadow-lg border border-red-400 scale-105'
                : 'bg-slate-900/90 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <span>🗺️ 世界关卡地图</span>
          </button>

          <button
            onClick={() => setActiveTab('arena')}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center space-x-2 whitespace-nowrap ${
              activeTab === 'arena'
                ? 'bg-purple-600 text-white shadow-lg border border-purple-400 scale-105'
                : 'bg-slate-900/90 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <Swords className="w-4 h-4 text-amber-300" />
            <span>👹 错题魔王擂台</span>
          </button>

          <button
            onClick={() => setActiveTab('shop')}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center space-x-2 whitespace-nowrap ${
              activeTab === 'shop'
                ? 'bg-amber-600 text-white shadow-lg border border-amber-400 scale-105'
                : 'bg-slate-900/90 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <ShoppingBag className="w-4 h-4 text-amber-200" />
            <span>🍄 奇诺比奥道具屋</span>
          </button>

          <button
            onClick={() => setActiveTab('achievements')}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center space-x-2 whitespace-nowrap ${
              activeTab === 'achievements'
                ? 'bg-emerald-600 text-white shadow-lg border border-emerald-400 scale-105'
                : 'bg-slate-900/90 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <Trophy className="w-4 h-4 text-emerald-200" />
            <span>🏆 任天堂成就与神装</span>
          </button>
        </div>
      </div>

      {/* TAB 1: 超级考霸历险记 (QUEST MODE) */}
      {activeTab === 'quest' && (
        <div>
          {/* If actively in a quest level */}
          {activeQuestLevel !== null ? (
            <div className="bg-slate-900 border-2 border-red-500/30 rounded-3xl p-6 shadow-2xl space-y-6">
              {/* Level Header HUD */}
              <div className="flex items-center justify-between bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex items-center space-x-3">
                  <span className="text-3xl">🍄</span>
                  <div>
                    <h2 className="font-black text-amber-300 text-sm">
                      {QUEST_WORLDS.find(w => w.id === activeQuestLevel)?.name}
                    </h2>
                    <p className="text-slate-400 text-xs">
                      第 {questQuestionIndex + 1} / {questQuestions.length} 关卡题目 | 得分: <span className="text-amber-400 font-bold">{questScore}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  {/* Fireball Combo indicator */}
                  {questCombo > 1 && (
                    <div className="bg-red-950 text-red-400 border border-red-700 px-3 py-1 rounded-xl text-xs font-black animate-bounce flex items-center space-x-1">
                      <Flame className="w-4 h-4 text-red-500" />
                      <span>🔥 COMBO x{questCombo}</span>
                    </div>
                  )}

                  {/* Retro countdown bar */}
                  <div className="flex items-center space-x-1 text-xs text-amber-300 font-mono bg-slate-900 px-3 py-1.5 rounded-xl border border-amber-500/40">
                    <Clock className="w-4 h-4 text-amber-400 animate-spin" />
                    <span>{questTimeLeft}s</span>
                  </div>

                  <button
                    onClick={() => setActiveQuestLevel(null)}
                    className="text-xs text-slate-400 hover:text-white bg-slate-800 px-3 py-1.5 rounded-xl transition-colors"
                  >
                    退出关卡
                  </button>
                </div>
              </div>

              {!questFinished ? (
                <div className="space-y-6">
                  {/* Current Question Stem */}
                  {(() => {
                    const q = questQuestions[questQuestionIndex] || questions[0];
                    return (
                      <div className="space-y-4">
                        <div className="flex items-center space-x-2">
                          <span className="px-2.5 py-0.5 rounded bg-indigo-950 text-indigo-300 font-bold text-xs border border-indigo-800">
                            {q.region}
                          </span>
                          <span className="px-2.5 py-0.5 rounded bg-amber-950 text-amber-300 font-bold text-xs border border-amber-800">
                            {q.category}
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-white leading-relaxed bg-slate-950/60 p-5 rounded-2xl border border-slate-800">
                          {q.stem}
                        </h3>

                        {/* Power-Up Quick Bar in Quiz */}
                        <div className="flex items-center space-x-3 bg-slate-950/80 p-3 rounded-2xl border border-slate-800">
                          <span className="text-xs text-slate-400 font-bold">任天堂辅助道具:</span>
                          <button
                            onClick={useFireFlowerInQuest}
                            disabled={inventory.fireFlower <= 0}
                            className="px-3 py-1.5 rounded-xl bg-amber-950 hover:bg-amber-900 text-amber-300 text-xs font-bold border border-amber-700 disabled:opacity-40 flex items-center space-x-1 transition-all"
                          >
                            <Lightbulb className="w-3.5 h-3.5" />
                            <span>智慧之花 (x{inventory.fireFlower})</span>
                          </button>
                          <button
                            onClick={useStopWatchInQuest}
                            disabled={inventory.stopWatch <= 0}
                            className="px-3 py-1.5 rounded-xl bg-blue-950 hover:bg-blue-900 text-blue-300 text-xs font-bold border border-blue-700 disabled:opacity-40 flex items-center space-x-1 transition-all"
                          >
                            <Hourglass className="w-3.5 h-3.5" />
                            <span>停滞怀表 (x{inventory.stopWatch})</span>
                          </button>
                        </div>

                        {/* Options */}
                        <div className="grid grid-cols-1 gap-3">
                          {q.options.map(opt => {
                            const char = opt.charAt(0);
                            const isSelected = questSelectedOpt === char;
                            const isCorrect = char === q.answer;
                            const isEliminated = eliminatedOptions.includes(char);

                            let btnStyle = "bg-slate-950 border-slate-800 hover:border-amber-500 text-slate-200";
                            if (questSelectedOpt !== null) {
                              if (isCorrect) btnStyle = "bg-emerald-950 border-emerald-500 text-emerald-200 font-bold";
                              else if (isSelected) btnStyle = "bg-red-950 border-red-500 text-red-200";
                            }
                            if (isEliminated) {
                              btnStyle = "opacity-30 line-through bg-slate-950 border-slate-900 text-slate-600 pointer-events-none";
                            }

                            return (
                              <button
                                key={opt}
                                disabled={questSelectedOpt !== null || isEliminated}
                                onClick={() => handleQuestAnswer(char)}
                                className={`w-full text-left p-4 rounded-2xl border-2 text-sm font-medium transition-all flex items-center justify-between ${btnStyle}`}
                              >
                                <span>{opt}</span>
                                {questSelectedOpt !== null && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                                {questSelectedOpt !== null && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-400" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ) : (
                /* Quest Finished Screen */
                <div className="text-center py-8 space-y-6 bg-slate-950/80 p-6 rounded-3xl border border-amber-500/30">
                  <div className="text-6xl animate-bounce">🚩 ⭐ 🍄</div>
                  <h2 className="text-2xl font-black text-amber-300">STAGE CLEAR! 关卡成功通关！</h2>
                  <p className="text-slate-300 text-sm">
                    恭喜获得经验 <span className="text-amber-400 font-bold">+{questScore * 2}</span> | 考币 <span className="text-amber-400 font-bold">+{Math.round(questScore / 2)}</span>
                  </p>

                  <div className="flex justify-center gap-4">
                    <button
                      onClick={() => setActiveQuestLevel(null)}
                      className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-2xl shadow-xl transition-all"
                    >
                      返回世界地图
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Super Mario World Map Level Select */
            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-white flex items-center space-x-2">
                      <span className="text-2xl">🗺️</span>
                      <span>公考全真世界关卡地图 (World Select)</span>
                    </h2>
                    <p className="text-slate-400 text-xs mt-1">
                      沿着超级马里奥式管道地图突破各个模块关卡，解锁奖励与隐藏问号砖块！
                    </p>
                  </div>
                </div>

                {/* Pipe Node World Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                  {QUEST_WORLDS.map((w) => (
                    <div
                      key={w.id}
                      className="bg-slate-950 border-2 border-slate-800 hover:border-red-500/70 rounded-3xl p-5 transition-all flex flex-col justify-between space-y-4 group shadow-lg relative overflow-hidden"
                    >
                      {/* Pipe top icon */}
                      <div className="flex items-center justify-between">
                        <span className="text-3xl">{w.icon}</span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-red-950 text-red-300 font-bold border border-red-800">
                          {w.difficulty}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-black text-amber-300 text-sm group-hover:text-amber-200 transition-colors">
                          {w.name}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">
                          地区：{w.region} | 模块：{w.category}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs">
                        <span className="text-amber-400 font-mono font-bold flex items-center space-x-1">
                          <Coins className="w-3.5 h-3.5" />
                          <span>+{w.rewardCoins} 考币</span>
                        </span>

                        <button
                          onClick={() => startQuestLevel(w.id)}
                          className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold shadow-md flex items-center space-x-1 transition-all group-hover:scale-105"
                        >
                          <span>钻入水管挑战</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: 错题 Boss 擂台 (BOSS BATTLE ARENA) */}
      {activeTab === 'arena' && (
        <div className="space-y-6">
          {!inBattle ? (
            /* Boss Selection Screen */
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
              <div>
                <h2 className="text-xl font-black text-white flex items-center space-x-2">
                  <Swords className="w-6 h-6 text-purple-400" />
                  <span>错题魔王擂台 (Mistake Monster Boss Arena)</span>
                </h2>
                <p className="text-slate-400 text-xs mt-1">
                  选择真题陷阱魔王，利用考霸招式与任天堂道具绝地反击，将错题彻底扫清！
                </p>
              </div>

              {/* Boss Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {BOSSES.map((boss, idx) => (
                  <div
                    key={boss.name}
                    className={`bg-gradient-to-br ${boss.bgGradient} rounded-3xl p-6 border-2 shadow-2xl flex flex-col justify-between space-y-4`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <span className="text-4xl">{boss.avatar}</span>
                        <div>
                          <h3 className="font-black text-white text-base">{boss.name}</h3>
                          <p className="text-amber-300 text-xs font-bold">{boss.title} | HP {boss.maxHp}</p>
                        </div>
                      </div>
                    </div>

                    <p className="text-slate-300 text-xs leading-relaxed bg-slate-950/60 p-3 rounded-2xl border border-slate-800/80">
                      {boss.description}
                    </p>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs text-purple-200 font-mono">
                        掉落: 200 考币 + 400 经验
                      </span>
                      <button
                        onClick={() => startBossBattle(idx)}
                        className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-2xl font-black text-xs shadow-xl flex items-center space-x-1.5 transition-all hover:scale-105"
                      >
                        <Swords className="w-4 h-4 text-amber-300" />
                        <span>挑战魔王</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Active Boss Battle RPG Screen */
            <div className="bg-slate-950 border-2 border-purple-500/50 rounded-3xl p-6 shadow-2xl space-y-6">
              {/* Boss Arena HUD (Health Bars) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Player Health Bar */}
                <div className="bg-slate-900/90 border-2 border-red-500/40 p-4 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between text-xs font-black text-white">
                    <span className="flex items-center space-x-1">
                      <Heart className="w-4 h-4 fill-red-500 text-red-500" />
                      <span>考霸勇士 HP</span>
                    </span>
                    <span className="text-red-400 font-mono">{userHp}/100</span>
                  </div>
                  <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div 
                      className="h-full bg-gradient-to-r from-red-600 to-emerald-500 transition-all duration-500" 
                      style={{ width: `${Math.max(0, userHp)}%` }}
                    />
                  </div>
                </div>

                {/* Boss Health Bar */}
                <div className="bg-slate-900/90 border-2 border-purple-500/40 p-4 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between text-xs font-black text-white">
                    <span className="flex items-center space-x-1">
                      <Skull className="w-4 h-4 text-purple-400" />
                      <span>{BOSSES[selectedBossIndex].name}</span>
                    </span>
                    <span className="text-purple-400 font-mono">{bossHp}/{BOSSES[selectedBossIndex].maxHp}</span>
                  </div>
                  <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div 
                      className="h-full bg-gradient-to-r from-purple-600 to-amber-500 transition-all duration-500" 
                      style={{ width: `${Math.max(0, (bossHp / BOSSES[selectedBossIndex].maxHp) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {!battleWinner ? (
                /* Turn Combat Area */
                <div className="space-y-6">
                  {/* Question Stem */}
                  {(() => {
                    const q = battleQuestions[battleQuestionIdx % battleQuestions.length] || questions[0];
                    return (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs px-2.5 py-0.5 rounded bg-purple-950 text-purple-300 font-bold border border-purple-800">
                            魔王试炼题 #{battleQuestionIdx + 1}
                          </span>
                          <span className="text-xs font-mono text-amber-300 bg-slate-900 px-3 py-1 rounded-xl border border-amber-500/40">
                            倒计时: {battleTimeLeft}s
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-white bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
                          {q.stem}
                        </h3>

                        {/* Battle Action Commands */}
                        <div className="flex flex-wrap items-center gap-3 bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
                          <span className="text-xs text-purple-300 font-bold">道具背包操作:</span>
                          <button
                            onClick={useSuperMushroomInBattle}
                            disabled={inventory.superMushroom <= 0}
                            className="px-3 py-1.5 rounded-xl bg-red-950 hover:bg-red-900 text-red-300 text-xs font-bold border border-red-700 disabled:opacity-40 flex items-center space-x-1"
                          >
                            <span>🍄 吃蘑菇 (回复50HP) [x{inventory.superMushroom}]</span>
                          </button>
                          <button
                            onClick={useInvincibilityStarInBattle}
                            disabled={inventory.invincibilityStar <= 0 || isStarShieldActive}
                            className="px-3 py-1.5 rounded-xl bg-amber-950 hover:bg-amber-900 text-amber-300 text-xs font-bold border border-amber-700 disabled:opacity-40 flex items-center space-x-1"
                          >
                            <span>⭐ 无敌星星 (免伤) [x{inventory.invincibilityStar}]</span>
                          </button>
                        </div>

                        {/* Options Buttons */}
                        <div className="grid grid-cols-1 gap-3">
                          {q.options.map(opt => {
                            const char = opt.charAt(0);
                            return (
                              <button
                                key={opt}
                                onClick={() => handleBattleAttack(char)}
                                className="w-full text-left p-4 rounded-2xl bg-slate-900 border-2 border-slate-800 hover:border-purple-500 text-slate-200 text-sm font-medium transition-all"
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Battle Log Box */}
                  <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl font-mono text-xs space-y-1 max-h-36 overflow-y-auto">
                    <div className="text-slate-400 font-bold mb-1">📜 战斗日志 (Battle Log):</div>
                    {battleLog.map((log, i) => (
                      <div key={i} className="text-slate-300">
                        {log}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                /* Battle Outcome Screen */
                <div className="text-center py-8 space-y-6 bg-slate-900/90 p-6 rounded-3xl border border-purple-500/30">
                  <div className="text-6xl">{battleWinner === 'user' ? '🏆 ⚔️ 🎉' : '💀 👻 💔'}</div>
                  <h2 className={`text-2xl font-black ${battleWinner === 'user' ? 'text-amber-300' : 'text-red-400'}`}>
                    {battleWinner === 'user' ? 'VICTORY! 顺利击败真题魔王！' : 'DEFEATED! 勇士不幸倒下...'}
                  </h2>
                  <p className="text-slate-300 text-sm">
                    {battleWinner === 'user' 
                      ? '通过实战成功巩固了错题知识点！奖励 200 考币与 400 经验！'
                      : '错题魔王较为顽强，建议去【错题重温】复习后再来挑战！'}
                  </p>

                  <div className="flex justify-center gap-4">
                    <button
                      onClick={() => setInBattle(false)}
                      className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-2xl shadow-xl transition-all"
                    >
                      返回魔王选择
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: 奇诺比奥道具屋 (TOAD'S ITEM SHOP) */}
      {activeTab === 'shop' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-white flex items-center space-x-2">
                <span className="text-2xl">🍄</span>
                <span>奇诺比奥道具屋 (Toad's Power-Up Shop)</span>
              </h2>
              <p className="text-slate-400 text-xs mt-1">
                消耗刷题赚取的考币 🪙 购买任天堂神器，助力关卡速通与魔王挑战！
              </p>
            </div>
            <div className="bg-slate-950 px-4 py-2 rounded-2xl border border-amber-500/40 text-amber-300 font-mono font-bold text-xs flex items-center space-x-1">
              <Coins className="w-4 h-4 text-amber-400" />
              <span>🪙 当前考币: {gameState.coins}</span>
            </div>
          </div>

          {/* Shop Item Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Super Mushroom */}
            <div className="bg-slate-950 border-2 border-red-500/40 rounded-3xl p-5 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <span className="text-4xl block">🍄</span>
                <h3 className="font-bold text-white text-sm">超级红蘑菇</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  错题擂台战术神药！立即为考霸勇士回复 50 点生命值（HP）。
                </p>
              </div>
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-amber-400 font-bold">🪙 60 考币</span>
                <button
                  onClick={() => buyItem('superMushroom', 60, '超级红蘑菇')}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold transition-all"
                >
                  购买道具
                </button>
              </div>
            </div>

            {/* Invincibility Star */}
            <div className="bg-slate-950 border-2 border-amber-500/40 rounded-3xl p-5 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <span className="text-4xl block">⭐</span>
                <h3 className="font-bold text-white text-sm">无敌金星</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  激活无敌防护罩！在魔王战中免除下一次答错或超时扣血重创。
                </p>
              </div>
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-amber-400 font-bold">🪙 90 考币</span>
                <button
                  onClick={() => buyItem('invincibilityStar', 90, '无敌金星')}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition-all"
                >
                  购买道具
                </button>
              </div>
            </div>

            {/* Stop Watch */}
            <div className="bg-slate-950 border-2 border-blue-500/40 rounded-3xl p-5 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <span className="text-4xl block">⏱️</span>
                <h3 className="font-bold text-white text-sm">停滞怀表</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  时间停滞！在关卡闯关中延长答题倒计时 +15 秒。
                </p>
              </div>
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-amber-400 font-bold">🪙 40 考币</span>
                <button
                  onClick={() => buyItem('stopWatch', 40, '停滞怀表')}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all"
                >
                  购买道具
                </button>
              </div>
            </div>

            {/* Fire Flower */}
            <div className="bg-slate-950 border-2 border-emerald-500/40 rounded-3xl p-5 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <span className="text-4xl block">💡</span>
                <h3 className="font-bold text-white text-sm">智慧之花</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  自动点亮干扰项！在关卡中排除2个错误干扰选项。
                </p>
              </div>
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-amber-400 font-bold">🪙 50 考币</span>
                <button
                  onClick={() => buyItem('fireFlower', 50, '智慧之花')}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all"
                >
                  购买道具
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: 任天堂成就与神装 (BADGES & ACHIEVEMENTS) */}
      {activeTab === 'achievements' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div>
            <h2 className="text-xl font-black text-white flex items-center space-x-2">
              <Trophy className="w-6 h-6 text-emerald-400" />
              <span>任天堂神装与全真成就展柜</span>
            </h2>
            <p className="text-slate-400 text-xs mt-1">
              完成特定备考勋章任务，展示你的超级考霸荣誉！
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-950 border border-slate-800 p-5 rounded-3xl flex items-center space-x-4">
              <span className="text-4xl">🪙</span>
              <div className="space-y-1">
                <h3 className="font-bold text-white text-sm">马里奥金币收割机</h3>
                <p className="text-xs text-slate-400">累计获取 500+ 考币金币</p>
                <div className="text-xs text-emerald-400 font-bold">已解锁 🟢</div>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 p-5 rounded-3xl flex items-center space-x-4">
              <span className="text-4xl">⭐</span>
              <div className="space-y-1">
                <h3 className="font-bold text-white text-sm">无敌星星全胜王</h3>
                <p className="text-xs text-slate-400">连续答对 10 题无失误</p>
                <div className="text-xs text-emerald-400 font-bold">已解锁 🟢</div>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 p-5 rounded-3xl flex items-center space-x-4">
              <span className="text-4xl">🍄</span>
              <div className="space-y-1">
                <h3 className="font-bold text-white text-sm">绿蘑菇续命大师</h3>
                <p className="text-xs text-slate-400">在错题魔王战中使用超级蘑菇反击</p>
                <div className="text-xs text-emerald-400 font-bold">已解锁 🟢</div>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 p-5 rounded-3xl flex items-center space-x-4">
              <span className="text-4xl">👑</span>
              <div className="space-y-1">
                <h3 className="font-bold text-white text-sm">国考状元神殿冕冠</h3>
                <p className="text-xs text-slate-400">通关 World 7 顶级巅峰关卡</p>
                <div className="text-xs text-amber-400 font-bold">挑战中 ⏳</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
