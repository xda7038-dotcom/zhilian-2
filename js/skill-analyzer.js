// =============================================
// F2 技能提炼分析模块 SkillAnalyzer
// =============================================

const SkillAnalyzer = {
  skills: [],
  extractedSkills: null,
  isAnalyzing: false,

  // AI提取技能（Mock）
  async extractSkills() {
    this.isAnalyzing = true;
    App.refresh();

    // 模拟AI分析延迟
    await new Promise(r => setTimeout(r, 1500));

    this.extractedSkills = {
      skills: [
        { name: 'Python', level: '熟练', category: '后端开发', confidence: 0.95, evidence: '简历中多次提及Python项目经验' },
        { name: 'Java', level: '熟练', category: '后端开发', confidence: 0.90, evidence: 'Java Spring项目开发经历' },
        { name: 'MySQL', level: '熟练', category: '数据库', confidence: 0.92, evidence: '数据库系统课程成绩优异' },
        { name: '数据分析', level: '熟练', category: '数据科学', confidence: 0.88, evidence: '数据分析实习经历' },
        { name: '机器学习', level: '了解', category: 'AI/ML', confidence: 0.75, evidence: '机器学习课程项目' },
        { name: 'React', level: '了解', category: '前端开发', confidence: 0.78, evidence: 'Web开发课程项目' },
        { name: 'Git', level: '熟练', category: '工具', confidence: 0.85, evidence: '多个团队协作项目' },
        { name: 'Docker', level: '了解', category: '运维', confidence: 0.65, evidence: '项目部署经验' },
        { name: 'Linux', level: '熟练', category: '操作系统', confidence: 0.82, evidence: '操作系统课程+日常使用' },
        { name: 'Flask', level: '熟练', category: '后端开发', confidence: 0.87, evidence: '多个Web项目使用' },
      ],
      skillDistribution: {
        '后端开发': 3,
        '数据库': 1,
        '数据科学': 1,
        'AI/ML': 1,
        '前端开发': 1,
        '工具': 1,
        '运维': 1,
        '操作系统': 1,
      },
      topSkills: ['Python', 'Java', 'MySQL', '数据分析', 'Flask'],
      summary: '该生技能栈以后端开发为核心（Python/Java/Flask），具备数据库和数据分析能力，在前端和AI方向有一定基础，整体技能组合适合后端开发或数据分析方向。',
      extractedAt: new Date().toISOString(),
    };

    this.isAnalyzing = false;
    App.toast('技能提炼完成！共识别 10 项技能', 'success');
    App.refresh();
  },

  // 渲染技能提炼页面
  renderPage() {
    if (this.isAnalyzing) {
      return `
      <div class="card" style="text-align:center;padding:60px">
        <div style="font-size:36px;margin-bottom:16px">🤖</div>
        <div style="font-weight:600;font-size:16px;margin-bottom:8px">AI 正在分析你的技能...</div>
        <div style="color:var(--gray-400);font-size:13px;margin-bottom:20px">从简历和档案中自动提炼技能标签</div>
        <div class="progress-bar" style="width:300px;margin:0 auto;height:4px;border-radius:2px;background:var(--gray-100)">
          <div class="progress-fill" style="width:100%;animation:progress-anim 1.5s infinite"></div>
        </div>
      </div>`;
    }

    if (!this.extractedSkills) {
      return `
      <div class="card" style="text-align:center;padding:60px">
        <div style="font-size:48px;margin-bottom:16px">🏷️</div>
        <div style="font-weight:600;font-size:16px;margin-bottom:8px">AI 技能提炼</div>
        <div style="color:var(--gray-400);font-size:13px;margin-bottom:20px">从简历和课程记录中，AI自动识别并分级你的技能</div>
        <button class="btn btn-primary" onclick="SkillAnalyzer.extractSkills()">🤖 开始AI技能分析</button>
      </div>`;
    }

    const skills = this.extractedSkills.skills;
    const dist = this.extractedSkills.skillDistribution;
    const colorMap = { '精通': '#0DC963', '熟练': '#3370F4', '了解': '#FFAD0D' };

    return `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px">
      <!-- 技能雷达图区域 -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">📊 技能分布</div>
        </div>
        <div style="display:grid;gap:8px">
          ${Object.entries(dist).map(([cat, count]) => `
            <div style="display:flex;align-items:center;gap:8px">
              <span style="width:80px;font-size:12px;color:var(--gray-500)">${cat}</span>
              <div class="progress-bar" style="flex:1;height:8px">
                <div class="progress-fill" style="width:${(count / Math.max(...Object.values(dist)) * 100)}%;background:var(--pri-500)"></div>
              </div>
              <span style="font-size:12px;color:var(--gray-400);width:20px">${count}</span>
            </div>
          `).join('')}
        </div>
        <div style="margin-top:16px;font-size:12px;color:var(--gray-500);padding:12px;background:var(--gray-50);border-radius:8px">
          📝 ${this.extractedSkills.summary}
        </div>
      </div>

      <!-- 技能标签云 -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">🏷️ 技能标签云</div>
          <button class="btn btn-primary btn-sm" onclick="SkillAnalyzer.syncToModel()">📥 同步到基础模型</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;padding:8px 0">
          ${skills.map(s => `
            <span style="display:inline-flex;align-items:center;gap:4px;padding:6px 12px;border-radius:20px;
              background:${colorMap[s.level]}15;color:${colorMap[s.level]};font-size:13px;font-weight:500;
              border:1px solid ${colorMap[s.level]}30;cursor:pointer"
              title="${s.evidence} · 置信度${(s.confidence*100).toFixed(0)}%">
              ${s.name}
              <span style="font-size:10px;opacity:0.7">${s.level}</span>
            </span>
          `).join('')}
        </div>
      </div>
    </div>

    <!-- 技能分级列表 -->
    <div class="card" style="margin-top:16px">
      <div class="card-header"><div class="card-title">📋 技能分级详情</div></div>
      ${['精通', '熟练', '了解'].map(level => {
        const levelSkills = skills.filter(s => s.level === level);
        if (levelSkills.length === 0) return '';
        return `
        <div style="margin-bottom:12px">
          <div style="font-weight:600;font-size:13px;color:${colorMap[level]};margin-bottom:8px">
            ● ${level} (${levelSkills.length}项)
          </div>
          <div style="display:grid;gap:6px">
            ${levelSkills.map(s => `
              <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:var(--gray-50);border-radius:6px;font-size:13px">
                <div>
                  <strong>${s.name}</strong>
                  <span class="badge badge-gray" style="margin-left:8px;font-size:10px">${s.category}</span>
                </div>
                <div style="font-size:11px;color:var(--gray-400);max-width:300px;text-align:right">${s.evidence}</div>
              </div>
            `).join('')}
          </div>
        </div>`;
      }).join('')}
    </div>

    <div style="margin-top:16px;display:flex;gap:8px;justify-content:flex-end">
      <button class="btn btn-ghost" onclick="SkillAnalyzer.extractedSkills=null;App.refresh()">🔄 重新分析</button>
      <button class="btn btn-primary" onclick="SkillAnalyzer.syncToModel()">📥 同步到基础模型</button>
    </div>`;
  },

  // 同步技能到基础模型
  syncToModel() {
    if (!this.extractedSkills?.skills) return App.toast('请先完成AI技能分析', 'warning');
    const skills = this.extractedSkills.skills.map(s => ({
      name: s.name,
      level: s.level === '精通' ? 90 : s.level === '熟练' ? 75 : 55,
    }));
    DB.student.model.skills = skills;
    StudentPortal.saveToLocalStorage();
    App.toast(`已将 ${skills.length} 项技能同步到基础模型`, 'success');
  }
};
