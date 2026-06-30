// =============================================
// F3 简历优劣分析与建议模块 ResumeAnalyzer
// =============================================

const ResumeAnalyzer = {
  analysisResult: null,
  isAnalyzing: false,
  analysisHistory: [],

  init() {
    const saved = localStorage.getItem('zhilian_resume_analysis');
    if (saved) {
      try { this.analysisHistory = JSON.parse(saved); } catch(e) {}
    }
  },

  saveHistory() {
    localStorage.setItem('zhilian_resume_analysis', JSON.stringify(this.analysisHistory));
  },

  // AI分析简历
  async analyze() {
    this.isAnalyzing = true;
    App.refresh();

    // 模拟AI分析（2秒）
    await new Promise(r => setTimeout(r, 2000));

    this.analysisResult = {
      id: Date.now(),
      date: new Date().toISOString().slice(0, 10),
      overallScore: 78,
      dimensions: [
        { name: '内容完整性', score: 80, icon: '📋', comment: '基本信息完整，但缺少个人总结和求职意向陈述' },
        { name: '描述质量', score: 75, icon: '✍️', comment: '部分经历描述过于简单，缺乏STAR结构化和量化成果' },
        { name: '关键词优化', score: 85, icon: '🔑', comment: '技术关键词覆盖较好，Python/Java等核心技能突出' },
        { name: '结构与格式', score: 70, icon: '📐', comment: '整体结构清晰，但项目经历可以按技术栈重新组织' },
      ],
      issues: [
        { severity: '严重', dimension: '描述质量', title: '实习经历缺乏量化成果', description: '"参与公司核心系统的后端开发"过于笼统，面试官不知道你具体做了什么、产生了什么影响。', suggestion: '使用STAR法则重写，补充具体数据和成果。', example: '改写示例："独立开发了3个RESTful API模块，使数据查询效率提升40%，服务日均处理10万+请求。"' },
        { severity: '严重', dimension: '内容完整性', title: '缺少求职意向陈述', description: '简历开头缺少明确的求职目标和自我定位，HR无法快速了解你的求职方向。', suggestion: '在简历开头增加2-3句的求职意向和核心竞争力概述。', example: '"计算机科学大三学生，擅长Python/Java后端开发，有2段实习经历，寻求2026年暑期后端开发实习机会。"' },
        { severity: '一般', dimension: '结构与格式', title: '项目经历组织不够清晰', description: '项目经历与技术栈可以更好地组织呈现，建议按技术难度或影响力排序。', suggestion: '将最重要的项目放在前面，突出技术栈和你的贡献。', example: '按"项目名称 - 角色 - 技术栈 - 关键成果"的格式重新组织。' },
        { severity: '一般', dimension: '关键词优化', title: '缺少行业热词', description: '可以增加"微服务""云原生"等行业热门关键词提升ATS筛选通过率。', suggestion: '在技能列表中增加当前行业热门技术关键词（如实际掌握）。', example: '如果了解Docker/K8s/CI/CD等，请明确列出。' },
        { severity: '建议', dimension: '描述质量', title: '可以增加个人作品链接', description: '技术类岗位建议附上GitHub或个人技术博客链接。', suggestion: '在联系方式旁增加GitHub和博客链接。', example: 'GitHub: github.com/zhangxiaoyu · 博客: zhangxiaoyu.dev' },
      ],
      strengths: ['技术栈覆盖全面', 'Python/Java双语言能力强', '有实际项目经验', '数据分析能力突出'],
      summary: '你的简历整体质量良好（78分），最大的优势是技术栈覆盖全面。主要改进方向：1）使用STAR法则重写实习和项目经历，补充量化数据；2）增加求职意向陈述；3）优化项目经历的排版组织。预计改进后可达85分以上。',
    };

    this.analysisHistory.unshift(this.analysisResult);
    this.saveHistory();
    this.isAnalyzing = false;
    App.toast('简历诊断完成！', 'success');
    App.refresh();
  },

  // 渲染诊断页面
  renderPage() {
    if (this.isAnalyzing) {
      return `
      <div class="card" style="text-align:center;padding:60px">
        <div style="font-size:36px;margin-bottom:16px">🔍</div>
        <div style="font-weight:600;font-size:16px;margin-bottom:8px">AI 正在诊断你的简历...</div>
        <div style="color:var(--gray-400);font-size:13px;margin-bottom:20px">从完整性、描述质量、关键词、格式多维度分析</div>
        <div class="progress-bar" style="width:300px;margin:0 auto;height:4px;border-radius:2px;background:var(--gray-100)">
          <div class="progress-fill" style="width:100%;animation:progress-anim 1.5s infinite"></div>
        </div>
      </div>`;
    }

    if (!this.analysisResult) {
      return `
      <div class="card" style="text-align:center;padding:60px">
        <div style="font-size:48px;margin-bottom:16px">🔍</div>
        <div style="font-weight:600;font-size:16px;margin-bottom:8px">简历诊断与优化</div>
        <div style="color:var(--gray-400);font-size:13px;margin-bottom:20px">AI从多维度分析你的简历，发现优劣并给出改进建议</div>
        <button class="btn btn-primary" onclick="ResumeAnalyzer.analyze()">🤖 开始AI诊断</button>
        ${this.analysisHistory.length > 0 ? `
          <div style="margin-top:16px;font-size:12px;color:var(--gray-400)">或查看历史诊断记录 ↓</div>
        ` : ''}
      </div>`;
    }

    const r = this.analysisResult;
    const scoreColor = r.overallScore >= 80 ? '#0DC963' : r.overallScore >= 60 ? '#3370F4' : '#FFAD0D';
    const severityBadge = { '严重': 'badge-red', '一般': 'badge-amber', '建议': 'badge-blue' };

    return `
    <!-- 总评概览 -->
    <div style="display:grid;grid-template-columns:200px 1fr;gap:24px;margin-bottom:24px">
      <div class="card" style="text-align:center">
        <div style="position:relative;width:120px;height:120px;margin:0 auto">
          <svg viewBox="0 0 120 120" style="transform:rotate(-90deg)">
            <circle cx="60" cy="60" r="54" fill="none" stroke="var(--gray-100)" stroke-width="8"/>
            <circle cx="60" cy="60" r="54" fill="none" stroke="${scoreColor}" stroke-width="8"
              stroke-dasharray="${r.overallScore / 100 * 339.3} 339.3" stroke-linecap="round"/>
          </svg>
          <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:28px;font-weight:800;color:${scoreColor}">${r.overallScore}</div>
        </div>
        <div style="font-size:13px;color:var(--gray-400);margin-top:8px">综合评分</div>
      </div>

      <div class="card">
        <div class="card-header"><div class="card-title">📊 多维度分析</div></div>
        ${r.dimensions.map(d => `
          <div style="display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--gray-50)">
            <span style="font-size:20px">${d.icon}</span>
            <div style="flex:1">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                <div style="font-size:13px;font-weight:600">${d.name}</div>
                <div style="font-size:13px;font-weight:700;color:${d.score >= 80 ? '#0DC963' : d.score >= 60 ? '#3370F4' : '#FFAD0D'}">${d.score}分</div>
              </div>
              <div class="progress-bar" style="height:6px">
                <div class="progress-fill" style="width:${d.score}%;background:${d.score >= 80 ? '#0DC963' : d.score >= 60 ? '#3370F4' : '#FFAD0D'}"></div>
              </div>
              <div style="font-size:11px;color:var(--gray-400);margin-top:4px">${d.comment}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- 优势 -->
    <div class="card" style="margin-bottom:16px;background:linear-gradient(135deg, #F0FDF4, #fff)">
      <div style="font-weight:600;margin-bottom:8px">✅ 简历亮点</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        ${r.strengths.map(s => `<span class="badge badge-green" style="font-size:13px;padding:6px 12px">${s}</span>`).join('')}
      </div>
    </div>

    <!-- 问题列表 -->
    <div class="card" style="margin-bottom:16px">
      <div class="card-header">
        <div class="card-title">⚠️ 发现 ${r.issues.length} 个问题</div>
        <div class="card-subtitle">按严重程度排序，建议优先处理"严重"级别问题</div>
      </div>
      ${r.issues.map((issue, i) => `
        <div class="issue-card ${issue.severity === '严重' ? 'issue-severe' : issue.severity === '一般' ? 'issue-warning' : 'issue-suggestion'}"
             style="margin-bottom:16px;padding:16px;border-radius:8px;border-left:4px solid ${issue.severity === '严重' ? '#E53E3E' : issue.severity === '一般' ? '#FFAD0D' : '#3370F4'};background:var(--gray-50)">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
            <span class="badge ${severityBadge[issue.severity] || 'badge-gray'}">${issue.severity}</span>
            <span style="font-weight:600;font-size:14px">${issue.title}</span>
          </div>
          <div style="font-size:13px;color:var(--gray-600);margin-bottom:8px">${issue.description}</div>
          <div style="margin-top:8px;padding:8px 12px;background:#fff;border-radius:6px;font-size:12px">
            <div style="font-weight:600;color:var(--pri-500);margin-bottom:4px">💡 改进建议</div>
            <div>${issue.suggestion}</div>
            ${issue.example ? `<div style="margin-top:6px;color:var(--gray-500);font-style:italic">${issue.example}</div>` : ''}
          </div>
          ${issue.severity !== '建议' ? `
            <button class="btn btn-primary btn-sm" style="margin-top:8px"
                    onclick="ResumeAnalyzer.applyFix(${i})">✨ 自动应用改进</button>
          ` : ''}
        </div>
      `).join('')}
    </div>

    <!-- 综合评价 -->
    <div class="card">
      <div class="card-header"><div class="card-title">📝 综合评价</div></div>
      <div style="font-size:13px;color:var(--gray-700);line-height:1.8;padding:8px 0">${r.summary}</div>
    </div>

    <div style="margin-top:16px;display:flex;gap:8px;justify-content:flex-end">
      <button class="btn btn-ghost" onclick="ResumeAnalyzer.analysisResult=null;App.refresh()">🔄 重新诊断</button>
      <button class="btn btn-primary" onclick="StudentPortal.navigate('description-enhance')">去优化经历描述 →</button>
    </div>`;
  },

  // 应用修复建议
  applyFix(issueIndex) {
    const issue = this.analysisResult?.issues?.[issueIndex];
    if (!issue) return;
    App.toast(`正在应用改进: ${issue.title}`, 'info');
    // 联动跳转到经历优化页面(F4)
    if (issue.dimension === '描述质量') {
      StudentPortal.navigate('description-enhance');
    } else {
      App.toast('该改进建议需要手动调整，请参考建议内容修改', 'info');
    }
  },

  // 渲染历史列表
  renderHistory() {
    if (this.analysisHistory.length === 0) return '';
    return `
    <div class="card" style="margin-top:16px">
      <div class="card-header"><div class="card-title">📚 历史诊断记录</div></div>
      <table>
        <thead><tr><th>日期</th><th>综合评分</th><th>问题数</th><th>操作</th></tr></thead>
        <tbody>
          ${this.analysisHistory.map(h => `
            <tr>
              <td>${h.date}</td>
              <td><span style="font-weight:700;color:${h.overallScore >= 80 ? '#0DC963' : '#3370F4'}">${h.overallScore}分</span></td>
              <td>${h.issues.length}个</td>
              <td><button class="btn btn-ghost btn-sm" onclick="ResumeAnalyzer.analysisResult=${JSON.stringify(h).replace(/"/g,'&quot;')};ResumeAnalyzer.analysisResult=ResumeAnalyzer.analysisHistory.find(h=>h.id===${h.id});App.refresh()">查看</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>`;
  }
};
