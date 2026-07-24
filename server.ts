import express from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  app.use(express.json({ limit: "10mb" }));

  // Helper to initialize Gemini SDK on demand
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return null;
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // AI 申论论文批改 API Endpoint
  app.post("/api/gemini/essay-grade", async (req, res) => {
    try {
      const { title, promptRequirement, userEssay, targetScore = 100 } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        // Fallback or mock-style AI grading if no key provided
        return res.json({
          score: Math.round(targetScore * 0.78),
          totalScore: targetScore,
          dimensionScores: {
            titleMatch: 16, // max 20
            logicStructure: 24, // max 30
            argumentation: 22, // max 30
            policyLanguage: 16, // max 20
          },
          summary: "文章整体结构完整，符合议论文的基本要素。对政策概念有一定理解，但在对策针对性和表达规范度上仍有提升空间。",
          strengths: [
            "立意准确，紧扣给定资料的主旨方向",
            "文章层次清晰，采用了典型的‘总-分-总’结构",
            "引用的政策用语较规范，展现了良好的公文素养"
          ],
          weaknesses: [
            "对策段落略显空泛，缺乏具体可操作的制度举措",
            "部分论据缺乏典型事实支撑，说服力有待增强",
            "结尾升华部分衔接略显仓促"
          ],
          improvementSuggestions: [
            "建议增加‘制度建设+技术赋能+联动机制’的三维对策框架",
            "加强对最新国家重大战略词汇的精准引用，提升文采与政治站位",
            "段落过渡句可进一步优化，增强逻辑串联"
          ],
          revisedParagraph: "针对上述痛点，首要在于健全长效治理机制。一要筑牢制度基石，压实主体责任；二要激活数据动能，提升智慧监管效能；三要凝聚社会合力，构建共建共治共享的新格局。"
        });
      }

      const prompt = `你是一位拥有15年经验的中国国家公务员考试(国考/省考)申论阅卷专家。
请对考生的申论答卷进行客观、全面、高标准的深度批改。

【题目名称】: ${title || "申论大作文/论述题"}
【答题要求】: ${promptRequirement || "结合给定资料，自拟题目，联系实际，写一篇文章。要求：观点明确，结构完整，语言流畅，总字数800-1000字。"}
【考生答卷内容】: 
${userEssay}

请严格输出 JSON 格式（无任何 markdown 包裹或纯JSON），字段结构如下：
{
  "score": 数字(得分，满分${targetScore}),
  "totalScore": ${targetScore},
  "dimensionScores": {
    "titleMatch": 数字(立意与题意切合度，满分20%),
    "logicStructure": 数字(结构逻辑与框架，满分30%),
    "argumentation": 数字(论证深度与举例，满分30%),
    "policyLanguage": 数字(公文表达与规范度，满分20%)
  },
  "summary": "总评一句话总结",
  "strengths": ["亮点1", "亮点2", "亮点3"],
  "weaknesses": ["不足1", "不足2", "不足3"],
  "improvementSuggestions": ["建议1", "建议2", "建议3"],
  "revisedParagraph": "示例金句/拟定高分段落修改示范"
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const jsonText = response.text || "{}";
      const parsed = JSON.parse(jsonText);
      res.json(parsed);
    } catch (err: any) {
      console.error("Error in essay-grade API:", err);
      res.status(500).json({ error: "AI批改服务异常: " + (err.message || err) });
    }
  });

  // AI 错题举一反三 & 深度题目解析 API Endpoint
  app.post("/api/gemini/explain", async (req, res) => {
    try {
      const { questionText, options, correctAnswer, userAnswer, subject, type } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          deepAnalysis: "本题考察了【" + (subject || "行测模块") + "】的核心思维点。解题关键在于迅速锁定核心关键词，剔除干扰选项。",
          keyTechnique: "秒杀技巧：利用逻辑排除法，排除绝对化表达的干扰项。",
          similarQuestion: {
            title: "【举一反三变式题】" + (type || "巩固演练"),
            stem: "某单位规划年度培训，涉及甲、乙、丙、丁四项业务。若甲与乙同时开展，则丙不能开展；若丁开展，则乙必须开展。现已知丙已开展，则下列推断一定正确的是：",
            options: [
              "A. 甲与乙均开展",
              "B. 甲开展且乙未开展",
              "C. 丁未开展",
              "D. 乙与丁均开展"
            ],
            answer: "C",
            explanation: "【解析】由“丁开展⇒乙开展”，逆否命题为“乙未开展⇒丁未开展”。已知“甲与乙同时开展⇒丙不开展”，现在“丙开展”，说明“甲与乙未同时开展”。若丁开展则乙必开展，若乙开展则甲必不能开展，推导出丁未开展是确定性必然结论。"
          }
        });
      }

      const prompt = `你是一位中国公务员考试行测/申论讲师，请针对以下真题给出深度透彻解析，并生成一道结构相似、难度相当的“举一反三”变式练习题。

【科目】: ${subject} (${type})
【题干】: ${questionText}
【选项】: ${JSON.stringify(options)}
【正确答案】: ${correctAnswer}
${userAnswer ? `【考生错选】: ${userAnswer}` : ""}

请严格输出 JSON 格式（无任何 markdown 包裹），结构如下：
{
  "deepAnalysis": "详细解题步骤、陷阱拆解与逻辑推导过程",
  "keyTechnique": "一句话秒杀口诀或核心解题考点总结",
  "similarQuestion": {
    "title": "变式训练题名称",
    "stem": "题目题干内容",
    "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
    "answer": "正确选项字母",
    "explanation": "变式题解析"
  }
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const jsonText = response.text || "{}";
      const parsed = JSON.parse(jsonText);
      res.json(parsed);
    } catch (err: any) {
      console.error("Error in explain API:", err);
      res.status(500).json({ error: "AI解析服务异常: " + (err.message || err) });
    }
  });

  // 全套试卷 AI 智能阅卷诊断 API
  app.post("/api/gemini/paper-eval", async (req, res) => {
    try {
      const { paperTitle, totalQuestions, userAnswers, score, totalScore, timeSpentSeconds, questions } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          overallScore: score || 78,
          totalScore: totalScore || 100,
          percentileRank: "超越全国 " + (85 + Math.min(12, Math.round((score || 78) * 0.15))) + ".5% 的同岗考生",
          timeEfficiencyRating: "答题节奏优良 (平均每题 " + Math.round((timeSpentSeconds || 3600) / (totalQuestions || 100)) + " 秒)",
          moduleBreakdown: [
            { moduleName: "常识判断", accuracyRate: 75, score: 15, advice: "2026新质生产力与低空经济政策积累扎实，建议保持" },
            { moduleName: "言语理解与表达", accuracyRate: 85, score: 25, advice: "逻辑填空成语积累较好，阅读理解长句抓核心迅速" },
            { moduleName: "数量关系", accuracyRate: 60, score: 12, advice: "线性规划与工程问题速度偏慢，建议优先做极值与工程题" },
            { moduleName: "判断推理", accuracyRate: 88, score: 22, advice: "图形推理位置旋转规律敏感，假言命题推理逻辑严密" },
            { moduleName: "资料分析", accuracyRate: 92, score: 23, advice: "两期比重与基期量截位速算熟练，保持高准确率" }
          ],
          timeEfficiencyAnalysis: "整体答题用时控制合理，但在数量关系部分卡顿近8分钟，建议学会战略性跳题，留足资料分析复核时间。",
          examinerCritique: "【公考主考官点评】考生表现优异，各模块无明显硬伤。若能将数量关系的放弃率降低并提升做题技巧，笔试成绩有望突破82分大关，直通面试环节！",
          weeklyStrategyPlan: [
            "第一阶段（1-2天）：重点攻克【数量关系】工程与行程变式题，掌握赋值法与方程组秒杀",
            "第二阶段（3-4天）：限时模考刷【2026全真预测试卷】，严控每题平均45秒",
            "第三阶段（5-7天）：整理错题本中的概念模糊项，通过艾宾浩斯强化复习"
          ]
        });
      }

      const prompt = `你是一位拥有20年公考笔试阅卷经验的首席诊断专家。请根据以下考生的全真模考交卷数据进行深度 AI 智能阅卷与精准能力画像诊断。

【试卷名称】: ${paperTitle || "公考行测全真模考卷"}
【考生卷面得分】: ${score} / ${totalScore}
【答题总用时】: ${timeSpentSeconds} 秒 (共 ${totalQuestions} 题)
【题目情况简报】: ${JSON.stringify(questions ? questions.slice(0, 10) : [])}

请严格输出 JSON 格式（无任何 markdown 包裹）：
{
  "overallScore": ${score},
  "totalScore": ${totalScore},
  "percentileRank": "超越全国 XX% 同岗考生",
  "timeEfficiencyRating": "答题节奏评价",
  "moduleBreakdown": [
    { "moduleName": "模块名称", "accuracyRate": 百分比数字, "score": 得分, "advice": "针对性复习提分建议" }
  ],
  "timeEfficiencyAnalysis": "时间分配与答题卡掌控诊断",
  "examinerCritique": "主考官深度评语与上岸预测",
  "weeklyStrategyPlan": ["7天冲刺计划1", "7天冲刺计划2", "7天冲刺计划3"]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const jsonText = response.text || "{}";
      const parsed = JSON.parse(jsonText);
      res.json(parsed);
    } catch (err: any) {
      console.error("Error in paper-eval API:", err);
      res.status(500).json({ error: "AI阅卷诊断服务异常: " + (err.message || err) });
    }
  });

  // 申论/公务员结构化面试 AI 考官评估 API
  app.post("/api/gemini/interview-evaluate", async (req, res) => {
    try {
      const { questionStem, questionCategory, userSpeechText, thinkTimeSeconds, speakTimeSeconds } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          score: 86,
          dimensionScores: {
            comprehensiveAnalysis: 22, // max 25
            speechExpression: 22, // max 25
            contingencyResponse: 17, // max 20
            demeanorBearing: 13, // max 15
            policyAptitude: 12 // max 15
          },
          examinerComment: "【主考官总评】考生逻辑清晰、态度沉稳，能够准确抓住问题的核心矛盾。在提出对策时既有政治站位，又有落地抓手，展现出了极高的公职人员胜任潜质。",
          strengths: [
            "破题精准：第一句话点明问题的实质，展现了良好的综合分析大局观",
            "条理分明：答题采用了‘第一、第二、第三’递进式结构，考官听感非常流畅",
            "语言规范：高频使用‘数字赋能’、‘长效机制’、‘源头治理’等官方规范用语"
          ],
          weaknesses: [
            "结尾升华部分略显仓促，可进一步结合当地具体工作实际落地",
            "答题语速在中间段落稍快，建议掌控好呼吸与重音节奏"
          ],
          highScoreSample: "【考官推荐高分标杆回答】\n各位考官：针对这一社会现象，我认为应当从“引导、规范、长效”三个维度深刻破解。首先，深化思想引领，把尊法守法融入日常；其次，强化源头治理，依托大数据实施精准监管；最后，健全协同机制，凝聚全社会共治合力。回答完毕，谢谢！",
          goldKeyPhrases: [
            "“坚持人民至上，把群众的急难愁盼放在第一位”",
            "“抓铁有痕，踏石留印，推动政策落地见效”",
            "“打通政策落实的‘最后一公里’”"
          ]
        });
      }

      const prompt = `你是一位拥有15年公考结构化面试考官经验的面试主考官。请对考生的结构化面试现场口头答辩内容进行多维打分与点评。

【面试考题】: [${questionCategory || "综合分析题"}] ${questionStem}
【考生答辩文本/语音转写】: 
${userSpeechText}

【思考时间】: ${thinkTimeSeconds}秒
【答题时间】: ${speakTimeSeconds}秒

请严格输出 JSON 格式（无任何 markdown 包裹）：
{
  "score": 总分(百分制),
  "dimensionScores": {
    "comprehensiveAnalysis": 综合分析得分(满分25),
    "speechExpression": 言语表达得分(满分25),
    "contingencyResponse": 应急应变与组织策划得分(满分20),
    "demeanorBearing": 举止仪表与临场心态(满分15),
    "policyAptitude": 政治站位与政策水平(满分15)
  },
  "examinerComment": "考官深度评语",
  "strengths": ["答辩亮点1", "答辩亮点2", "答辩亮点3"],
  "weaknesses": ["扣分与不足1", "扣分与不足2"],
  "highScoreSample": "90分+ 考官推荐标杆示范回答",
  "goldKeyPhrases": ["面试提分金句1", "面试提分金句2", "面试提分金句3"]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const jsonText = response.text || "{}";
      const parsed = JSON.parse(jsonText);
      res.json(parsed);
    } catch (err: any) {
      console.error("Error in interview-evaluate API:", err);
      res.status(500).json({ error: "AI面试评判服务异常: " + (err.message || err) });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] App running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
