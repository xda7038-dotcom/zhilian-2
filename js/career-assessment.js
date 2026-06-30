// =============================================
// F8 就业测评AI模块 CareerAssessment
// =============================================

const CareerAssessment = {
  currentAssessment: null,
  isSubmitting: false,
  assessmentHistory: [],

  init() {
    const saved = localStorage.getItem('zhilian_assessment_history');
    if (saved) { try { this.assessmentHistory = JSON.parse(saved); } catch(e) {} }
  },
  saveHistory() { localStorage.setItem('zhilian_assessment_history', JSON.stringify(this.assessmentHistory)); },

  // 测评题库
  questionBank: {
    personality: [
      { id: 'p1', text: '面对复杂问题时，你更倾向于？', options: [{ label: 'A. 先分析全局再深入细节', value: 'A', score: { analyst: 85, executor: 50, creator: 70, coordinator: 65 } }, { label: 'B. 直接开始逐步解决', value: 'B', score: { analyst: 55, executor: 85, creator: 60, coordinator: 65 } }, { label: 'C. 与团队讨论寻求方案', value: 'C', score: { analyst: 60, executor: 60, creator: 75, coordinator: 85 } }, { label: 'D. 查阅资料寻找已有方法', value: 'D', score: { analyst: 80, executor: 60, creator: 55, coordinator: 65 } }] },
      { id: 'p2', text: '在团队项目中，你通常扮演的角色是？', options: [{ label: 'A. 规划和组织者', value: 'A', score: { analyst: 70, executor: 65, creator: 60, coordinator: 90 } }, { label: 'B. 具体执行者', value: 'B', score: { analyst: 50, executor: 90, creator: 55, coordinator: 60 } }, { label: 'C. 创新点子提供者', value: 'C', score: { analyst: 60, executor: 50, creator: 95, coordinator: 65 } }, { label: 'D. 问题分析和解决者', value: 'D', score: { analyst: 90, executor: 55, creator: 60, coordinator: 60 } }] },
    ],
    interest: [
      { id: 'i1', text: '你对以下哪种工作内容最感兴趣？', options: [{ label: 'A. 编写代码构建系统', value: 'A', type: 'tech' }, { label: 'B. 分析数据发现规律', value: 'B', type: 'data' }, { label: 'C. 设计产品体验', value: 'C', type: 'product' }, { label: 'D. 协调资源推进项目', value: 'D', type: 'management' }] },
      { id: 'i2', text: '你更享受哪种工作方式？', options: [{ label: 'A. 独立深入钻研技术问题', value: 'A', type: 'tech' }, { label: 'B. 与客户/用户沟通交流', value: 'B', type: 'business' }, { label: 'C. 策划和统筹项目', value: 'C', type: 'management' }, { label: 'D. 创意设计和内容创作', value: 'D', type: 'creative' }] },
    ],
    ability: [
      { id: 'a1', text: '你的编程能力自评？', options: [{ label: 'A. 精通多门语言', value: 'A', score: 90 }, { label: 'B. 熟练掌握1-2门', value: 'B', score: 75 }, { label: 'C. 基础水平', value: 'C', score: 50 }, { label: 'D. 初学者', value: 'D', score: 25 }] },
      { id: 'a2', text: '你在数据分析方面的能力？', options: [{ label: 'A. 能独立完成复杂分析', value: 'A', score: 90 }, { label: 'B. 能完成常规分析任务', value: 'B', score: 70 }, { label: 'C. 需要指导', value: 'C', score: 45 }, { label: 'D. 尚未接触', value: 'D', score: 20 }] },
    ],
    value: [
      { id: 'v1', text: '选择工作时你最看重？', options: [{ label: 'A. 薪资待遇', value: 'A' }, { label: 'B. 技术成长空间', value: 'B' }, { label: 'C. 工作生活平衡', value: 'C' }, { label: 'D. 公司文化氛围', value: 'D' }] },
      { id: 'v2', text: '你希望的职业发展路径？', options: [{ label: 'A. 技术专家路线', value: 'A', path: 'tech_expert' }, { label: 'B. 管理路线', value: 'B', path: 'management' }, { label: 'C. 创业路线', value: 'C', path: 'entrepreneur' }, { label: 'D. 自由职业', value: 'D', path: 'freelance' }] },
    ],
  },

  async startAssessment() {
    this.currentAssessment = { id: Date.now(), currentStep: 1, totalSteps: 4, answers: {}, startedAt: new Date().toISOString() };
    App.refresh();
  },

  submitAnswer(step, answers) {
    if (!this.currentAssessment) return;
    this.currentAssessment.answers[step] = answers;
  },

  nextStep() {
    if (!this.currentAssessment) return;
    const step = this.currentAssessment.currentStep;
    if (!this.currentAssessment.answers[step]) { App.toast('请先完成当前步骤的问题', 'warning'); return; }
    if (step < 4) { this.currentAssessment.currentStep++; App.refresh(); }
  },

  prevStep() {
    if (!this.currentAssessment || this.currentAssessment.currentStep <= 1) return;
    this.currentAssessment.currentStep--;
    App.refresh();
  },

  async submitAssessment() {
    this.isSubmitting = true;
    App.refresh();

    // 模拟AI分析（2秒）
    await new Promise(r => setTimeout(r, 2000));

    // 生成报告
    const report = {
      id: Date.now(),
      date: new Date().toISOString().slice(0, 10),
      personalityType: 'INTP',
      personalityProfile: '你属于分析创新型人才，善于独立思考和解决复杂问题。在团队中偏好技术攻坚角色，对系统性思维和逻辑推理有天然优势。建议在技术深度方向持续深耕。',
      dimensionScores: { personality: 85, interest: 78, ability: 82, value: 80 },
      suitableIndustries: [
        { industry: '互联网/科技', matchScore: 92, reason: '你的技术能力和分析思维与互联网行业高度契合，有丰富的项目经验支撑' },
        { industry: '人工智能', matchScore: 88, reason: '数据处理和机器学习基础较好，AI行业对复合型人才需求大' },
        { industry: '金融科技', matchScore: 82, reason: '逻辑分析能力+技术背景适合金融科技的技术岗位' },
        { industry: '电商/物流', matchScore: 75, reason: '后端开发能力可应用于电商平台的技术架构' },
        { industry: '教育培训', matchScore: 68, reason: '可选择技术教育或教育科技方向' },
      ],
      suitablePositions: [
        { position: '后端开发工程师', matchScore: 93, reason: 'Python/Java能力突出，项目经验丰富' },
        { position: '数据分析师', matchScore: 86, reason: '数据分析能力强，Python生态熟练' },
        { position: '算法工程师', matchScore: 80, reason: '机器学习基础较好，数学功底扎实' },
        { position: 'DevOps/SRE工程师', matchScore: 75, reason: 'Linux/Docker基础+系统思维' },
        { position: '技术产品经理', matchScore: 70, reason: '技术背景+一定的团队协作能力' },
      ],
      developmentPath: [
        '阶段一（在校期）：夯实Python/Java基础，深入学习分布式系统设计，参与开源项目积累经验',
        '阶段二（实习期）：进入大型互联网公司后端团队，学习工程最佳实践和系统架构',
        '阶段三（毕业后1-3年）：成为独当一面的后端工程师，开始向技术专家或Tech Lead方向发展',
      ],
      strengthAnalysis: [
        { strength: '技术基础扎实', level: '突出', application: 'Python/Java双语言，数据库和算法基础好' },
        { strength: '逻辑分析能力', level: '突出', application: '善于问题分解和系统性思考' },
        { strength: '项目实践经验', level: '良好', application: '有后端开发和数据分析实际经验' },
      ],
      weaknessAnalysis: [
        { weakness: '前端技能较弱', improvement: '建议学习React/Vue，培养全栈意识' },
        { weakness: '沟通表达能力', improvement: '多参加团队项目和技术分享，提升表达' },
        { weakness: '行业视野', improvement: '关注技术博客和行业动态，拓宽知识面' },
      ],
      overallSummary: '综合评估显示你非常适合互联网/科技行业的后端开发和数据分析方向。你的技术基础和逻辑分析能力是核心竞争力，建议在保持技术深度的同时，适度拓展前端和软技能。预计在互联网后端开发岗位的匹配度最高（93%），行业前景广阔。',
    };

    this.currentAssessment = null;
    this.assessmentHistory.unshift(report);
    if (this.assessmentHistory.length > 10) this.assessmentHistory.pop();
    this.saveHistory();
    this.isSubmitting = false;
    App.toast('测评报告生成完成！', 'success');
    App.refresh();
  },

  renderPage() {
    this.init();

    // 测评中
    if (this.isSubmitting) {
      return `<div class="card" style="text-align:center;padding:60px">
        <div style="font-size:36px">🧭</div>
        <div style="font-weight:600;font-size:16px;margin:12px 0">AI 正在分析你的测评结果...</div>
        <div style="color:var(--gray-400);font-size:13px">综合性格、兴趣、能力、价值观多维度分析</div>
      </div>`;
    }

    if (this.currentAssessment) return this._renderQuiz();

    // 展示最近报告或入口
    const latest = this.assessmentHistory[0];
    if (latest) return this._renderReport(latest);

    return `<div class="card" style="text-align:center;padding:60px">
      <div style="font-size:48px;margin-bottom:16px">🧭</div>
      <div style="font-weight:600;font-size:16px;margin-bottom:8px">AI 就业测评</div>
      <div style="color:var(--gray-400);font-size:13px;margin-bottom:20px">通过4个维度（性格/兴趣/能力/价值观）40道题目<br>AI综合分析你的职业倾向，推荐适合的行业和岗位</div>
      <button class="btn btn-primary" onclick="CareerAssessment.startAssessment()">🚀 开始测评</button>
      <div style="margin-top:12px;font-size:12px;color:var(--gray-400)">预计用时 15-20 分钟</div>
    </div>`;
  },

  _renderQuiz() {
    const step = this.currentAssessment.currentStep;
    const stepNames = { 1: '🧠 性格特质', 2: '💡 职业兴趣', 3: '💪 能力倾向', 4: '🎯 价值观' };
    const stepKeys = { 1: 'personality', 2: 'interest', 3: 'ability', 4: 'value' };
    const questions = this.questionBank[stepKeys[step]] || [];

    return `
    <div class="card">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px">
        <div style="font-size:24px">${stepNames[step]}</div>
        <span style="font-size:12px;color:var(--gray-400)">步骤 ${step}/4</span>
        <div style="flex:1;height:4px;background:var(--gray-100);border-radius:2px">
          <div style="width:${step/4*100}%;height:100%;background:var(--pri-500);border-radius:2px;transition:width .3s"></div>
        </div>
      </div>
      ${questions.map((q, qi) => `
        <div style="margin-bottom:20px;padding:16px;background:${qi%2===0?'var(--gray-50)':'#fff'};border-radius:8px">
          <div style="font-weight:600;font-size:14px;margin-bottom:12px">${qi+1}. ${q.text}</div>
          <div style="display:flex;flex-direction:column;gap:8px">
            ${q.options.map(opt => `
              <label style="display:flex;align-items:center;gap:8px;padding:10px 12px;border:1px solid var(--gray-200);border-radius:8px;cursor:pointer;transition:all .15s"
                     onmouseenter="this.style.borderColor='var(--pri-500)';this.style.background='var(--pri-50)'"
                     onmouseleave="this.style.borderColor='var(--gray-200)';this.style.background='transparent'">
                <input type="radio" name="q_${q.id}" value="${opt.value}" style="accent-color:var(--pri-500)"
                       onchange="CareerAssessment.submitAnswer(${step}, {...CareerAssessment.currentAssessment.answers[${step}], '${q.id}': '${opt.value}'})">
                <span style="font-size:13px">${opt.label}</span>
              </label>
            `).join('')}
          </div>
        </div>
      `).join('')}
      <div style="display:flex;gap:12px;justify-content:flex-end;margin-top:20px">
        ${step > 1 ? `<button class="btn btn-outline" onclick="CareerAssessment.prevStep()">← 上一步</button>` : ''}
        ${step < 4
          ? `<button class="btn btn-primary" onclick="CareerAssessment.nextStep()">下一步 →</button>`
          : `<button class="btn btn-primary" onclick="CareerAssessment.submitAssessment()">🎯 提交并生成报告</button>`}
      </div>
    </div>`;
  },

  _renderReport(report) {
    const r = report;
    return `
    <div style="display:grid;gap:24px">
      <!-- 总览 -->
      <div style="display:grid;grid-template-columns:200px 1fr;gap:24px">
        <div class="card" style="text-align:center">
          <div style="font-size:48px;margin-bottom:8px">🧭</div>
          <div style="font-weight:800;font-size:24px;color:var(--pri-500)">${r.personalityType}</div>
          <div style="font-size:12px;color:var(--gray-400);margin-top:4px">性格类型</div>
          <div style="margin-top:12px;text-align:left;font-size:12px;color:var(--gray-600)">${r.personalityProfile.substr(0,80)}...</div>
        </div>
        <div class="card">
          <div style="font-weight:600;margin-bottom:12px">📊 各维度得分</div>
          ${Object.entries(r.dimensionScores).map(([k,v]) => {
            const names = { personality: '性格匹配', interest: '兴趣倾向', ability: '能力评估', value: '价值观' };
            return `<div style="display:flex;align-items:center;gap:10px;padding:8px 0">
              <span style="width:80px;font-size:12px;color:var(--gray-500)">${names[k]}</span>
              <div class="progress-bar" style="flex:1;height:8px"><div class="progress-fill" style="width:${v}%;background:${v>=80?'#0DC963':v>=60?'#3370F4':'#FFAD0D'}"></div></div>
              <span style="font-weight:700;font-size:14px;width:30px">${v}</span>
            </div>`;
          }).join('')}
        </div>
      </div>

      <!-- 推荐行业 -->
      <div class="card"><div style="font-weight:600;margin-bottom:12px">🏭 推荐行业 Top 5</div>
        ${r.suitableIndustries.map((ind, i) => `
          <div style="display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--gray-50)">
            <span style="font-size:18px">${['🥇','🥈','🥉','4️⃣','5️⃣'][i]}</span>
            <div style="flex:1"><strong>${ind.industry}</strong><div style="font-size:12px;color:var(--gray-400)">${ind.reason}</div></div>
            <span style="font-weight:700;color:${ind.matchScore>=80?'#0DC963':'#3370F4'}">${ind.matchScore}%</span>
          </div>
        `).join('')}
      </div>

      <!-- 推荐岗位 -->
      <div class="card"><div style="font-weight:600;margin-bottom:12px">💼 推荐岗位 Top 5</div>
        ${r.suitablePositions.map((p, i) => `
          <div style="display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--gray-50)">
            <span style="font-size:18px">${['🥇','🥈','🥉','4️⃣','5️⃣'][i]}</span>
            <div style="flex:1"><strong>${p.position}</strong><div style="font-size:12px;color:var(--gray-400)">${p.reason}</div></div>
            <span style="font-weight:700;color:${p.matchScore>=80?'#0DC963':'#3370F4'}">${p.matchScore}%</span>
          </div>
        `).join('')}
      </div>

      <!-- 发展路径与综合评价 -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px">
        <div class="card"><div style="font-weight:600;margin-bottom:8px">🚀 职业发展路径</div>
          ${r.developmentPath.map((p, i) => `<div style="font-size:13px;color:var(--gray-600);padding:6px 0">${i+1}. ${p}</div>`).join('')}
        </div>
        <div class="card"><div style="font-weight:600;margin-bottom:8px">📝 综合评价</div>
          <div style="font-size:13px;color:var(--gray-700);line-height:1.8">${r.overallSummary}</div>
        </div>
      </div>

      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button class="btn btn-outline" onclick="CareerAssessment.currentAssessment=null;CareerAssessment.startAssessment()">🔄 重新测评</button>
        <button class="btn btn-primary" onclick="this.closest('.page-content').querySelector('.page-title').scrollIntoView()">📥 导出报告</button>
      </div>
    </div>`;
  }
};
