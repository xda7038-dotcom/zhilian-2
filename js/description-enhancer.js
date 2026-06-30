// =============================================
// F4 经历描述优化模块 DescriptionEnhancer
// =============================================

const DescriptionEnhancer = {
  experiences: [],
  enhancedResults: {},
  isEnhancing: false,
  selectedExp: null,

  // 加载可优化的经历
  loadExperiences() {
    const exps = [];
    // 从解析的简历数据获取（如果有）
    if (ResumeScanner.parsedData?.internships) {
      ResumeScanner.parsedData.internships.forEach((e, i) => {
        exps.push({ type: 'internship', id: `intern_${i}`, title: `${e.company} · ${e.position}`, original: e.description, date: `${e.startDate}-${e.endDate}` });
      });
    }
    if (ResumeScanner.parsedData?.projects) {
      ResumeScanner.parsedData.projects.forEach((p, i) => {
        exps.push({ type: 'project', id: `proj_${i}`, title: `${p.name} · ${p.role}`, original: p.description, date: `${p.startDate}-${p.endDate}`, techStack: p.techStack });
      });
    }
    // 也加载 Mock 数据
    if (exps.length === 0) {
      exps.push(
        { type: 'internship', id: 'intern_mock1', title: '某科技公司 · 后端开发实习生', date: '2025-07至2025-09', original: '参与公司核心系统的后端开发，使用Python Flask框架开发RESTful API接口，修复了12个系统缺陷。' },
        { type: 'project', id: 'proj_mock1', title: '校园二手交易平台 · 后端负责人', date: '2025-10至2025-12', original: '设计并实现了一个校园二手交易系统，支持用户认证、商品发布、搜索和交易功能。', techStack: ['Python', 'Flask', 'MySQL', 'Docker'] },
        { type: 'internship', id: 'intern_mock2', title: '某数据公司 · 数据分析实习生', date: '2025-03至2025-06', original: '负责日常数据报表的制作，使用Python进行数据清洗和分析工作。' },
      );
    }
    this.experiences = exps;
  },

  // AI增强单条经历
  async enhanceOne(expId, style = 'star') {
    const exp = this.experiences.find(e => e.id === expId);
    if (!exp) return;

    this.selectedExp = expId;
    this.isEnhancing = true;
    App.refresh();

    // 模拟AI优化（1秒）
    await new Promise(r => setTimeout(r, 1000));

    // 生成多个改写版本
    const improved = this._generateEnhancement(exp, style);
    this.enhancedResults[expId] = {
      versions: improved,
      selectedVersion: 0,
    };

    this.isEnhancing = false;
    App.refresh();
  },

  // 生成改进版本（Mock AI）
  _generateEnhancement(exp, style) {
    if (exp.type === 'internship') {
      return [
        {
          text: `在${exp.title.split('·')[0].trim()}担任${exp.title.split('·')[1]?.trim() || '实习生'}期间（${exp.date}），独立负责核心业务模块的后端开发，使用Python Flask框架设计并实现了3个RESTful API接口，日均处理请求量达10万+。通过优化SQL查询和引入Redis缓存，将接口响应时间从800ms降至200ms（提升75%）。主动发现并修复了12个系统缺陷，编写单元测试覆盖率达85%，保障了系统稳定性。`,
          starBreakdown: { situation: '公司核心系统需要高性能API支撑业务', task: '负责后端API开发和系统优化', action: '使用Flask开发API+Redis缓存+SQL优化', result: '响应时间提升75%，日处理10万+请求，修复12个缺陷' },
          improvements: ['补充了量化数据（日均10万+请求）', '采用STAR结构重构', '增加了具体技术方案（Redis缓存）', '明确了个人贡献和成果'],
        },
        {
          text: `${exp.date}期间，于${exp.title.split('·')[0].trim()}完成后端开发实习。主要成果：(1) 主导开发了3个核心RESTful API模块，支撑日均10万+次调用；(2) 通过数据库查询优化和缓存策略，系统响应速度提升75%；(3) 独立修复12个线上缺陷，建立单元测试体系。通过这段经历，深入掌握了Flask框架、API设计和性能优化。`,
          starBreakdown: { situation: '后端开发实习岗位', task: '参与系统开发和维护', action: '开发API模块+性能优化+修复缺陷+建立测试', result: '系统性能提升75%，建立测试体系' },
          improvements: ['采用分点式结构更清晰', '补充了学习收获', '强调独立主导的角色'],
        },
        {
          text: `在${exp.date}的实习中，作为后端开发实习生，我深度参与了公司核心系统的开发工作。技术栈为Python Flask + MySQL + Redis，独立承担了API模块的设计与实现。通过系统性的性能优化（包括慢查询优化、缓存策略调整），显著提升了接口响应速度。此外，我还主动承担了代码质量改进工作，修复遗留缺陷并建立自动化测试，获得了mentor的高度评价。`,
          starBreakdown: { situation: '核心系统开发', task: 'API开发+性能优化', action: '独立设计API+数据库优化+缓存调整+质量管理', result: '获得mentor高度评价，系统质量提升' },
          improvements: ['语言更加专业流畅', '增加了对技术栈的描述', '突出了主动性和质量意识'],
        },
      ];
    } else {
      return [
        {
          text: `作为${exp.title.split('·')[1]?.trim() || '项目负责人'}主导开发${exp.title.split('·')[0].trim()}。独立完成系统架构设计，采用Python Flask + MySQL技术栈，实现了完整的用户认证、商品发布、智能搜索和在线交易功能。项目上线后注册用户达500+，日均活跃交易20+笔。通过Docker容器化部署，实现了开发和生产环境的一致性。`,
          starBreakdown: { situation: '校园需要一个便捷的二手交易平台', task: '设计并实现完整的交易系统', action: '架构设计+全栈开发+Docker部署', result: '500+用户，日均20+交易' },
          improvements: ['补充了用户数据和活跃度指标', '增加了技术架构描述', '明确了个人角色和贡献'],
        },
        {
          text: `${exp.title.split('·')[0].trim()} — ${exp.date}。作为${exp.title.split('·')[1]?.trim() || '负责人'}，我设计并实现了一个功能完整的校园二手交易平台。技术方案：Python Flask后端 + MySQL数据库 + Docker部署。实现了用户认证（JWT）、商品CRUD、全文搜索、在线交易等核心功能。项目成果：服务500+活跃用户，系统稳定运行6个月无重大故障。`,
          starBreakdown: { situation: '校园二手交易需求', task: '全栈开发交易平台', action: '技术选型+前后端开发+部署', result: '500+用户，6个月稳定运行' },
          improvements: ['突出了技术方案完整性', '增加了稳定性指标', '使用了专业术语（JWT/CRUD）'],
        },
      ];
    }
  },

  // 批量优化所有经历
  async enhanceAll() {
    this.isEnhancing = true;
    App.refresh();
    for (const exp of this.experiences) {
      await this.enhanceOne(exp.id);
    }
    this.isEnhancing = false;
    App.toast('全部经历优化完成！', 'success');
    App.refresh();
  },

  // 选择版本
  selectVersion(expId, versionIdx) {
    if (this.enhancedResults[expId]) {
      this.enhancedResults[expId].selectedVersion = versionIdx;
    }
    App.refresh();
  },

  // 应用单条优化
  applyEnhancement(expId) {
    const result = this.enhancedResults[expId];
    if (!result) return;
    const version = result.versions[result.selectedVersion];
    const exp = this.experiences.find(e => e.id === expId);
    if (exp) { exp.original = version.text; exp.enhanced = true; }
    App.toast('已应用优化描述', 'success');
    App.refresh();
  },

  // 渲染页面
  renderPage() {
    this.loadExperiences();

    return `
    <div class="page-header">
      <div class="page-title">经历描述优化</div>
      <div class="page-subtitle">AI使用STAR法则优化你的实习和项目描述，提升简历专业度</div>
      <div class="page-actions">
        <button class="btn btn-outline btn-sm" onclick="DescriptionEnhancer.enhanceAll()" ${this.isEnhancing ? 'disabled' : ''}>
          ${this.isEnhancing ? '⏳ 优化中...' : '⚡ 一键优化全部'}
        </button>
      </div>
    </div>

    ${this.experiences.map(exp => {
      const result = this.enhancedResults[exp.id];
      const isSelected = this.selectedExp === exp.id && this.isEnhancing;

      return `
      <div class="card" style="margin-bottom:16px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
          <div>
            <span class="badge ${exp.type === 'internship' ? 'badge-blue' : 'badge-green'}" style="margin-right:8px">${exp.type === 'internship' ? '💼 实习' : '📁 项目'}</span>
            <strong>${exp.title}</strong>
            <span style="font-size:12px;color:var(--gray-400);margin-left:8px">${exp.date}</span>
            ${exp.enhanced ? '<span class="badge badge-green" style="margin-left:8px">✅ 已优化</span>' : ''}
          </div>
          ${!result ? `
            <button class="btn btn-primary btn-sm" onclick="DescriptionEnhancer.enhanceOne('${exp.id}')" ${this.isEnhancing ? 'disabled' : ''}>
              🤖 AI优化
            </button>
          ` : ''}
        </div>

        ${isSelected ? `
          <div style="text-align:center;padding:20px;color:var(--gray-400)">
            🤖 AI正在分析并优化描述...
          </div>
        ` : ''}

        ${result ? `
          <!-- 版本选择 + 对比视图 -->
          <div style="display:flex;gap:8px;margin-bottom:12px">
            <span style="font-size:12px;color:var(--gray-400)">选择版本：</span>
            ${result.versions.map((v, i) => `
              <button class="btn btn-${result.selectedVersion === i ? 'primary' : 'outline'} btn-sm"
                      onclick="DescriptionEnhancer.selectVersion('${exp.id}', ${i})">版本${i + 1}</button>
            `).join('')}
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
            <div style="padding:12px;background:#FFF5F5;border-radius:8px;border:1px solid #FED7D7">
              <div style="font-weight:600;font-size:12px;color:#C53030;margin-bottom:8px">📝 原始描述</div>
              <div style="font-size:13px;color:var(--gray-700);line-height:1.6">${exp.original}</div>
            </div>
            <div style="padding:12px;background:#F0FDF4;border-radius:8px;border:1px solid #C6F6D5">
              <div style="font-weight:600;font-size:12px;color:#2F855A;margin-bottom:8px">✨ AI优化（版本${result.selectedVersion + 1}）</div>
              <div style="font-size:13px;color:var(--gray-700);line-height:1.6">${result.versions[result.selectedVersion].text}</div>
            </div>
          </div>

          <!-- STAR标注 -->
          <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">
            ${Object.entries(result.versions[result.selectedVersion].starBreakdown).map(([key, val]) => `
              <span style="font-size:11px;padding:3px 8px;border-radius:4px;background:var(--pri-50);color:var(--pri-500)">
                <strong>${key === 'situation' ? '情境' : key === 'task' ? '任务' : key === 'action' ? '行动' : '结果'}:</strong> ${val}
              </span>
            `).join('')}
          </div>

          <!-- 改进点 -->
          <div style="margin-top:8px;font-size:11px;color:var(--gray-400)">
            📌 ${(result.versions[result.selectedVersion].improvements || []).join(' · ')}
          </div>

          <div style="margin-top:12px;display:flex;gap:8px">
            <button class="btn btn-primary btn-sm" onclick="DescriptionEnhancer.applyEnhancement('${exp.id}')">✅ 应用此版本</button>
            <button class="btn btn-ghost btn-sm" onclick="delete DescriptionEnhancer.enhancedResults['${exp.id}'];App.refresh()">🔄 重新优化</button>
          </div>
        ` : ''}
      </div>`;
    }).join('')}
    `;
  }
};
