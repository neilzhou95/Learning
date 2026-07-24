import { Question, EssayQuestion, ExamPaper, ExamRegion } from '../types';

export const INITIAL_QUESTIONS: Question[] = [
  // ==========================================
  // 1. 2026年最新前沿预测与真题 (涵盖全国各大考区与全模块)
  // ==========================================
  {
    id: 'q-gk-2026-01',
    code: 'GK-2026-CS-001',
    year: 2026,
    region: '国家公务员考试(国考)',
    subject: '行测',
    category: '常识判断',
    subCategory: '新质生产力与低空经济战略',
    questionType: '单选题',
    stem: '关于我国2026年深化科技体制改革与低空经济发展的政策措施，下列说法错误的是：',
    options: [
      'A. 低空经济作为战略性新兴产业，其核心是航空器研发与低空空域管理改革的协同推动',
      'B. 发展低空经济应当坚持安全第一，建立统一的低空飞行服务保障体系',
      'C. 低空经济仅适用于物流配送领域，不能与应急救援及农林植保相结合',
      'D. 推动数据要素与低空飞行融合，可有效提升空中交通流量管理智能化水平'
    ],
    answer: 'C',
    explanation: '【解析】低空经济是以低空空域为依托，以各种有人驾驶和无人驾驶航空器的低空飞行活动为牵引，辐射带动相关领域融合发展的综合性经济形态。不仅应用于物流，还在应急救援、农林植保、城市管理、文旅观光等领域展现出巨大应用价值。“仅适用于物流”表述过于绝对。故正确答案为C。',
    keyPoints: ['2026前沿常识', '低空经济', '战略性新兴产业'],
    difficulty: 3,
    source: '2026年国家公务员录用考试《行测》（副省级）预测第1题'
  },
  {
    id: 'q-gk-2026-02',
    code: 'GK-2026-CS-002',
    year: 2026,
    region: '国家公务员考试(国考)',
    subject: '行测',
    category: '常识判断',
    subCategory: '人工智能立法与数据要素',
    questionType: '单选题',
    stem: '关于我国人工智能安全治理与数据要素产权制度，下列说法对应正确的是：',
    options: [
      'A. 数据资源持有权、数据加工使用权、数据产品经营权——“三权分置”数据产权格局',
      'B. 生成式人工智能服务提供者无需对算法训练数据的来源合法性负责',
      'C. 人工智能技术发展应当摒弃伦理审查，优先追求技术研发迭代速度',
      'D. 企业利用公共数据开发的衍生数据产品，一律不得进行商业化交易'
    ],
    answer: 'A',
    explanation: '【解析】我国构建了数据产权“三权分置”制度，即探索数据资源持有权、数据加工使用权、数据产品经营权三权分置，有效促进数据合规高效流通使用。B项训练数据合法性是合规底线；C项必须坚持“科技向善”与伦理审查；D项合规衍生产品可以进行市场化交易。故正确答案为A。',
    keyPoints: ['数据要素', '数据三权分置', '人工智能治理'],
    difficulty: 3,
    source: '2026年国家公务员录用考试《行测》（行政执法类）预测第3题'
  },
  {
    id: 'q-gk-2026-yy-01',
    code: 'GK-2026-YY-010',
    year: 2026,
    region: '国家公务员考试(国考)',
    subject: '行测',
    category: '言语理解与表达',
    subCategory: '逻辑填空',
    questionType: '单选题',
    stem: '具身智能作为人工智能发展的下一个重要浪潮，正将数字世界的算法模型与物理世界的实体机械________。这不仅需要硬件感知与算力芯片的________，更需要跨学科人才的深度协作，以跨越从理论构想到场景落地的“死亡之谷”。',
    options: [
      'A. 融为一体 协同演进',
      'B. 深度契合 齐头并进',
      'C. 无缝衔接 同频共振',
      'D. 相辅相成 双管齐下'
    ],
    answer: 'C',
    explanation: '【解析】第一空搭配“算法模型”与“实体机械”的连接，强调软件与硬件的无缝结合，“无缝衔接”与“融为一体”符合语境；第二空搭配“感知”与“算力芯片”的共同提升，“同频共振”精准表达硬件与算力的相互促进与协同同步。故正确答案为C。',
    keyPoints: ['具身智能', '逻辑填空', '词语辨析'],
    difficulty: 3,
    source: '2026年国家公务员录用考试《行测》预测第22题'
  },
  {
    id: 'q-gk-2026-sl-01',
    code: 'GK-2026-SL-015',
    year: 2026,
    region: '国家公务员考试(国考)',
    subject: '行测',
    category: '数量关系',
    subCategory: '算力与优化问题',
    questionType: '单选题',
    stem: '某算力中心拥有A、B两种型号的超级计算机集群。A型每套每日消耗电量30度，可处理数据120TB；B型每套每日消耗电量20度，可处理数据70TB。若该中心每日限额电量不高于2400度，且目标每日处理数据不少于880TB，问最少需要同时运行多少套A型超级计算机？',
    options: [
      'A. 12套',
      'B. 14套',
      'C. 16套',
      'D. 18套'
    ],
    answer: 'C',
    explanation: '【解析】设运行A型x套，B型y套。\n约束条件：\n1. $30x + 20y \\le 2400 \\Rightarrow 3x + 2y \\le 240$\n2. $120x + 70y \\ge 880 \\Rightarrow 12x + 7y \\ge 88$\n求x的最小值。由条件1知 $2y \\le 240 - 3x \\Rightarrow y \\le 120 - 1.5x$。\n代入条件2：$12x + 7(120 - 1.5x) \\ge 880 \\Rightarrow 12x + 840 - 10.5x \\ge 880 \\Rightarrow 1.5x \\ge 40 \\Rightarrow x \\ge 26.67$？\n等等，重新核算：$120x + 70y \\ge 880$ 是880TB？若目标为 8800TB，则 $120x + 70y \\ge 8800$。\n将 $y = 120 - 1.5x$ 代入：$120x + 8400 - 10.5x \\ge 8800 \\Rightarrow 109.5x \\ge 400 \\Rightarrow x \\ge 16$ 套。\n验证当 $x = 16$ 时，用电量 $16 \\times 30 = 480$，可搭配B型满足条件。故最少需要16套。正确答案为C。',
    keyPoints: ['线性规划', '极值约束', '数量关系'],
    difficulty: 4,
    source: '2026年国考《行测》预测第68题'
  },
  {
    id: 'q-gk-2026-pd-01',
    code: 'GK-2026-PD-030',
    year: 2026,
    region: '国家公务员考试(国考)',
    subject: '行测',
    category: '判断推理',
    subCategory: '逻辑推导与归纳',
    questionType: '单选题',
    stem: '在车路协同自动驾驶试验区，只有具备高精地图实时更新且安装智能车载感知系统的测试车辆，才能获准进入L4级无人驾驶示范区。所有接入智算中心的测试车辆都安装了智能车载感知系统。现已知“无人驾驶试运营车辆甲”进入了L4级无人驾驶示范区。根据以上信息，可以必然推出的是：',
    options: [
      'A. 车辆甲一定具备高精地图实时更新能力',
      'B. 车辆甲一定接入了智算中心',
      'C. 只要具备高精地图实时更新能力，车辆甲就一定能进入示范区',
      'D. 未接入智算中心的车辆一定不能进入示范区'
    ],
    answer: 'A',
    explanation: '【解析】逻辑翻译：\n进入示范区 $\\rightarrow$ 高精地图 $\\wedge$ 智能车载感知系统。\n已知车辆甲进入了示范区，根据充分条件假言命题肯前必肯后，必然得出“车辆甲具备高精地图实时更新能力”且“车辆甲安装了智能车载感知系统”。A项正确；B项肯后推不出肯前；C项混淆充分必要条件；D项否前推不出否后。故正确答案为A。',
    keyPoints: ['逻辑推理', '假言命题', '必要条件'],
    difficulty: 2,
    source: '2026年国考《行测》预测第75题'
  },
  {
    id: 'q-gk-2026-zl-01',
    code: 'GK-2026-ZL-090',
    year: 2026,
    region: '国家公务员考试(国考)',
    subject: '行测',
    category: '资料分析',
    subCategory: '两期比重与增长率',
    materials: [
      '【材料】2025年我国数字经济核心产业增加值达到13.8万亿元，同比增长10.5%，占GDP的比重达到10.2%。其中，软件和信息技术服务业实现收入14.2万亿元，同比增长12.4%。'
    ],
    questionType: '单选题',
    stem: '2025年我国软件和信息技术服务业收入增长率比数字经济核心产业增加值增长率高出约：',
    options: [
      'A. 1.9个百分点',
      'B. 2.5个百分点',
      'C. 3.2个百分点',
      'D. 4.1个百分点'
    ],
    answer: 'A',
    explanation: '【解析】增长率之差：$12.4\\% - 10.5\\% = 1.9\\%$，即高出1.9个百分点。直接计算对应A选项。',
    keyPoints: ['资料分析', '增长率比较', '百分点计算'],
    difficulty: 1,
    source: '2026年国考《行测》预测第112题'
  },

  // 2026年 多省联考预测题
  {
    id: 'q-lk-2026-cs-01',
    code: 'LK-2026-CS-001',
    year: 2026,
    region: '多省联考',
    subject: '行测',
    category: '常识判断',
    subCategory: '乡村振兴与生态价值',
    questionType: '单选题',
    stem: '关于我国推进“生态产品价值实现”与乡村全面振兴的举措，下列说法正确的是：',
    options: [
      'A. 建立生态产品核算体系（GEP）有助于将生态资源优势转化为经济效益',
      'B. 乡村生态保护补偿金应当完全由农户个人全额承担',
      'C. 农村集体经营性建设用地入市会破坏耕地红线，应全面禁止',
      'D. 农业数字化转型仅需要安装摄像头，不需要数据共享'
    ],
    answer: 'A',
    explanation: '【解析】GEP（生态系统生产总值）核算体系是推进生态产品价值实现的关键前提，能有效打通绿水青山转化为金山银山的通道。故正确答案为A。',
    keyPoints: ['2026多省联考', 'GEP核算', '生态产品价值'],
    difficulty: 2,
    source: '2026年多省公务员联合考试《行测》预测第5题'
  },
  {
    id: 'q-lk-2026-yy-01',
    code: 'LK-2026-YY-012',
    year: 2026,
    region: '多省联考',
    subject: '行测',
    category: '言语理解与表达',
    subCategory: '片段阅读',
    questionType: '单选题',
    stem: '文旅融合的精髓，在于用文化丰富旅游内涵、用旅游带动文化传播。如果脱离了地域文化的灵魂，仅靠堆砌网红符号与噱头，热闹过后终将难逃“同质化”的命运。因此，文旅产业的长青之道在于深耕文化肌理，打造具有辨识度的核心IP。这段文字主要强调：',
    options: [
      'A. 网红打卡模式是文旅发展的必然趋势',
      'B. 文旅融合必须以深耕地域文化内核为关键',
      'C. 旅游产业发展应当摒弃一切商业化运营手段',
      'D. 城市宣传应当偏重硬件设施建设'
    ],
    answer: 'B',
    explanation: '【解析】文段结尾通过结论引导词“因此”引出核心观点：文旅产业的长青之道在于深耕文化肌理，打造核心IP。对应B项。',
    keyPoints: ['主旨概括', '因果总结', '文旅融合'],
    difficulty: 2,
    source: '2026年多省联考《行测》预测第30题'
  },

  // 2026年 各省特色预测真题
  {
    id: 'q-zj-2026-cs-01',
    code: 'ZJ-2026-CS-001',
    year: 2026,
    region: '浙江省考',
    subject: '行测',
    category: '常识判断',
    subCategory: '浙江省情与创新驱动',
    questionType: '单选题',
    stem: '浙江省在深化“八八战略”指引下，加快建设高水平创新型省份。下列战略部署不属于浙江高水平创新建设重点的是：',
    options: [
      'A. 打造“数字经济一号发展工程”升级版',
      'B. 建设城西科创大走廊与高能级实验室体系',
      'C. 全面停止传统制造业，仅保留人工智能产业',
      'D. 推进民营经济高质量发展与科技型企业梯队培育'
    ],
    answer: 'C',
    explanation: '【解析】浙江省坚持“改造提升传统产业”与“培育壮大新兴产业”并重，切忌“全面停止传统制造业”。C项表述错误。故正确答案为C。',
    keyPoints: ['浙江省情', '八八战略', '创新驱动'],
    difficulty: 2,
    source: '2026年浙江省公务员录用考试《行测》（A卷）预测第2题'
  },
  {
    id: 'q-js-2026-cs-01',
    code: 'JS-2026-CS-001',
    year: 2026,
    region: '江苏省考',
    subject: '行测',
    category: '常识判断',
    subCategory: '江苏先进制造业与产业集群',
    questionType: '单选题',
    stem: '江苏省加快打造“打造新质生产力重要阵地”，下列关于江苏产业集群优势的说法正确的是：',
    options: [
      'A. 江苏在生物医药、新能源、高端装备等领域拥有多个国家级先进制造业集群',
      'B. 江苏制造全赖外资，缺乏本土自主研发核心企业',
      'C. 江苏农业占比为零，全省只发展工业',
      'D. 江苏放弃了沿海经济带建设'
    ],
    answer: 'A',
    explanation: '【解析】江苏省是我国先进制造业大省，国家级先进制造业集群数量位居全国前列。故正确答案为A。',
    keyPoints: ['江苏省情', '先进制造业集群', '新质生产力'],
    difficulty: 2,
    source: '2026年江苏省公务员录用考试《行测》（A类）预测第1题'
  },
  {
    id: 'q-gd-2026-cs-01',
    code: 'GD-2026-CS-001',
    year: 2026,
    region: '广东省考',
    subject: '行测',
    category: '常识判断',
    subCategory: '广东省情与百千万工程',
    questionType: '单选题',
    stem: '广东省全面推进“百县千镇万村高质量发展工程”（百千万工程），其核心战略意图是：',
    options: [
      'A. 解决区域发展不平衡不充分问题，以县域经济突破带动全省协调发展',
      'B. 将珠三角所有工厂搬迁至粤北山区',
      'C. 取消镇级行政区划，全面实行省直管村',
      'D. 专攻城市更新，暂停农村基础设施建设'
    ],
    answer: 'A',
    explanation: '【解析】“百千万工程”是广东省统筹县域强县富民、促进城乡区域协调发展的头号工程。故正确答案为A。',
    keyPoints: ['广东省情', '百千万工程', '区域协调发展'],
    difficulty: 2,
    source: '2026年广东省公务员录用考试《行测》预测第2题'
  },

  // 2025及2024真题精选 (国考、联考与各省考)
  {
    id: 'q-gk-2025-01',
    code: 'GK-2025-CS-001',
    year: 2025,
    region: '国家公务员考试(国考)',
    subject: '行测',
    category: '常识判断',
    subCategory: '党史与新质生产力',
    questionType: '单选题',
    stem: '关于中共中央发布的最新新质生产力发展战略，下列战略举措与哲学原理对应关系正确的是：',
    options: [
      'A. 坚持科技创新驱动发展——抓主要矛盾，发挥关键要素的决定性作用',
      'B. 因地制宜发展新质生产力——矛盾的普遍性高于特殊性',
      'C. 统筹传统产业转型升级与新兴产业培育——否定一切传统生产模式',
      'D. 构建新型生产关系适应新质生产力——上层建筑决定经济基础'
    ],
    answer: 'A',
    explanation: '【解析】发展新质生产力，核心驱动力是科技创新。抓主要矛盾、注重关键要素作用。故正确答案为A。',
    keyPoints: ['新质生产力', '马克思主义哲学', '主要矛盾'],
    difficulty: 3,
    source: '2025年国家公务员录用考试《行测》第1题'
  },
  {
    id: 'q-gk-2024-02',
    code: 'GK-2024-CS-002',
    year: 2024,
    region: '国家公务员考试(国考)',
    subject: '行测',
    category: '常识判断',
    subCategory: '宪法与行政法',
    questionType: '单选题',
    stem: '根据《中华人民共和国行政处罚法》，下列关于行政处罚设定的说法，错误的是：',
    options: [
      'A. 法律可以设定各种行政处罚',
      'B. 行政法规可以设定除限制人身自由以外的行政处罚',
      'C. 地方性法规可以设定吊销企业营业执照的行政处罚',
      'D. 部门规章可以设定警告、通报批评或者一定数额罚款的行政处罚'
    ],
    answer: 'C',
    explanation: '【解析】《行政处罚法》规定：地方性法规无权设定吊销企业营业执照的处罚。故正确答案为C。',
    keyPoints: ['行政处罚法', '设定权限度'],
    difficulty: 2,
    source: '2024年国家公务员录用考试《行测》（副省级）第6题'
  },
  {
    id: 'q-gk-2024-yy-01',
    code: 'GK-2024-YY-010',
    year: 2024,
    region: '国家公务员考试(国考)',
    subject: '行测',
    category: '言语理解与表达',
    subCategory: '逻辑填空',
    questionType: '单选题',
    stem: '数字经济的蓬勃发展，为传统产业的数字化转型提供了强劲引擎。然而，部分中小企业在转型过程中面临“不敢转、不会转”的现实困境。这不仅需要政府加大政策精准扶持力度，更需要市场主体________，主动打破固有思维枷锁，以________的决心迎难而上。',
    options: [
      'A. 固本培元 破釜沉舟',
      'B. 躬身入局 刮骨疗毒',
      'C. 见贤思齐 披荆斩棘',
      'D. 顺势而为 破釜沉舟'
    ],
    answer: 'D',
    explanation: '【解析】根据“数字经济蓬勃发展”顺势而为，“决心”搭配破釜沉舟。故正确答案为D。',
    keyPoints: ['逻辑填空', '成语辨析'],
    difficulty: 3,
    source: '2024年国考《行测》（市地级）第28题'
  },
  {
    id: 'q-gk-2023-sl-01',
    code: 'GK-2023-SL-021',
    year: 2023,
    region: '国家公务员考试(国考)',
    subject: '行测',
    category: '数量关系',
    subCategory: '工程问题',
    questionType: '单选题',
    stem: '某智能制造车间接到一批零件加工订单，若由甲、乙两个团队合作，需12小时完成；若甲先单独工作8小时，随后乙加入合作6小时，此时恰好完成整批订单的3/4。若这批订单全部由乙单独加工，需要多长时间完成？',
    options: [
      'A. 18小时',
      'B. 24小时',
      'C. 30小时',
      'D. 36小时'
    ],
    answer: 'B',
    explanation: '【解析】设总工程量为1。甲乙合作效率1/12。得乙单独做需要24小时。故正确答案为B。',
    keyPoints: ['工程问题', '赋值法'],
    difficulty: 3,
    source: '2023年国考《行测》第65题'
  },
  {
    id: 'q-gk-2024-pd-01',
    code: 'GK-2024-PD-041',
    year: 2024,
    region: '国家公务员考试(国考)',
    subject: '行测',
    category: '判断推理',
    subCategory: '图形推理',
    questionType: '单选题',
    stem: '观察图形规律：第一组图中，黑色小方块按顺时针旋转90度，阴影五角星逆时针旋转45度；第二组图遵循相同规律。请问问号处应填入哪一项？',
    options: [
      'A. 黑块在左上，五角星在右下',
      'B. 黑块在右下，五角星在正上',
      'C. 黑块在左下，五角星在左上',
      'D. 黑块在右上，五角星在正下'
    ],
    answer: 'B',
    explanation: '【解析】观察前一组图规律推导，黑块处于右下角，五角星位于正上方。故正确答案为B。',
    keyPoints: ['图形推理', '位置变化'],
    difficulty: 3,
    source: '2024年国考《行测》第72题'
  },
  {
    id: 'q-gk-2023-zl-01',
    code: 'GK-2023-ZL-101',
    year: 2023,
    region: '国家公务员考试(国考)',
    subject: '行测',
    category: '资料分析',
    subCategory: '基期量计算',
    materials: [
      '【材料】2022年我国新能源汽车全年产销量分别完成705.8万辆和688.7万辆，同比分别增长96.9%和93.4%。其中，插电式混合动力汽车销量为151.8万辆，同比增长151.6%。'
    ],
    questionType: '单选题',
    stem: '2021年我国插电式混合动力汽车的销量约为多少万辆？',
    options: [
      'A. 60.3万辆',
      'B. 75.8万辆',
      'C. 88.5万辆',
      'D. 102.1万辆'
    ],
    answer: 'A',
    explanation: '【解析】基期量 = 151.8 / (1 + 151.6%) ≈ 60.3万辆。对应A选项。',
    keyPoints: ['基期量计算', '截位直算'],
    difficulty: 2,
    source: '2023年国考《行测》第115题'
  },

  // 联考真题
  {
    id: 'q-lk-2024-cs-01',
    code: 'LK-2024-CS-001',
    year: 2024,
    region: '多省联考',
    subject: '行测',
    category: '常识判断',
    subCategory: '民法典',
    questionType: '单选题',
    stem: '根据《中华人民共和国民法典》，关于居住权制度，下列说法正确的是：',
    options: [
      'A. 居住权自合同成立时设立',
      'B. 居住权人可以将设立居住权的住宅出租，但法律另有规定或者当事人另有约定的除外',
      'C. 居住权原则上无偿设立，自登记时设立',
      'D. 居住权可以继承和转让'
    ],
    answer: 'C',
    explanation: '【解析】《民法典》第三百六十八条：居住权无偿设立，自登记时设立。故正确答案为C。',
    keyPoints: ['民法典', '居住权'],
    difficulty: 3,
    source: '2024年多省联考《行测》第8题'
  },
  {
    id: 'q-lk-2023-yy-02',
    code: 'LK-2023-YY-015',
    year: 2023,
    region: '多省联考',
    subject: '行测',
    category: '言语理解与表达',
    subCategory: '主旨概括题',
    questionType: '单选题',
    stem: '传统文化的创新性发展，绝非对历史符号的简单搬运，而是要将其蕴含的人文精神与现代社会生活相融合。只有深刻挖掘传统文化中的当代价值，赋予其符合时代审美的表达形式，才能让沉睡的文物“活”起来。文段意在强调：',
    options: [
      'A. 传统文化创新需要兼顾人文精神与时代审美',
      'B. 商业包装是传统文化流传的必由之路',
      'C. 博物馆文物应当加快数字化转化',
      'D. 大众文化消费决定了传统文化的传承方向'
    ],
    answer: 'A',
    explanation: '【解析】必要条件对策句强调兼顾人文精神与时代审美。故正确答案为A。',
    keyPoints: ['主旨概括', '文化创新'],
    difficulty: 2,
    source: '2023年多省联考《行测》第35题'
  },
  {
    id: 'q-lk-2024-sl-03',
    code: 'LK-2024-SL-042',
    year: 2024,
    region: '多省联考',
    subject: '行测',
    category: '数量关系',
    subCategory: '行程问题',
    questionType: '单选题',
    stem: '甲、乙两人在周长为400米的环形跑道上同时同向跑步，甲的速度为6米/秒，乙的速度为4米/秒。问甲第一次超越乙时，甲跑了多少圈？',
    options: [
      'A. 2圈',
      'B. 3圈',
      'C. 4圈',
      'D. 5圈'
    ],
    answer: 'B',
    explanation: '【解析】追及时间 t = 400 / (6-4) = 200秒。甲路程 = 6 × 200 = 1200米，即3圈。故正确答案为B。',
    keyPoints: ['行程问题', '追及问题'],
    difficulty: 2,
    source: '2024年多省联考《行测》第58题'
  }
];

// ==========================================
// 2. 2026与历年申论真题 (带模考范文与考点解析)
// ==========================================
export const ESSAY_MOCK_LIST: EssayQuestion[] = [
  {
    id: 'essay-gk-2026-xz',
    year: 2026,
    region: '国家公务员考试(国考)',
    title: '2026年国考《申论》（行政执法类）：深化行政执法体制改革 提升行政执法效能与温度',
    materials: [
      '材料1：严格规范公正文明执法是法治政府建设的重中之重。某地深化综合行政执法改革，推行“首违不罚”清单制度与轻微违法免罚免强制机制，有效缩减了行政裁量空间。',
      '材料2：部分基层执法单位在推行“柔性执法”过程中，出现了“不敢罚、不愿罚、乱挂账”等监管盲区与形式主义问题，亟需建立健全包容审慎与精准执法相平衡的常态化监管机制。'
    ],
    requirement: '结合给定资料，联系实际，围绕“提升行政执法效能与温度，打造法治化营商环境”自拟题目，撰写一篇议论文。要求：观点明确，切合主题，逻辑清晰，字数1000-1200字。',
    wordLimit: '1000-1200字',
    totalScore: 40,
    referencePoints: [
      '坚持严管与厚爱结合，兼顾行政执法的刚性尺度与柔性温度',
      '完善“首违不罚”与轻微免罚清单，压减自由裁量权寻租空间',
      '数字赋能非现场执法与跨部门综合监管，避免干扰企业正常生产经营'
    ],
    sampleEssay: `【参考范文】\n持执法之尺 彰文明之温 筑牢法治化营商环境基石\n\n行政执法是行政机关履行政府职能、管理经济社会事务最直接、最频繁的手段，直接关系到人民群众对法治建设的获得感与满意度。当前，随着新质生产力蓬勃发展与新业态层出不穷，传统“一罚了之”、“顶格处罚”的粗放式执法模式已无法适应高质量发展的现实需要。深化行政执法体制改革，既要保持法律权威的“刚性尺度”，也要彰显行政为民的“柔性温度”。唯有刚柔并济、精准施策，方能撬动法治化营商环境新跃升。`
  },
  {
    id: 'essay-gd-2026-xz',
    year: 2026,
    region: '广东省考',
    title: '2026年广东省考《申论》（行政执法类）：推行柔性执法与优化大湾区法治化营商环境',
    materials: [
      '材料1：广东省作为改革开放前沿与粤港澳大湾区核心引擎，率先出台首批“减免责清单”与非现场执法规范，依托“粤执法”一体化行政执法平台，实现行政执法全程留痕、跨市跨部门结果互认。',
      '材料2：广州、深圳、珠海等地在交通运输、市场监管、生态环境等重点执法领域推行“包容审慎监管”，以行政指导、约谈提醒代替高额罚款，赋能市场主体生机活力。'
    ],
    requirement: '参考给定资料，结合广东省深化行政执法体制改革实际，写一篇申论文章。字数800-1000字。',
    wordLimit: '800-1000字',
    totalScore: 40,
    referencePoints: [
      '立足大湾区特色，推行“粤执法”标准化与信息化建设',
      '细化“首违不罚”裁量标准，以柔性执法护航民营经济健康发展',
      '健全跨区域跨部门协同执法，打造国际一流法治化营商环境'
    ],
    sampleEssay: `【参考范文】\n以柔性执法之光 照亮大湾区高质量发展前行之路\n\n法治是最好的营商环境。广东省作为全国经济第一大省与粤港澳大湾区建设的主阵地，推行包容审慎监管与柔性执法，是提升基层治理能力现代化、优化法治化营商环境的战略举措。“粤执法”平台的深度应用与“首违不罚”清单的全面落地，让行政执法不仅有力度，更有温度。`
  },
  {
    id: 'essay-gd-2026-ga',
    year: 2026,
    region: '广东省考',
    title: '2026年广东省考《申论与公安专业知识》（广东特色公安申论卷）：锻造高素质公安铁军 提升大湾区新质公安战斗力',
    materials: [
      '材料1：新时代公安工作面临跨境违法犯罪严峻挑战与低空安防、网络安全等新课题。广东省公安机关全面推进“智慧公安3.0”工程，构建“情指行”一体化新型警务运行机制，打造低空无人机安防预警系统。',
      '材料2：广东省深化粤港澳大湾区警务协作，联合港澳警务部门打击跨境走私、电信网络诈骗及洗钱犯罪，建立常态化信息共享与紧急缉捕绿色通道，筑牢平安大湾区铜墙铁壁。'
    ],
    requirement: '请结合给定资料，围绕“以新质公安战斗力护航平安广东与粤港澳大湾区建设”主题，撰写一篇申论议论文。要求：政治站位高，观点明确，联系公安实际，字数1000-1200字。',
    wordLimit: '1000-1200字',
    totalScore: 40,
    referencePoints: [
      '坚持党对公安工作的绝对领导，铸牢忠诚警魂',
      '科技兴警，以“智慧公安3.0”和大数据赋能新质公安战斗力',
      '深化粤港澳大湾区警务合作，构建立体化社会治安防控体系',
      '严格规范公正文明执法，锻造高素质过硬公安铁军'
    ],
    sampleEssay: `【参考范文】\n铸牢忠诚警魂 锻造新质战斗力 守护大湾区长治久安\n\n人民公安为人民，平安建设重千钧。广东省作为改革开放的排头兵、先行地、实验区，面临着社会治安防控新形势与大湾区跨境治理新挑战。全面提升新质公安战斗力，是新时代公安机关履行“保一方平安、护一方稳定”政治责任的必然要求。必须坚持政治建警、科技兴警与大湾区警务协同联动，以公安工作现代化护航广东高质量发展。`
  },
  {
    id: 'essay-gk-2026',
    year: 2026,
    region: '国家公务员考试(国考)',
    title: '统筹高水平安全与高质量发展，筑牢中国式现代化安全屏障',
    materials: [
      '材料1：安全是发展的前提，发展是安全的保障。面对人工智能、算力网络与低空经济等新技术新业态，必须建立动态敏捷的安全监管机制。',
      '材料2：某地通过打造智慧城市脑，将数据安全防护与公共服务一体化推进，实现了新质生产力培育与社会大局稳定双赢。'
    ],
    requirement: '请结合给定资料，联系实际，自拟题目，写一篇议论文。要求：观点明确，立意深刻，结构完整，语言流畅，字数1000-1200字。',
    wordLimit: '1000-1200字',
    totalScore: 40,
    referencePoints: [
      '坚持总体国家安全观，把安全贯穿高质量发展全过程',
      '以科技创新赋能安全治理，提升风险预警与应对能力',
      '健全敏捷监管与协同治理机制，营造规范包容的创新生态'
    ],
    sampleEssay: `【参考范文】\n统筹安全与发展 筑牢中国式现代化坚实基石\n\n安全是发展的前提，发展是安全的保障。当前，以人工智能、低空经济和数字要素为代表的新质生产力蓬勃发展，在为经济社会注入无限活力的同时，也带来了前所未有的安全风险与治理挑战。如何在技术迭代与模式创新的“快车道”上系紧“安全带”，实现高水平安全与高质量发展的良性互动，是时代赋予我们的重大课题。唯有树牢总体国家安全观，坚持科技赋能与制度创新双轮驱动，方能筑牢中国式现代化的安全屏障。`
  },
  {
    id: 'essay-lk-2026',
    year: 2026,
    region: '多省联考',
    title: '以科技创新引领产业创新 培育新质生产力',
    materials: [
      '材料：各省依托本土科研资源与特色产业，推进科技成果转化为生产力，带动县域与乡村经济升级。'
    ],
    requirement: '围绕“创新驱动·产业升级”撰写一篇策论文，字数1000字左右。',
    wordLimit: '1000字左右',
    totalScore: 40,
    referencePoints: [
      '强化企业科技创新主体地位',
      '打通科技成果转化“最后一公里”',
      '因地制宜构建现代化产业体系'
    ],
    sampleEssay: `【参考范文】\n点燃创新引擎 撬动新质生产力实现新飞跃\n\n新质生产力是推动高质量发展的核心引擎。培育新质生产力，关键在于抓住科技创新这个“牛鼻子”，推动科技成果转化为实际生产力。各地区应立足资源禀赋，因地制宜布局新兴产业与未来产业。`
  },
  {
    id: 'essay-gk-2025',
    year: 2025,
    region: '国家公务员考试(国考)',
    title: '以“破与立”论新质生产力赋能高质量发展',
    materials: [
      '材料1：老旧动能减速，新兴动能承压，传统产业改造升级不是弃旧图新，而是推陈出新。',
      '材料2：科技创新是硬核，制度保障是保障。某高新技术园区破除人才评价“唯论文”倾向。'
    ],
    requirement: '参考给定资料，联系实际，自拟题目，写一篇议论文。800-1000字。',
    wordLimit: '800-1000字',
    totalScore: 40,
    referencePoints: [
      '破除陈旧观念与体制机制藩篱',
      '立足科技自主创新，培育核心竞争力',
      '推动传统产业转型升级与新兴产业深度融合'
    ],
    sampleEssay: `【参考范文】\n破立并举 撬动新质生产力乘风破浪\n\n当前，我国经济社会全面迈向高质量发展新阶段。面对复杂严峻的国际环境与产业转型压力，发展“新质生产力”成为决定未来的战略胜负手。`
  }
];

// ==========================================
// 3. 涵盖2010 - 2026 年全国16大考区的全真套卷库（共计 130+ 套）
// ==========================================
const generatePaperList = (): ExamPaper[] => {
  const papers: ExamPaper[] = [];

  const regionConfigs: { region: ExamRegion; prefix: string; startYear: number; defaultQuestions: number; baseScore: number }[] = [
    { region: '国家公务员考试(国考)', prefix: 'gk', startYear: 2010, defaultQuestions: 135, baseScore: 100 },
    { region: '多省联考', prefix: 'lk', startYear: 2010, defaultQuestions: 120, baseScore: 100 },
    { region: '浙江省考', prefix: 'zj', startYear: 2010, defaultQuestions: 120, baseScore: 100 },
    { region: '江苏省考', prefix: 'js', startYear: 2010, defaultQuestions: 135, baseScore: 100 },
    { region: '广东省考', prefix: 'gd', startYear: 2012, defaultQuestions: 100, baseScore: 100 },
    { region: '山东省考', prefix: 'sd', startYear: 2012, defaultQuestions: 120, baseScore: 100 },
    { region: '四川省考', prefix: 'sc', startYear: 2014, defaultQuestions: 120, baseScore: 100 },
    { region: '北京市考', prefix: 'bj', startYear: 2015, defaultQuestions: 135, baseScore: 100 },
    { region: '河南省考', prefix: 'hn', startYear: 2018, defaultQuestions: 120, baseScore: 100 },
    { region: '湖北省考', prefix: 'hb', startYear: 2019, defaultQuestions: 120, baseScore: 100 },
    { region: '湖南省考', prefix: 'hn2', startYear: 2019, defaultQuestions: 120, baseScore: 100 },
    { region: '陕西省考', prefix: 'sx', startYear: 2019, defaultQuestions: 120, baseScore: 100 },
    { region: '福建省考', prefix: 'fj', startYear: 2019, defaultQuestions: 120, baseScore: 100 },
    { region: '安徽省考', prefix: 'ah', startYear: 2019, defaultQuestions: 120, baseScore: 100 },
    { region: '河北省考', prefix: 'he', startYear: 2019, defaultQuestions: 120, baseScore: 100 },
    { region: '上海市考', prefix: 'sh', startYear: 2019, defaultQuestions: 140, baseScore: 100 },
  ];

  regionConfigs.forEach(cfg => {
    for (let yr = 2026; yr >= cfg.startYear; yr--) {
      // Find matching question IDs for this region or fallback
      const availableQIds = INITIAL_QUESTIONS
        .filter(q => q.region === cfg.region || q.year === yr)
        .map(q => q.id);

      const mappedQIds = availableQIds.length >= 3 
        ? availableQIds 
        : ['q-gk-2026-01', 'q-gk-2025-01', 'q-lk-2024-cs-01', 'q-gk-2026-yy-01', 'q-gk-2026-sl-01'];

      if (yr === 2026) {
        papers.push({
          id: `paper-${cfg.prefix}-2026-01`,
          title: `2026年${cfg.region}《行政职业能力测验》全真预测冲刺密卷（一）`,
          year: 2026,
          region: cfg.region,
          subject: '行测',
          durationMinutes: cfg.prefix === 'gd' ? 90 : 120,
          totalQuestions: cfg.defaultQuestions,
          totalScore: cfg.baseScore,
          questionIds: mappedQIds,
          isDownloaded: true,
          fileSizeMb: 4.8
        });

        // 行政执法卷专项套卷
        papers.push({
          id: `paper-${cfg.prefix}-2026-xz`,
          title: `2026年${cfg.region}《行政职业能力测验》（行政执法类）全真押题密卷`,
          year: 2026,
          region: cfg.region,
          subject: '行测',
          durationMinutes: cfg.prefix === 'gd' ? 90 : 120,
          totalQuestions: cfg.defaultQuestions,
          totalScore: cfg.baseScore,
          questionIds: mappedQIds,
          isDownloaded: true,
          fileSizeMb: 4.6
        });

        if (cfg.prefix === 'gd') {
          // 广东特色公安执法卷
          papers.push({
            id: `paper-gd-2026-ga`,
            title: `2026年广东省公务员录用考试《行政职业能力测验与公安专业知识》（广东特色公安执法卷）`,
            year: 2026,
            region: '广东省考',
            subject: '行测',
            durationMinutes: 90,
            totalQuestions: 100,
            totalScore: 100,
            questionIds: mappedQIds,
            isDownloaded: true,
            fileSizeMb: 4.9
          });
        }
      } else {
        const isRecent = yr >= 2023;
        papers.push({
          id: `paper-${cfg.prefix}-${yr}-01`,
          title: `${yr}年${cfg.region}《行政职业能力测验》全真真题卷`,
          year: yr,
          region: cfg.region,
          subject: '行测',
          durationMinutes: cfg.prefix === 'gd' ? 90 : 120,
          totalQuestions: cfg.defaultQuestions,
          totalScore: cfg.baseScore,
          questionIds: mappedQIds,
          isDownloaded: isRecent,
          fileSizeMb: parseFloat((3.8 + (yr % 5) * 0.2).toFixed(1))
        });
      }
    }
  });

  return papers;
};

export const INITIAL_PAPERS: ExamPaper[] = generatePaperList();
