// =============================================
// F10 AI模拟面试模块 MockInterview
// =============================================

const MockInterview = {
  session: null,
  currentQuestion: null,
  questions: [],
  answers: [],
  timerInterval: null,
  timeLeft: 0,
  isRecording: false,

  // 按岗位类型的题库
  questionBanks: {
    tech: [
      { id: 't1', type: 'technical', text: '请描述进程和线程的区别，以及在什么场景下使用多线程更合适？', difficulty: 'medium', referencePoints: ['资源占用', '通信方式', '切换开销', '适用场景'], expectedDuration: 120 },
      { id: 't2', type: 'technical', text: '解释一下什么是RESTful API？一个好的RESTful API设计应该遵循哪些原则？', difficulty: 'medium', referencePoints: ['无状态', '资源导向', 'HTTP方法', '状态码'], expectedDuration: 120 },
      { id: 't3', type: 'technical', text: 'MySQL中索引的工作原理是什么？什么时候索引会失效？', difficulty: 'medium', referencePoints: ['B+树', '最左前缀', '索引下推', '失效场景'], expectedDuration: 120 },
      { id: 't4', type: 'situational', text: '如果你的代码在生产环境出现了性能问题，系统响应变慢，你会如何排查和解决？', difficulty: 'medium', referencePoints: ['监控工具', '日志分析', '数据库优化', '缓存策略'], expectedDuration: 150 },
      { id: 't5', type: 'behavioral', text: '请描述一个你参与过的最具挑战性的项目，你在其中扮演什么角色？遇到的最大困难是什么？', difficulty: 'medium', referencePoints: ['项目背景', '个人角色', '技术方案', '解决过程'], expectedDuration: 180 },
    ],
    clerical: [
      { id: 'c1', type: 'situational', text: '上级同时交代了三项紧急任务，你如何安排优先级和处理顺序？', difficulty: 'medium', referencePoints: ['紧急重要矩阵', '沟通确认', '时间规划', '求助机制'], expectedDuration: 120 },
      { id: 'c2', type: 'behavioral', text: '请描述一次你成功协调多方资源完成复杂任务的经历。', difficulty: 'medium', referencePoints: ['背景', '协调对象', '方法', '成果'], expectedDuration: 150 },
    ],
    operations: [
      { id: 'o1', type: 'situational', text: '如果某项运营活动的数据指标没有达到预期，你会从哪些维度分析原因？', difficulty: 'medium', referencePoints: ['数据漏斗', '用户分层', '渠道分析', '竞品对比'], expectedDuration: 150 },
      { id: 'o2', type: 'technical', text: '你如何设计一个用户增长实验（A/B测试）来验证你的运营策略？', difficulty: 'medium', referencePoints: ['假设设定', '样本量', '指标定义', '显著性检验'], expectedDuration: 150 },
    ],
  },

  async startInterview(config) {
    const bank = this.questionBanks[config.jobType] || this.questionBanks['tech'];
    const filtered = bank.filter(q => !config.difficulty || q.difficulty === config.difficulty);
    // 随机选题
    const shuffled = [...filtered].sort(() => Math.random() - 0.5);
    const count = Math.min(config.questionCount || 5, shuffled.length);

    this.session = { id: Date.now(), jobType: config.jobType, difficulty: config.difficulty || 'medium', mode: config.mode || 'text', totalQuestions: count, answeredCount: 0, startTime: new Date().toISOString() };
    this.questions = shuffled.slice(0, count);
    this.answers = [];
    this.currentQuestion = this.questions[0];

    App.refresh();
  },

  submitAnswer(answerText) {
    if (!this.session) return;
    const q = this.currentQuestion;
    this.answers.push({ questionId: q.id, questionText: q.text, answerText, timestamp: new Date().toISOString() });
    this.session.answeredCount++;

    const nextIdx = this.session.answeredCount;
    if (nextIdx < this.questions.length) {
      this.currentQuestion = this.questions[nextIdx];
    } else {
      this.currentQuestion = null; // 面试结束
    }

    this.stopTimer();
    App.refresh();
  },

  skipQuestion() {
    if (!this.session) return;
    const q = this.currentQuestion;
    this.answers.push({ questionId: q.id, questionText: q.text, answerText: '(跳过)', skipped: true });
    this.session.answeredCount++;

    const nextIdx = this.session.answeredCount;
    if (nextIdx < this.questions.length) {
      this.currentQuestion = this.questions[nextIdx];
    } else {
      this.currentQuestion = null;
    }
    this.stopTimer();
    App.refresh();
  },

  startTimer(seconds) {
    this.stopTimer();
    this.timeLeft = seconds;
    this.timerInterval = setInterval(() => {
      this.timeLeft--;
      if (this.timeLeft <= 0) { this.stopTimer(); App.toast('时间到！请提交回答', 'warning'); }
      // 刷新计时器显示
      const el = document.getElementById('interviewTimer');
      if (el) {
        el.textContent = this._formatTime(this.timeLeft);
        if (this.timeLeft <= 30) el.style.color = '#E53E3E';
      }
    }, 1000);
  },

  stopTimer() {
    if (this.timerInterval) { clearInterval(this.timerInterval); this.timerInterval = null; }
  },

  _formatTime(s) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  },

  async endInterview() {
    this.stopTimer();
    this.session.status = 'completed';
    this.session.endTime = new Date().toISOString();
    // 模拟AI评分
    await new Promise(r => setTimeout(r, 1500));

    // 生成报告
    this.report = {
      sessionId: this.session.id,
      jobType: this.session.jobType,
      overallScore: 78,
      dimensionScores: { accuracy: 85, clarity: 80, logic: 75, depth: 70, examples: 65 },
      questionEvaluations: this.answers.map(a => ({
        ...a,
        score: Math.floor(65 + Math.random() * 30),
        strengths: ['回答思路清晰', '专业术语准确'],
        weaknesses: [{ point: '可补充更多量化案例', severity: '一般', suggestion: '引用实际项目中的具体数据' }],
        referenceAnswer: `参考答案：${a.questionText.substr(0, 30)}... 应涵盖技术原理、实践经验和优化思考。`,
      })),
      strengths: ['技术基础较为扎实', '基本概念表述清晰'],
      weaknesses: ['部分问题缺乏深度展开', '缺少实际案例支撑', '可以更结构化地组织答案'],
      improvementSuggestions: [
        { area: '答案深度', suggestion: '除了回答"是什么"，多展开"为什么"和"怎么做"' },
        { area: '案例支撑', suggestion: '每个技术问题都尝试结合自己的项目经验举例' },
        { area: '表达结构', suggestion: '使用"总-分-总"结构：先概述答案→展开细节→总结要点' },
      ],
    };

    App.toast('面试完成，报告已生成！', 'success');
    App.refresh();
  },

  renderPage() {
    // 面试结束 — 显示报告
    if (this.report) return this._renderReport();

    // 面试中
    if (this.session && this.currentQuestion) return this._renderRoom();

    // 配置页
    return this._renderConfig();
  },

  _renderConfig() {
    return `
    <div class="card" style="max-width:600px;margin:0 auto">
      <div style="font-size:24px;margin-bottom:4px">🎤 AI 模拟面试</div>
      <div style="font-size:13px;color:var(--gray-400);margin-bottom:24px">选择岗位类型和难度，AI将生成匹配的面试题</div>

      <div style="margin-bottom:20px">
        <div style="font-weight:600;margin-bottom:8px">岗位类型</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px" id="jobTypeSelect">
          ${[
            { value: 'tech', label: '💻 技术开发', desc: '算法/编程/系统设计' },
            { value: 'clerical', label: '📋 文职行政', desc: '协调/文书/行政管理' },
            { value: 'operations', label: '📊 运营/市场', desc: '数据/活动/增长' },
          ].map(t => `
            <div class="interview-type-card" style="padding:16px;border:2px solid var(--gray-200);border-radius:12px;cursor:pointer"
                 onclick="MockInterview._selectJobType('${t.value}', this)">
              <div style="font-weight:600;font-size:14px">${t.label}</div>
              <div style="font-size:11px;color:var(--gray-400)">${t.desc}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px">
        <div>
          <div style="font-weight:600;margin-bottom:8px">难度</div>
          <select class="form-select" id="difficultySelect">
            <option value="easy">🟢 简单</option>
            <option value="medium" selected>🟡 中等</option>
            <option value="hard">🔴 困难</option>
          </select>
        </div>
        <div>
          <div style="font-weight:600;margin-bottom:8px">题目数量</div>
          <select class="form-select" id="questionCountSelect">
            <option value="3">3 题</option>
            <option value="5" selected>5 题</option>
            <option value="10">10 题</option>
          </select>
        </div>
      </div>

      <button class="btn btn-primary" style="width:100%;padding:14px" onclick="MockInterview._startFromConfig()">
        🚀 开始面试
      </button>

      ${this.session && !this.currentQuestion && !this.report ? `
        <div style="margin-top:12px;text-align:center">
          <span style="color:var(--gray-400);font-size:13px">上次面试未完成</span>
        </div>` : ''}
    </div>`;
  },

  _selectJobType(type, el) {
    document.querySelectorAll('.interview-type-card').forEach(c => { c.style.borderColor = 'var(--gray-200)'; c.style.background = ''; });
    el.style.borderColor = 'var(--pri-500)';
    el.style.background = 'var(--pri-50)';
    this._selectedJobType = type;
  },

  _startFromConfig() {
    const jobType = this._selectedJobType || 'tech';
    const difficulty = document.getElementById('difficultySelect')?.value || 'medium';
    const questionCount = parseInt(document.getElementById('questionCountSelect')?.value || 5);
    this.startInterview({ jobType, difficulty, mode: 'text', questionCount });
  },

  _renderRoom() {
    const q = this.currentQuestion;
    const typeIcons = { technical: '💻', behavioral: '💬', situational: '🎯', knowledge: '📚' };

    return `
    <div style="max-width:700px;margin:0 auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <div>
          <span class="badge badge-blue">${this.session.jobType === 'tech' ? '技术开发' : this.session.jobType === 'clerical' ? '文职行政' : '运营/市场'}</span>
          <span class="badge badge-amber" style="margin-left:4px">${this.session.difficulty === 'easy' ? '简单' : this.session.difficulty === 'medium' ? '中等' : '困难'}</span>
        </div>
        <div style="font-size:13px;color:var(--gray-400)">
          第 ${this.session.answeredCount + 1}/${this.session.totalQuestions} 题
          <span id="interviewTimer" style="font-weight:700;margin-left:8px;color:var(--pri-500)">${this._formatTime(q.expectedDuration)}</span>
        </div>
      </div>

      <div style="height:4px;background:var(--gray-100);border-radius:2px;margin-bottom:20px">
        <div style="width:${(this.session.answeredCount + 1) / this.session.totalQuestions * 100}%;height:100%;background:var(--pri-500);border-radius:2px;transition:width .3s"></div>
      </div>

      <!-- AI 题目 -->
      <div class="card" style="margin-bottom:20px;border-left:4px solid var(--pri-500)">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
          <div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#3370F4,#9B59B6);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:14px">AI</div>
          <div>
            <div style="font-weight:600;font-size:14px">面试官</div>
            <div style="font-size:11px;color:var(--gray-400)">${typeIcons[q.type] || '💡'} ${q.type === 'technical' ? '技术问题' : q.type === 'behavioral' ? '行为问题' : q.type === 'situational' ? '情景题' : '知识题'}</div>
          </div>
        </div>
        <div style="font-size:15px;line-height:1.6;color:var(--gray-800)">${q.text}</div>
      </div>

      <!-- 回答区 -->
      <div class="card" style="margin-bottom:16px">
        <div style="font-weight:600;margin-bottom:12px">✍️ 你的回答</div>
        <textarea id="interviewAnswer" class="form-textarea" style="min-height:150px;width:100%"
                  placeholder="在此输入你的回答...&#10;&#10;建议采用"总-分-总"结构：&#10;1. 先给出结论&#10;2. 展开具体知识点&#10;3. 结合实践经验&#10;4. 总结要点"></textarea>
        <div style="display:flex;gap:8px;margin-top:12px">
          <button class="btn btn-primary" onclick="
            const text = document.getElementById('interviewAnswer')?.value?.trim();
            if (!text) { App.toast('请输入你的回答', 'warning'); return; }
            MockInterview.submitAnswer(text);
            setTimeout(() => { MockInterview.startTimer(MockInterview.currentQuestion?.expectedDuration || 120); }, 100);
          ">✅ 提交回答</button>
          <button class="btn btn-ghost" onclick="MockInterview.skipQuestion(); setTimeout(() => { MockInterview.startTimer(MockInterview.currentQuestion?.expectedDuration || 120); }, 100);">⏭ 跳过</button>
        </div>
      </div>

      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button class="btn btn-outline" style="color:var(--danger);border-color:var(--danger)" onclick="MockInterview.endInterview()">🏁 提前结束面试</button>
      </div>
    </div>
    <script>setTimeout(() => { MockInterview.startTimer(${q.expectedDuration}); }, 100);</script>`;
  },

  _renderReport() {
    const r = this.report;
    return `
    <div style="max-width:800px;margin:0 auto">
      <div class="page-header"><div class="page-title">📊 模拟面试报告</div><div class="page-subtitle">
        ${r.jobType === 'tech' ? '技术开发' : r.jobType === 'clerical' ? '文职行政' : '运营/市场'} · 共${r.questionEvaluations.length}题 · ${new Date().toISOString().slice(0,10)}</div></div>

      <!-- 总分 -->
      <div class="card" style="text-align:center;margin-bottom:20px">
        <div style="position:relative;width:120px;height:120px;margin:0 auto">
          <svg viewBox="0 0 120 120" style="transform:rotate(-90deg)">
            <circle cx="60" cy="60" r="54" fill="none" stroke="var(--gray-100)" stroke-width="8"/>
            <circle cx="60" cy="60" r="54" fill="none" stroke="${r.overallScore >= 80 ? '#0DC963' : '#3370F4'}" stroke-width="8"
              stroke-dasharray="${r.overallScore / 100 * 339.3} 339.3" stroke-linecap="round"/>
          </svg>
          <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:28px;font-weight:800;color:${r.overallScore >= 80 ? '#0DC963' : '#3370F4'}">${r.overallScore}</div>
        </div>
        <div style="font-size:14px;color:var(--gray-400);margin-top:8px">综合评分</div>
      </div>

      <!-- 维度得分 -->
      <div class="card" style="margin-bottom:20px"><div style="font-weight:600;margin-bottom:12px">📈 各维度得分</div>
        ${Object.entries(r.dimensionScores).map(([k, v]) => {
          const names = { accuracy: '技术准确性', clarity: '表达清晰度', logic: '逻辑严密性', depth: '深度与广度', examples: '实例支撑' };
          return `<div style="display:flex;align-items:center;gap:10px;padding:6px 0">
            <span style="width:100px;font-size:12px;color:var(--gray-500)">${names[k]}</span>
            <div class="progress-bar" style="flex:1;height:8px"><div class="progress-fill" style="width:${v}%;background:${v>=80?'#0DC963':v>=60?'#3370F4':'#FFAD0D'}"></div></div>
            <span style="font-weight:700;width:30px">${v}</span>
          </div>`;
        }).join('')}
      </div>

      <!-- 每题评估 -->
      <div class="card" style="margin-bottom:20px"><div style="font-weight:600;margin-bottom:12px">📋 逐题评估</div>
        ${r.questionEvaluations.map((qe, i) => `
          <div style="padding:12px;background:var(--gray-50);border-radius:8px;margin-bottom:8px">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px">
              <strong style="font-size:13px">Q${i+1}. ${qe.questionText.substr(0, 50)}...</strong>
              <span style="font-weight:700;color:${qe.score>=80?'#0DC963':'#3370F4'}">${qe.score}分</span>
            </div>
            <div style="font-size:12px;color:var(--gray-600)">${qe.strengths.map(s => '✅ '+s).join(' · ')}</div>
            ${qe.weaknesses.map(w => `
              <div style="font-size:12px;margin-top:4px;padding:6px 10px;background:#FFF5F5;border-radius:4px">
                ⚠️ ${w.point} — <span style="color:var(--pri-500)">${w.suggestion}</span>
              </div>
            `).join('')}
          </div>
        `).join('')}
      </div>

      <!-- 改进建议 -->
      <div class="card" style="margin-bottom:20px"><div style="font-weight:600;margin-bottom:12px">💡 改进建议</div>
        ${r.improvementSuggestions.map(s => `
          <div style="padding:8px 0;border-bottom:1px solid var(--gray-50);font-size:13px">
            <strong>${s.area}：</strong>${s.suggestion}
          </div>
        `).join('')}
      </div>

      <div style="display:flex;gap:8px;justify-content:flex-end;margin-bottom:40px">
        <button class="btn btn-outline" onclick="MockInterview.report=null;App.refresh()">🔄 重新面试</button>
        <button class="btn btn-primary" onclick="App.toast('报告已保存到本地','success')">📥 保存报告</button>
      </div>
    </div>`;
  }
};
