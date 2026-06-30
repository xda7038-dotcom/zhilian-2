// =============================================
// 学生工作台 Portal
// =============================================

const StudentPortal = {
  currentPage: 'recommend',
  wizardStep: 0,
  currentSort: 'match', // 当前排序方式: match/salary/date
  filterOpen: false,    // 筛选面板是否展开
  filterState: {        // 当前筛选条件
    city: '',
    industry: '',
    minSalary: 0,
    minMatch: 0,
  },

  sidebarHTML() {
    const pages = [
      { id: 'recommend', icon: '⚡', label: '推荐岗位' },
      { id: 'resume-scan', icon: '📄', label: '简历上传解析' },
      { id: 'skill-extract', icon: '🏷️', label: '技能优势提炼' },
      { id: 'resume-analysis', icon: '🔍', label: '简历诊断优化' },
      { id: 'description-enhance', icon: '✨', label: '经历描述优化' },
      { id: 'applications', icon: '📋', label: '投递记录' },
      { id: 'offer-management', icon: '🎉', label: 'Offer管理' },
      { id: 'agreement-sign', icon: '📝', label: '三方协议签署' },
      { id: 'career-assessment', icon: '🧭', label: '就业测评' },
      { id: 'mock-interview', icon: '🎤', label: 'AI模拟面试' },
      { id: 'career-talks', icon: '📢', label: '宣讲会预约' },
      { id: 'privacy', icon: '🔒', label: '隐私权限配置' },
      { id: 'demand', icon: '🎯', label: '实习诉求填写' },
      { id: 'salary', icon: '💰', label: '待遇要求' },
      { id: 'model', icon: '🤖', label: '我的基础模型' },
    ];
    return `
    <div class="sidebar">
      ${typeof App !== 'undefined' && App._sidebarTopHTML ? App._sidebarTopHTML() : ''}
      <div class="sidebar-scrollable">
        <div class="sidebar-section">
          <div class="sidebar-title">学生工作台</div>
          ${pages.map(p => `
            <button class="nav-item ${this.currentPage === p.id ? 'active' : ''}"
                    onclick="StudentPortal.navigate('${p.id}')">
              <span class="nav-icon">${p.icon}</span>
              ${p.label}
              ${p.id === 'recommend' ? '<span class="nav-badge">6</span>' : ''}
            </button>
          `).join('')}
        </div>
        <div class="sidebar-section">
          <div class="sidebar-label">学生信息</div>
          <div style="padding:12px 12px 0;font-size:12px;color:var(--gray-500)">
            ${(() => {
              const u = Auth.currentUser;
              const name = (u?.name || u?.username) || DB.student.name || '未登录';
              const school = u?.school || DB.student.school || '—';
              const major = u?.major || DB.student.major || '—';
              const grade = u?.grade || DB.student.grade || '—';
              const gpa = u?.gpa ?? DB.student.gpa ?? '—';
              const internCount = u?.internCount ?? DB.student.internCount ?? 0;
              return `
            <div style="font-weight:600;color:var(--gray-800);font-size:13px">${name}</div>
            <div style="margin-top:3px">${school}</div>
            <div>${major} · ${grade}</div>
            <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">
              <span class="badge badge-green">GPA ${gpa}</span>
              <span class="badge badge-blue">已实习${internCount}次</span>
            </div>`;
            })()}
          </div>
        </div>
      </div>
    </div>`;
  },

  render() {
    return this.sidebarHTML() + `<div class="page-content fade-in-up">${this.renderPage()}</div>`;
  },

  navigate(page) {
    this.currentPage = page;
    App.refresh();
  },

  renderPage() {
    const pages = {
      recommend: this.renderRecommend.bind(this),
      'resume-scan': this.renderResumeScan.bind(this),
      'skill-extract': this.renderSkillExtract.bind(this),
      'resume-analysis': this.renderResumeAnalysis.bind(this),
      'description-enhance': this.renderDescriptionEnhance.bind(this),
      applications: this.renderApplications.bind(this),
      'offer-management': this.renderOfferManagement.bind(this),
      'agreement-sign': this.renderAgreementSign.bind(this),
      'career-assessment': this.renderCareerAssessment.bind(this),
      'mock-interview': this.renderMockInterview.bind(this),
      'career-talks': this.renderCareerTalks.bind(this),
      privacy: this.renderPrivacy.bind(this),
      demand: this.renderDemand.bind(this),
      salary: this.renderSalary.bind(this),
      model: this.renderModel.bind(this),
    };
    return (pages[this.currentPage] || pages.recommend)();
  },

  renderRecommend() {
    const allJobs = DB.student.recommendations;

    // ---- 应用筛选条件 ----
    let jobs = allJobs.filter(j => {
      if (this.filterState.city && j.city !== this.filterState.city) return false;
      if (this.filterState.industry && j.industry !== this.filterState.industry) return false;
      if (this.filterState.minMatch > 0 && j.match < this.filterState.minMatch) return false;
      if (this.filterState.minSalary > 0) {
        const sal = parseInt(j.salary);
        if (!isNaN(sal) && sal < this.filterState.minSalary) return false;
      }
      return true;
    });

    // ---- 应用排序 ----
    if (this.currentSort === 'salary') {
      jobs = [...jobs].sort((a, b) => parseInt(b.salary) - parseInt(a.salary));
    } else if (this.currentSort === 'date') {
      jobs = [...jobs].sort((a, b) => new Date(b.postDate) - new Date(a.postDate));
    } else {
      jobs = [...jobs].sort((a, b) => b.match - a.match);
    }

    // ---- 筛选选项 ----
    const cities = [...new Set(allJobs.map(j => j.city))].sort();
    const industries = [...new Set(allJobs.map(j => j.industry))].sort();
    const salaries = [0, 200, 250, 300, 350];
    const matches = [0, 70, 80, 90];
    const activeCount = [this.filterState.city, this.filterState.industry, this.filterState.minSalary > 0 ? 's' : '', this.filterState.minMatch > 0 ? 'm' : ''].filter(Boolean).length;

    const colorMap = score => score >= 90 ? '#0DC963' : score >= 75 ? '#3370F4' : '#FFAD0D';
    const currentUser = Auth.currentUser;
    const dbUser = currentUser ? UsersDB.findById(currentUser.id) : null;
    const hasSurvey = dbUser?.surveyDone === true;

    return `
    <div class="page-header">
      <div class="page-title">推荐岗位</div>
      <div class="page-subtitle">AI根据你的基础模型精准匹配，共找到 ${jobs.length} 个岗位${activeCount > 0 ? ' <span style="color:var(--pri-500)">(' + activeCount + '个筛选条件生效)</span>' : ''}</div>
      <div class="page-actions">
        <button class="btn btn-primary" onclick="StudentPortal.triggerMatch()">⚡ 重新匹配</button>
        <button class="btn btn-outline" style="${activeCount > 0 ? 'color:var(--pri-500);border-color:var(--pri-500)' : ''}" onclick="StudentPortal.toggleFilter()">
          🔍 筛选条件${activeCount > 0 ? '<span class="nav-badge">' + activeCount + '</span>' : ''}
        </button>
        <select class="form-select" style="width:140px" id="sortSelect" onchange="StudentPortal.sortRecommendations(this.value)">
          <option value="match" ${this.currentSort === 'match' ? 'selected' : ''}>按匹配度排序</option>
          <option value="salary" ${this.currentSort === 'salary' ? 'selected' : ''}>按薪资排序</option>
          <option value="date" ${this.currentSort === 'date' ? 'selected' : ''}>按发布时间</option>
        </select>
      </div>

      <!-- 筛选面板 -->
      ${this.filterOpen ? `
      <div class="filter-panel fade-in-up" id="filterPanel">
        <div class="filter-row">
          <label class="filter-label">城市</label>
          <select class="form-select form-select-sm filter-control" onchange="StudentPortal._setFilter('city', this.value)">
            <option value="" ${!this.filterState.city ? 'selected' : ''}>全部城市</option>
            ${cities.map(c => `<option value="${c}" ${this.filterState.city === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
        <div class="filter-row">
          <label class="filter-label">行业</label>
          <select class="form-select form-select-sm filter-control" onchange="StudentPortal._setFilter('industry', this.value)">
            <option value="" ${!this.filterState.industry ? 'selected' : ''}>全部行业</option>
            ${industries.map(i => `<option value="${i}" ${this.filterState.industry === i ? 'selected' : ''}>${i}</option>`).join('')}
          </select>
        </div>
        <div class="filter-row">
          <label class="filter-label">最低日薪</label>
          <select class="form-select form-select-sm filter-control" onchange="StudentPortal._setFilter('minSalary', Number(this.value))">
            ${salaries.map(s => `<option value="${s}" ${this.filterState.minSalary === s ? 'selected' : ''}>${s === 0 ? '不限' : s + '元/天起'}</option>`).join('')}
          </select>
        </div>
        <div class="filter-row">
          <label class="filter-label">最低匹配</label>
          <select class="form-select form-select-sm filter-control" onchange="StudentPortal._setFilter('minMatch', Number(this.value))">
            ${matches.map(m => `<option value="${m}" ${this.filterState.minMatch === m ? 'selected' : ''}>${m === 0 ? '不限' : m + '%以上'}</option>`).join('')}
          </select>
        </div>
        <div class="filter-actions">
          <button class="btn btn-outline btn-sm" onclick="StudentPortal.resetFilter()">重置</button>
        </div>
      </div>` : ''}
    </div>

    <div class="ai-banner">
      <div class="ai-banner-icon">🤖</div>
      <div>
        <div class="ai-banner-title">${hasSurvey ? 'AI个性化推荐已启用' : 'AI匹配引擎已为你分析'} ${jobs.length} 个岗位</div>
        <div class="ai-banner-desc">${hasSurvey ? '基于你的问卷答案 + 基础模型，为你精选最高匹配度岗位' : '综合你的技能、诉求、隐私权限，为你精选最高匹配度岗位'} · 上次更新：今天 07:58</div>
      </div>
      <div class="ai-banner-action">
        ${hasSurvey ? '<span class="badge badge-green badge-dot">个性化推荐</span>' : '<span class="badge badge-green badge-dot">引擎运行中</span>'}
      </div>
    </div>

    <div class="job-grid">
      ${jobs.map(j => `
        <div class="job-card" onclick="StudentPortal.openJob('${j.id}')">
          <div class="job-card-header">
            <div class="company-logo">${j.logo}</div>
            <div>
              <div class="job-card-title">${j.title}</div>
              <div class="job-card-company">${j.company} · ${j.city}</div>
            </div>
          </div>
          <div class="job-tags">
            ${j.tags.map(t => `<span class="job-tag">${t}</span>`).join('')}
            <span class="job-tag">${j.duration}</span>
            <span class="job-tag">${j.industry}</span>
          </div>
          <div class="job-footer">
            <div class="job-salary">${j.salary}</div>
            <div class="match-score">
              <div class="match-ring" style="background:${colorMap(j.match)}18;border:2px solid ${colorMap(j.match)};color:${colorMap(j.match)}">${j.match}%</div>
              <span style="font-size:11px;color:var(--gray-400)">匹配度</span>
            </div>
          </div>
          <div style="margin-top:12px;display:flex;gap:8px">
            <button class="btn btn-primary btn-sm" style="flex:1" onclick="event.stopPropagation();StudentPortal.applyJob('${j.id}')">立即投递</button>
            <button class="btn btn-outline btn-sm" onclick="event.stopPropagation();StudentPortal.showSalaryTrend('${j.title}')">📈 薪资趋势</button>
          </div>
        </div>
      `).join('')}
    </div>`;
  },

  renderPrivacy() {
    const p = DB.student.privacy;
    const items = [
      { key: 'allowCompanyViewScore', title: '允许企业查看成绩单', desc: '企业在匹配时可查看你的GPA和课程成绩' },
      { key: 'allowCompanyViewDemand', title: '允许企业查看实习诉求', desc: 'AI匹配时将你的期望薪资/行业开放给企业' },
      { key: 'allowCompanyViewInfo', title: '允许企业查看个人基础信息', desc: '姓名、学校、专业等基础信息对企业可见' },
      { key: 'allowSchoolViewIntern', title: '允许学校查看实习情况', desc: '校方可追踪你的实习申请和进度' },
    ];
    return `
    <div class="page-header">
      <div class="page-title">隐私权限配置</div>
      <div class="page-subtitle">控制你的个人信息在AI匹配中的可见范围，设置全局生效</div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:24px">
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">🔒 企业数据权限</div>
            <div class="card-subtitle">控制企业在招募过程中能看到什么</div>
          </div>
        </div>
        ${items.slice(0,3).map(item => `
          <div class="toggle-row">
            <div class="toggle-info">
              <div class="toggle-title">${item.title}</div>
              <div class="toggle-desc">${item.desc}</div>
            </div>
            <label class="toggle-switch">
              <input type="checkbox" ${p[item.key] ? 'checked' : ''} onchange="StudentPortal.togglePrivacy('${item.key}',this.checked)">
              <div class="toggle-track"></div>
              <div class="toggle-thumb"></div>
            </label>
          </div>
        `).join('')}
      </div>
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">🏫 校方数据权限</div>
            <div class="card-subtitle">控制学校可追踪你的哪些信息</div>
          </div>
        </div>
        ${items.slice(3).map(item => `
          <div class="toggle-row">
            <div class="toggle-info">
              <div class="toggle-title">${item.title}</div>
              <div class="toggle-desc">${item.desc}</div>
            </div>
            <label class="toggle-switch">
              <input type="checkbox" ${p[item.key] ? 'checked' : ''} onchange="StudentPortal.togglePrivacy('${item.key}',this.checked)">
              <div class="toggle-track"></div>
              <div class="toggle-thumb"></div>
            </label>
          </div>
        `).join('')}
        <div class="card" style="margin-top:16px;background:var(--gray-50)">
          <div style="font-size:12px;color:var(--gray-500)">
            ℹ️ 所有权限变更将在下次AI匹配时自动生效，不影响已投递的申请。
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div class="card-title">📊 数据访问日志（近7天）</div>
      </div>
      <table>
        <thead><tr><th>时间</th><th>访问方</th><th>访问内容</th><th>权限状态</th></tr></thead>
        <tbody>
          <tr><td>2026-06-06 08:10</td><td>字节跳动（AI匹配）</td><td>技能画像、实习诉求</td><td><span class="badge badge-green">已授权</span></td></tr>
          <tr><td>2026-06-05 15:32</td><td>腾讯（AI匹配）</td><td>技能画像</td><td><span class="badge badge-green">已授权</span></td></tr>
          <tr><td>2026-06-05 10:12</td><td>某企业（已拦截）</td><td>成绩单</td><td><span class="badge badge-red">已拦截</span></td></tr>
          <tr><td>2026-06-04 09:00</td><td>华东科技大学</td><td>实习申请状态</td><td><span class="badge badge-green">已授权</span></td></tr>
        </tbody>
      </table>
    </div>`;
  },

  renderDemand() {
    const d = DB.student.model.demand;
    return `
    <div class="page-header">
      <div class="page-title">实习诉求填写</div>
      <div class="page-subtitle">填写后AI将自动聚合生成你的学生基础模型，影响岗位匹配结果</div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px">
      <div>
        <div class="card" style="margin-bottom:16px">
          <div class="card-title" style="margin-bottom:16px">🎯 行业与岗位偏好</div>
          <div class="form-group">
            <label class="form-label">意向行业 <span class="required">*</span></label>
            <div class="tag-group" id="industryTags">
              ${['互联网','人工智能','金融科技','制造业','医疗健康','教育','电商','游戏'].map(t => `
                <span class="tag-chip ${d.industries.includes(t) ? 'selected' : ''}" onclick="this.classList.toggle('selected')">${t}</span>
              `).join('')}
            </div>
            <div class="form-hint">可多选，推荐不超过3个</div>
          </div>
          <div class="form-group">
            <label class="form-label">意向岗位 <span class="required">*</span></label>
            <div class="tag-group">
              ${['后端开发','前端开发','数据分析师','算法工程师','产品经理','运营','测试工程师','UI设计'].map(t => `
                <span class="tag-chip ${d.positions.includes(t) ? 'selected' : ''}" onclick="this.classList.toggle('selected')">${t}</span>
              `).join('')}
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">意向城市</label>
            <div class="tag-group">
              ${['上海','北京','杭州','深圳','广州','成都','南京','武汉'].map(t => `
                <span class="tag-chip ${d.cities.includes(t) ? 'selected' : ''}" onclick="this.classList.toggle('selected')">${t}</span>
              `).join('')}
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-title" style="margin-bottom:16px">⏰ 时长要求</div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">实习时长要求</label>
              <select class="form-select">
                <option>总时长</option><option>阶段性</option><option>暑期</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">最短周数</label>
              <input type="number" class="form-input" value="${d.weeks}" min="4" max="52">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">时段要求</label>
            <div class="tag-group">
              ${['学期内（兼职）','寒暑假（全职）','毕业前（长期）'].map((t,i) => `
                <span class="tag-chip ${i===0?'selected':''}" onclick="this.classList.toggle('selected')">${t}</span>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
      <div>
        <div class="card" style="margin-bottom:16px">
          <div class="card-title" style="margin-bottom:16px">💼 实习诉求（内容方向）</div>
          <div class="form-group">
            <label class="form-label">希望学习的技能方向</label>
            <div class="tag-group">
              ${['分布式系统','深度学习','系统设计','大数据处理','云原生','微服务'].map(t => `
                <span class="tag-chip" onclick="this.classList.toggle('selected')">${t}</span>
              `).join('')}
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">是否需要实习证明</label>
            <div class="tag-group">
              <span class="tag-chip selected">是，需要盖章证明</span>
              <span class="tag-chip">不需要</span>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">希望的指导方式</label>
            <div class="tag-group">
              ${['1对1导师带教','团队协作学习','项目驱动学习','自主探索'].map(t => `
                <span class="tag-chip" onclick="this.classList.toggle('selected')">${t}</span>
              `).join('')}
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">其他诉求</label>
            <textarea class="form-textarea" placeholder="例如：希望参与核心业务，期望转正机会等..."></textarea>
          </div>
        </div>
        <div class="card">
          <div class="card-title" style="margin-bottom:16px">🏢 企业规模偏好</div>
          <div class="tag-group">
            ${['超大型企业（万人+）','大型企业（1000人+）','中型企业（100-1000人）','小型/创业企业'].map(t => `
              <span class="tag-chip ${t.includes('大型') ? 'selected' : ''}" onclick="this.classList.toggle('selected')">${t}</span>
            `).join('')}
          </div>
        </div>
      </div>
    </div>

    <div style="margin-top:24px;display:flex;gap:12px;justify-content:flex-end">
      <button class="btn btn-outline">暂存草稿</button>
      <button class="btn btn-primary" onclick="StudentPortal.saveDemand()">💾 保存并更新模型</button>
    </div>`;
  },

  renderSalary() {
    const d = DB.student.model.demand;
    return `
    <div class="page-header">
      <div class="page-title">实习待遇要求</div>
      <div class="page-subtitle">设置你对薪资、食宿、保险的基本要求</div>
    </div>
    <div style="max-width:600px">
      <div class="card" style="margin-bottom:16px">
        <div class="card-title" style="margin-bottom:16px">💰 薪资与补贴</div>
        <div class="toggle-row">
          <div class="toggle-info">
            <div class="toggle-title">是否需要工资</div>
            <div class="toggle-desc">勾选后将过滤无薪实习岗位</div>
          </div>
          <label class="toggle-switch">
            <input type="checkbox" ${d.salary ? 'checked' : ''} onchange="DB.student.model.demand.salary=this.checked;StudentPortal.saveToLocalStorage()">
            <div class="toggle-track"></div>
            <div class="toggle-thumb"></div>
          </label>
        </div>
        <div class="form-group" style="margin-top:16px">
          <label class="form-label">期望日薪范围（元/天）</label>
          <div class="form-row">
            <input type="number" class="form-input" id="salaryMin" placeholder="最低" value="${d.salaryMin || ''}">
            <input type="number" class="form-input" id="salaryMax" placeholder="最高（不限可不填）" value="${d.salaryMax || ''}">
          </div>
        </div>
      </div>
      <div class="card" style="margin-bottom:16px">
        <div class="card-title" style="margin-bottom:16px">🏠 食宿保障</div>
        <div class="toggle-row">
          <div class="toggle-info"><div class="toggle-title">是否需要提供餐饮</div><div class="toggle-desc">要求公司提供餐补或工作餐</div></div>
          <label class="toggle-switch"><input type="checkbox" ${d.meal ? 'checked' : ''} onchange="DB.student.model.demand.meal=this.checked;StudentPortal.saveToLocalStorage()"><div class="toggle-track"></div><div class="toggle-thumb"></div></label>
        </div>
        <div class="toggle-row">
          <div class="toggle-info"><div class="toggle-title">是否需要提供住宿</div><div class="toggle-desc">要求公司提供宿舍或住房补贴</div></div>
          <label class="toggle-switch"><input type="checkbox" ${d.housing ? 'checked' : ''} onchange="DB.student.model.demand.housing=this.checked;StudentPortal.saveToLocalStorage()"><div class="toggle-track"></div><div class="toggle-thumb"></div></label>
        </div>
        <div class="toggle-row">
          <div class="toggle-info"><div class="toggle-title">是否需要购买保险</div><div class="toggle-desc">实习期间需要公司购买实习生险</div></div>
          <label class="toggle-switch"><input type="checkbox" ${d.insurance ? 'checked' : ''} onchange="DB.student.model.demand.insurance=this.checked;StudentPortal.saveToLocalStorage()"><div class="toggle-track"></div><div class="toggle-thumb"></div></label>
        </div>
      </div>
      <div class="card">
        <div class="card-title" style="margin-bottom:12px">其他待遇要求</div>
        <textarea class="form-textarea" id="otherRequirements" placeholder="例如：要求五险、需要交通补贴、希望有转正机会...">${d.otherRequirements || ''}</textarea>
      </div>
      <div style="margin-top:20px;display:flex;gap:12px;justify-content:flex-end">
        <button class="btn btn-primary" onclick="StudentPortal.saveSalary()">💾 保存</button>
      </div>
    </div>`;
  },

  saveSalary() {
    const salaryMin = document.getElementById('salaryMin')?.value;
    const salaryMax = document.getElementById('salaryMax')?.value;
    const otherRequirements = document.getElementById('otherRequirements')?.value;
    
    if (salaryMin) DB.student.model.demand.salaryMin = parseInt(salaryMin);
    if (salaryMax) DB.student.model.demand.salaryMax = parseInt(salaryMax);
    DB.student.model.demand.otherRequirements = otherRequirements || '';
    
    StudentPortal.saveToLocalStorage();
    App.toast('待遇要求已保存，模型已更新', 'success');
  },

  renderModel() {
    const skills = DB.student.model.skills;
    const colorForLevel = l => l >= 80 ? '#0DC963' : l >= 60 ? '#3370F4' : '#FFAD0D';
    return `
    <div class="page-header">
      <div class="page-title">我的基础模型</div>
      <div class="page-subtitle">AI自动聚合你的学习记录、诉求与待遇生成的结构化模型，是匹配引擎的数据源</div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px">
      <div class="card">
        <div class="card-header">
          <div><div class="card-title">🧠 技能画像</div><div class="card-subtitle">基于课程成绩与项目经历计算</div></div>
          <span class="badge badge-green">已生成</span>
        </div>
        ${skills.map(s => `
          <div class="skill-row">
            <div class="skill-name">${s.name}</div>
            <div class="skill-bar">
              <div class="progress-bar">
                <div class="progress-fill" style="width:${s.level}%;background:${colorForLevel(s.level)}"></div>
              </div>
            </div>
            <div class="skill-pct">${s.level}</div>
          </div>
        `).join('')}
      </div>
      <div>
        <div class="card" style="margin-bottom:16px">
          <div class="card-header">
            <div class="card-title">📋 诉求摘要</div>
            <button class="btn btn-ghost btn-sm" onclick="StudentPortal.navigate('demand')">编辑 →</button>
          </div>
          <div style="display:grid;gap:10px;font-size:13px">
            <div style="display:flex;justify-content:space-between"><span style="color:var(--gray-500)">意向行业</span><span>${DB.student.model.demand.industries.join('、')}</span></div>
            <div style="display:flex;justify-content:space-between"><span style="color:var(--gray-500)">意向岗位</span><span>${DB.student.model.demand.positions.join('、')}</span></div>
            <div style="display:flex;justify-content:space-between"><span style="color:var(--gray-500)">意向城市</span><span>${DB.student.model.demand.cities.join('、')}</span></div>
            <div style="display:flex;justify-content:space-between"><span style="color:var(--gray-500)">实习时长</span><span>≥${DB.student.model.demand.weeks}周</span></div>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <div class="card-title">💡 待遇需求</div>
            <button class="btn btn-ghost btn-sm" onclick="StudentPortal.navigate('salary')">编辑 →</button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${DB.student.model.demand.salary ? '<span class="badge badge-green">需要工资</span>' : ''}
            ${DB.student.model.demand.meal ? '<span class="badge badge-blue">需要餐饮</span>' : ''}
            ${DB.student.model.demand.insurance ? '<span class="badge badge-purple">需要保险</span>' : ''}
          </div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top:16px">
      <div class="card-header">
        <div class="card-title">🔄 模型更新记录</div>
      </div>
      <div class="timeline">
        <div class="tl-item"><div class="tl-dot done"></div><div class="tl-time">2026-06-06 08:10</div><div class="tl-text">AI引擎重新计算模型，匹配引擎第3次迭代完成</div></div>
        <div class="tl-item"><div class="tl-dot"></div><div class="tl-time">2026-06-04 14:22</div><div class="tl-text">你更新了实习诉求（行业+岗位），模型自动重新聚合</div></div>
        <div class="tl-item"><div class="tl-dot"></div><div class="tl-time">2026-06-01 10:00</div><div class="tl-text">初始模型生成完成（基于课程成绩+填写信息）</div></div>
      </div>
    </div>`;
  },

  // F5 投递记录（升级版）
  renderApplications() {
    const apps = DB.student.applications || [];
    const stats = DB.student.applicationStats || {};
    const statusMap = {
      delivered:  { label: '已投递', cls: 'badge-gray' },
      viewed:     { label: 'HR已查看', cls: 'badge-blue' },
      screening:  { label: '初筛中', cls: 'badge-amber' },
      interviewing: { label: '面试中', cls: 'badge-blue' },
      offered:    { label: '已录用', cls: 'badge-green' },
      rejected:   { label: '已拒绝', cls: 'badge-red' },
      withdrawn:  { label: '已撤回', cls: 'badge-gray' },
    };

    return `
    <div class="page-header">
      <div class="page-title">投递记录</div>
      <div class="page-subtitle">追踪所有简历投递状态，共 ${apps.length} 条记录</div>
    </div>

    <div class="stats-grid app-stats-grid" style="grid-template-columns:repeat(7,1fr);margin-bottom:24px">
      <div class="stat-card" onclick="StudentPortal.filterApps('all')" style="cursor:pointer">
        <div class="stat-label">全部</div><div class="stat-value">${stats.total || apps.length}</div>
      </div>
      <div class="stat-card" onclick="StudentPortal.filterApps('delivered')" style="cursor:pointer">
        <div class="stat-label">已投递</div><div class="stat-value" style="color:var(--gray-500)">${stats.delivered || 0}</div>
      </div>
      <div class="stat-card" onclick="StudentPortal.filterApps('viewed')" style="cursor:pointer">
        <div class="stat-label">已查看</div><div class="stat-value" style="color:var(--info)">${stats.viewed || 0}</div>
      </div>
      <div class="stat-card" onclick="StudentPortal.filterApps('screening')" style="cursor:pointer">
        <div class="stat-label">初筛中</div><div class="stat-value" style="color:var(--warning)">${stats.screening || 0}</div>
      </div>
      <div class="stat-card" onclick="StudentPortal.filterApps('interviewing')" style="cursor:pointer">
        <div class="stat-label">面试中</div><div class="stat-value" style="color:var(--info)">${stats.interviewing || 0}</div>
      </div>
      <div class="stat-card" onclick="StudentPortal.filterApps('offered')" style="cursor:pointer">
        <div class="stat-label">已录用</div><div class="stat-value" style="color:var(--success)">${stats.offered || 0}</div>
      </div>
      <div class="stat-card" onclick="StudentPortal.filterApps('rejected')" style="cursor:pointer">
        <div class="stat-label">已拒绝</div><div class="stat-value" style="color:var(--danger, #E53E3E)">${stats.rejected || 0}</div>
      </div>
    </div>

    <div class="app-filter-bar" style="display:flex;gap:12px;margin-bottom:16px;align-items:center">
      <span style="font-size:13px;color:var(--gray-500)">当前筛选：</span>
      <span class="badge badge-green" id="appFilterLabel" style="font-size:13px">全部</span>
      <div style="flex:1"></div>
      <select class="form-select" style="width:140px" id="appSortSelect" onchange="StudentPortal.sortApps(this.value)">
        <option value="date">按时间排序</option>
        <option value="match">按匹配度排序</option>
      </select>
    </div>

    <div class="card">
      <table>
        <thead><tr><th>岗位</th><th>公司</th><th>投递时间</th><th>渠道</th><th>匹配度</th><th>当前状态</th><th>操作</th></tr></thead>
        <tbody>
          ${apps.map(app => {
            const st = statusMap[app.status] || { label: app.statusText, cls: 'badge-gray' };
            return `
            <tr>
              <td><strong>${app.jobTitle}</strong></td>
              <td>${app.company}</td>
              <td style="font-size:12px;color:var(--gray-500)">${app.applyDate}</td>
              <td><span class="badge badge-gray" style="font-size:11px">${app.deliveryChannel === 'platform' ? '平台直投' : app.deliveryChannel === 'referral' ? '内推' : app.deliveryChannel === 'email' ? '邮件' : app.deliveryChannel}</span></td>
              <td>
                <span style="font-weight:600;color:${app.matchScore >= 80 ? '#0DC963' : app.matchScore >= 60 ? '#3370F4' : '#FFAD0D'}">${app.matchScore}%</span>
              </td>
              <td><span class="badge ${st.cls}">${st.label}</span></td>
              <td>
                <button class="btn btn-ghost btn-sm" onclick="StudentPortal.showAppDetail('${app.id}')">详情</button>
                ${app.status === 'delivered' ? `<button class="btn btn-ghost btn-sm" style="color:var(--danger, #E53E3E)" onclick="StudentPortal.withdrawApp('${app.id}')">撤回</button>` : ''}
              </td>
            </tr>`;
          }).join('')}
          ${apps.length === 0 ? '<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--gray-400)">暂无投递记录</td></tr>' : ''}
        </tbody>
      </table>
    </div>`;
  },

  // F5 投递状态筛选
  filterApps(status) {
    const apps = DB.student.applications || [];
    if (status === 'all') {
      this._filteredApps = [...apps];
    } else {
      this._filteredApps = apps.filter(a => a.status === status);
    }
    document.getElementById('appFilterLabel').textContent = status === 'all' ? '全部' :
      { delivered: '已投递', viewed: 'HR已查看', screening: '初筛中', interviewing: '面试中', offered: '已录用', rejected: '已拒绝' }[status] || status;
    App.refresh();
  },

  // F5 投递排序
  sortApps(sortType) {
    const apps = this._filteredApps || DB.student.applications || [];
    if (sortType === 'date') apps.sort((a, b) => b.applyDate.localeCompare(a.applyDate));
    else if (sortType === 'match') apps.sort((a, b) => b.matchScore - a.matchScore);
    DB.student.applications = apps;
    App.refresh();
  },

  // F5 投递详情弹窗
  showAppDetail(id) {
    const app = (DB.student.applications || []).find(a => a.id === id);
    if (!app) return App.toast('投递记录不存在', 'error');
    const timelineHTML = (app.statusHistory || []).map((h, i) => `
      <div style="display:flex;gap:12px;align-items:flex-start;padding:8px 0">
        <div style="width:10px;height:10px;border-radius:50%;background:${i === 0 ? 'var(--pri-500)' : 'var(--gray-300)'};margin-top:4px;flex-shrink:0"></div>
        <div>
          <div style="font-size:12px;color:var(--gray-400)">${h.time}</div>
          <div style="font-size:13px;color:var(--gray-700)">${h.status}</div>
        </div>
      </div>
    `).join('');
    const modalHTML = `
    <div class="login-overlay" style="display:flex;z-index:9999" onclick="if(event.target===this)this.remove()">
      <div class="login-box" style="max-width:520px;padding:28px" onclick="event.stopPropagation()">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
          <div style="font-size:18px;font-weight:700">📋 投递详情</div>
          <button class="btn btn-ghost btn-sm" onclick="this.closest('.login-overlay').remove()">✕</button>
        </div>
        <div style="display:grid;gap:16px;font-size:13px">
          <div style="display:flex;justify-content:space-between"><span style="color:var(--gray-500)">岗位</span><strong>${app.jobTitle}</strong></div>
          <div style="display:flex;justify-content:space-between"><span style="color:var(--gray-500)">公司</span><span>${app.company}</span></div>
          <div style="display:flex;justify-content:space-between"><span style="color:var(--gray-500)">城市</span><span>${app.city || '—'}</span></div>
          <div style="display:flex;justify-content:space-between"><span style="color:var(--gray-500)">薪资</span><span>${app.salary || '—'}</span></div>
          <div style="display:flex;justify-content:space-between"><span style="color:var(--gray-500)">匹配度</span><strong style="color:${app.matchScore >= 80 ? '#0DC963' : '#3370F4'}">${app.matchScore}%</strong></div>
          <div style="display:flex;justify-content:space-between"><span style="color:var(--gray-500)">投递时间</span><span>${app.applyDate}</span></div>
        </div>
        <div style="margin-top:20px">
          <div style="font-weight:600;font-size:14px;margin-bottom:12px">状态时间线</div>
          ${timelineHTML}
        </div>
      </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
  },

  // F5 撤回投递
  withdrawApp(id) {
    if (!confirm('确定要撤回此投递申请吗？')) return;
    const app = (DB.student.applications || []).find(a => a.id === id);
    if (app) {
      app.status = 'withdrawn';
      app.statusText = '已撤回';
      app.statusHistory.push({ time: new Date().toISOString().slice(0, 16).replace('T', ' '), status: '学生撤回' });
      StudentPortal.saveToLocalStorage();
      App.toast('投递已撤回', 'info');
      App.refresh();
    }
  },

  // F6 Offer管理页面
  renderOfferManagement() {
    const offers = DB.student.offers || [];
    const getDeadlineBadge = (offer) => {
      if (offer.status === 'accepted') return '<span class="badge badge-green">已接受 ✅</span>';
      if (offer.status === 'declined') return '<span class="badge badge-red">已拒绝</span>';
      if (offer.expiresInDays <= 3) return `<span class="badge badge-red">⏰ 仅剩${offer.expiresInDays}天</span>`;
      if (offer.expiresInDays <= 7) return `<span class="badge badge-amber">⏰ 剩${offer.expiresInDays}天</span>`;
      return `<span class="badge badge-blue">待确认</span>`;
    };

    return `
    <div class="page-header">
      <div class="page-title">Offer 管理</div>
      <div class="page-subtitle">管理收到的录用通知，对比选择最适合的岗位</div>
      <div class="page-actions">
        ${offers.filter(o => o.status === 'pending').length >= 2 ?
          `<button class="btn btn-outline btn-sm" onclick="StudentPortal.compareOffers()">📊 对比Offer</button>` : ''}
      </div>
    </div>

    <div class="stats-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:24px">
      <div class="stat-card"><div class="stat-label">全部Offer</div><div class="stat-value">${offers.length}</div></div>
      <div class="stat-card"><div class="stat-label">待确认</div><div class="stat-value" style="color:var(--warning)">${offers.filter(o => o.status === 'pending').length}</div></div>
      <div class="stat-card"><div class="stat-label">已接受</div><div class="stat-value" style="color:var(--success)">${offers.filter(o => o.status === 'accepted').length}</div></div>
      <div class="stat-card"><div class="stat-label">已拒绝</div><div class="stat-value" style="color:var(--danger, #E53E3E)">${offers.filter(o => o.status === 'declined').length}</div></div>
    </div>

    ${offers.length === 0 ? `
      <div class="card" style="text-align:center;padding:60px">
        <div style="font-size:48px;margin-bottom:16px">🎉</div>
        <div style="font-size:16px;color:var(--gray-500);margin-bottom:8px">暂无Offer记录</div>
        <div style="font-size:13px;color:var(--gray-400)">多投递简历，增加收获Offer的机会！</div>
      </div>
    ` : `
    <div class="offer-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(380px,1fr));gap:20px">
      ${offers.map(offer => `
        <div class="card offer-card ${offer.status === 'expiring' ? 'offer-expiring' : ''}" style="position:relative">
          <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:16px">
            <div style="display:flex;align-items:center;gap:12px">
              <div class="company-logo" style="width:48px;height:48px;border-radius:12px;font-size:18px">${offer.logo}</div>
              <div>
                <div style="font-weight:700;font-size:16px">${offer.company}</div>
                <div style="font-size:12px;color:var(--gray-400)">${offer.industry}</div>
              </div>
            </div>
            ${getDeadlineBadge(offer)}
          </div>

          <div style="font-size:15px;font-weight:600;margin-bottom:12px">${offer.position}</div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px;color:var(--gray-600);margin-bottom:16px">
            <div>💰 ${offer.salary.total}</div>
            <div>📍 ${offer.city}</div>
            <div>📅 入职：${offer.onboardDate}</div>
            <div>⏰ 截止：${offer.deadline}</div>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px">
            ${(offer.benefits || []).map(b => `<span class="badge badge-green" style="font-size:11px">${b}</span>`).join('')}
          </div>

          <div style="font-size:12px;color:var(--gray-400);margin-bottom:16px">
            📍 ${offer.onboardLocation}
          </div>

          <div style="display:flex;gap:8px">
            <button class="btn btn-primary btn-sm" style="flex:1" onclick="StudentPortal.showOfferDetail('${offer.id}')">查看详情</button>
            ${offer.status === 'pending' ? `
              <button class="btn btn-outline btn-sm" style="color:var(--success);border-color:var(--success)" onclick="StudentPortal.acceptOffer('${offer.id}')">接受</button>
              <button class="btn btn-ghost btn-sm" style="color:var(--danger, #E53E3E)" onclick="StudentPortal.declineOfferConfirm('${offer.id}')">拒绝</button>
            ` : (offer.status === 'accepted' ? `
              <span class="badge badge-green" style="padding:6px 12px">✅ 已接受 · 可进入三方协议</span>
            ` : '')}
          </div>
        </div>
      `).join('')}
    </div>`}

    ${offers.filter(o => o.status === 'accepted').length > 0 ? `
    <div class="card" style="margin-top:20px;background:linear-gradient(135deg, #F0FDF4, #ECFDF5);border:1px solid var(--success, #0DC963)">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div>
          <div style="font-weight:700;color:var(--success, #0DC963);margin-bottom:4px">📝 已接受Offer，可以进行三方协议签署</div>
          <div style="font-size:13px;color:var(--gray-500)">你已接受 ${offers.filter(o => o.status === 'accepted').map(o => o.company).join('、')} 的Offer，前往签署三方协议完成正式录用流程。</div>
        </div>
        <button class="btn btn-primary" onclick="StudentPortal.navigate('agreement-sign')">前往签署三方协议 →</button>
      </div>
    </div>` : ''}
    `;
  },

  // F6 Offer详情弹窗
  showOfferDetail(id) {
    const offer = (DB.student.offers || []).find(o => o.id === id);
    if (!offer) return App.toast('Offer不存在', 'error');
    const modalHTML = `
    <div class="login-overlay" style="display:flex;z-index:9999" onclick="if(event.target===this)this.remove()">
      <div class="login-box" style="max-width:580px;padding:28px" onclick="event.stopPropagation()">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
          <div style="display:flex;align-items:center;gap:12px">
            <div class="company-logo" style="width:44px;height:44px;border-radius:10px;font-size:16px">${offer.logo}</div>
            <div>
              <div style="font-size:18px;font-weight:700">${offer.company}</div>
              <div style="font-size:13px;color:var(--gray-400)">${offer.position}</div>
            </div>
          </div>
          <button class="btn btn-ghost btn-sm" onclick="this.closest('.login-overlay').remove()">✕</button>
        </div>
        <div style="display:grid;gap:16px;font-size:13px">
          <div style="background:var(--gray-50);padding:12px;border-radius:8px">
            <div style="font-weight:700;font-size:18px;color:var(--pri-500);margin-bottom:4px">${offer.salary.total}</div>
            <div style="color:var(--gray-500)">${offer.salary.monthly || ''}</div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div><span style="color:var(--gray-500)">入职日期</span><br><strong>${offer.onboardDate}</strong></div>
            <div><span style="color:var(--gray-500)">工作地点</span><br><strong>${offer.city}</strong></div>
            <div><span style="color:var(--gray-500)">截止确认</span><br><strong style="color:${offer.expiresInDays <= 3 ? '#E53E3E' : 'inherit'}">${offer.deadline} (剩${offer.expiresInDays}天)</strong></div>
            <div><span style="color:var(--gray-500)">HR联系方式</span><br>${offer.hrContact || '—'}</div>
          </div>
          <div>
            <div style="font-weight:600;margin-bottom:8px">🎁 福利待遇</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px">
              ${(offer.benefits || []).map(b => `<span class="badge badge-green">${b}</span>`).join('')}
            </div>
          </div>
          <div>
            <div style="font-weight:600;margin-bottom:4px">📍 入职地址</div>
            <div style="color:var(--gray-500)">${offer.onboardLocation}</div>
          </div>
          ${offer.remark ? `
          <div>
            <div style="font-weight:600;margin-bottom:4px">💬 企业备注</div>
            <div style="color:var(--gray-500);background:var(--gray-50);padding:10px;border-radius:6px">${offer.remark}</div>
          </div>` : ''}
        </div>
        <div style="display:flex;gap:8px;margin-top:20px">
          ${offer.status === 'pending' ? `
            <button class="btn btn-primary" style="flex:1" onclick="StudentPortal.acceptOffer('${offer.id}');this.closest('.login-overlay').remove()">✅ 接受Offer</button>
            <button class="btn btn-outline" style="color:var(--danger);border-color:var(--danger)" onclick="StudentPortal.declineOfferConfirm('${offer.id}');this.closest('.login-overlay').remove()">❌ 拒绝</button>
          ` : `<span class="badge badge-green" style="font-size:14px;padding:8px 16px">✅ 已接受</span>`}
          <button class="btn btn-ghost" onclick="this.closest('.login-overlay').remove()">关闭</button>
        </div>
      </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
  },

  // F6 接受Offer
  acceptOffer(id) {
    if (!confirm('确定接受此Offer吗？接受后将进入三方协议签署流程。')) return;
    const offer = (DB.student.offers || []).find(o => o.id === id);
    if (offer) {
      offer.status = 'accepted';
      offer.acceptedAt = new Date().toISOString();
      // 更新投递记录状态
      const app = (DB.student.applications || []).find(a => a.id === offer.applicationId);
      if (app) { app.status = 'offered'; app.statusText = '已录用'; }
      StudentPortal.saveToLocalStorage();
      App.toast(`已接受 ${offer.company} 的Offer！`, 'success');
      App.refresh();
    }
  },

  // F6 拒绝Offer确认
  declineOfferConfirm(id) {
    const reason = prompt('请填写拒绝原因（可选）：');
    const offer = (DB.student.offers || []).find(o => o.id === id);
    if (offer) {
      offer.status = 'declined';
      offer.declineReason = reason || '未填写';
      StudentPortal.saveToLocalStorage();
      App.toast('已拒绝该Offer', 'info');
      App.refresh();
    }
  },

  // F6 对比Offer
  compareOffers() {
    const pending = (DB.student.offers || []).filter(o => o.status === 'pending');
    if (pending.length < 2) return App.toast('至少需要2个待确认的Offer才能对比', 'warning');
    const compareHTML = `
    <div class="login-overlay" style="display:flex;z-index:9999" onclick="if(event.target===this)this.remove()">
      <div class="login-box" style="max-width:760px;padding:28px" onclick="event.stopPropagation()">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
          <div style="font-size:18px;font-weight:700">📊 Offer 对比</div>
          <button class="btn btn-ghost btn-sm" onclick="this.closest('.login-overlay').remove()">✕</button>
        </div>
        <div class="offer-compare-table" style="overflow-x:auto">
          <table>
            <thead>
              <tr>
                <th style="min-width:100px">对比项</th>
                ${pending.map(o => `<th style="min-width:200px">${o.company}<br><span style="font-weight:400;font-size:11px">${o.position}</span></th>`).join('')}
              </tr>
            </thead>
            <tbody>
              <tr><td>💰 薪资</td>${pending.map(o => `<td><strong>${o.salary.total}</strong></td>`).join('')}</tr>
              <tr><td>📍 城市</td>${pending.map(o => `<td>${o.city}</td>`).join('')}</tr>
              <tr><td>📅 入职日期</td>${pending.map(o => `<td>${o.onboardDate}</td>`).join('')}</tr>
              <tr><td>🎁 福利</td>${pending.map(o => `<td style="font-size:11px">${(o.benefits || []).slice(0,3).join('<br>')}</td>`).join('')}</tr>
              <tr><td>⏰ 截止日期</td>${pending.map(o => `<td style="color:${o.expiresInDays <= 3 ? '#E53E3E' : 'inherit'}">${o.deadline}</td>`).join('')}</tr>
              <tr><td>🏢 地址</td>${pending.map(o => `<td style="font-size:11px">${o.onboardLocation}</td>`).join('')}</tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', compareHTML);
  },

  // ============ F1 简历上传解析 ============
  renderResumeScan() {
    ResumeScanner.init();
    if (ResumeScanner.parsedData) {
      return `
      <div class="page-header">
        <div class="page-title">简历上传解析</div>
        <div class="page-subtitle">AI自动识别简历信息，一键填充线上档案</div>
      </div>
      ${ResumeScanner.renderDataPreview()}
      ${ResumeScanner.renderHistory()}`;
    }
    if (ResumeScanner.uploadState.status !== 'idle') {
      return `
      <div class="page-header">
        <div class="page-title">简历上传解析</div>
        <div class="page-subtitle">AI自动识别简历信息，一键填充线上档案</div>
      </div>
      <div class="card" style="max-width:500px;margin:0 auto">${ResumeScanner.renderProgress()}</div>`;
    }
    return `
    <div class="page-header">
      <div class="page-title">简历上传解析</div>
      <div class="page-subtitle">上传简历文件，AI自动识别并提取关键信息，一键生成线上档案</div>
    </div>
    <div style="max-width:600px;margin:0 auto">
      ${ResumeScanner.renderUploadZone('resumeDropZone')}
      <div style="margin-top:12px;padding:12px;background:var(--gray-50);border-radius:8px;font-size:12px;color:var(--gray-500)">
        💡 <strong>支持的格式</strong>：PDF、Word (.doc/.docx)、图片 (.jpg/.png)<br>
        🔒 <strong>隐私保护</strong>：简历仅用于信息提取，不会被共享给第三方
      </div>
    </div>
    ${ResumeScanner.renderHistory()}`;
  },

  // ============ F2 技能优势提炼 ============
  renderSkillExtract() {
    return `
    <div class="page-header">
      <div class="page-title">技能优势提炼</div>
      <div class="page-subtitle">AI分析简历和课程记录，自动识别技能并分级</div>
    </div>
    ${SkillAnalyzer.renderPage()}`;
  },

  // ============ F3 简历诊断优化 ============
  renderResumeAnalysis() {
    ResumeAnalyzer.init();
    return `
    <div class="page-header">
      <div class="page-title">简历诊断优化</div>
      <div class="page-subtitle">AI多维度分析简历质量，给出专业改进建议</div>
    </div>
    ${ResumeAnalyzer.renderPage()}
    ${!ResumeAnalyzer.analysisResult ? ResumeAnalyzer.renderHistory() : ''}`;
  },

  // ============ F4 经历描述优化 ============
  renderDescriptionEnhance() {
    return `
    <div class="page-header">
      <div class="page-title">经历描述优化</div>
      <div class="page-subtitle">AI使用STAR法则优化实习和项目描述，突出专业能力</div>
    </div>
    ${DescriptionEnhancer.renderPage()}`;
  },

  // ============ F7 三方协议签署 ============
  renderAgreementSign() {
    return `
    <div class="page-header">
      <div class="page-title">三方协议签署</div>
      <div class="page-subtitle">学生-学校-企业三方就业协议线上签署</div>
    </div>
    ${AgreementSigner.renderPage()}`;
  },

  // ============ F8 就业测评 ============
  renderCareerAssessment() {
    return `
    <div class="page-header">
      <div class="page-title">就业测评</div>
      <div class="page-subtitle">AI分析性格/兴趣/能力/价值观，推荐适合的行业和岗位</div>
    </div>
    ${CareerAssessment.renderPage()}`;
  },

  // ============ F10 AI模拟面试 ============
  renderMockInterview() {
    return MockInterview.renderPage();
  },

  // ============ F11 宣讲会预约 ============
  renderCareerTalks() {
    return CareerTalks.renderPage();
  },

  openJob(id) { App.toast('岗位详情功能开发中','info'); },
  applyJob(id) { App.toast('申请已提交，等待校方审批','success'); },
  triggerMatch() { App.toast('AI重新匹配中，请稍候...','info'); },

  showSalaryTrend(jobTitle) {
    const trend = DB.student.salaryTrends[jobTitle];
    if (!trend) {
      App.toast('该岗位薪资数据暂未收录', 'info');
      return;
    }

    let el = document.getElementById('salaryTrendModal');
    if (!el) {
      el = document.createElement('div');
      el.id = 'salaryTrendModal';
      document.body.appendChild(el);
    }

    el.innerHTML = `
      <div style="position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:3000;display:flex;align-items:center;justify-content:center" onclick="if(event.target===this)StudentPortal.closeSalaryTrend()">
        <div class="salary-trend-modal" style="background:white;border-radius:16px;width:680px;max-height:80vh;overflow:auto;padding:32px;box-shadow:0 20px 60px rgba(0,0,0,.15)">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px">
            <div>
              <div style="font-size:20px;font-weight:700;color:var(--gray-800)">📈 ${jobTitle} 全国薪资趋势</div>
              <div style="font-size:13px;color:var(--gray-500);margin-top:4px">数据来源：AI全网搜索聚合 · 更新至 2026Q2</div>
            </div>
            <button class="btn btn-ghost" onclick="StudentPortal.closeSalaryTrend()" style="font-size:20px">×</button>
          </div>

          <!-- 趋势折线图 -->
          <div class="card" style="margin-bottom:20px;padding:20px">
            <div style="font-size:14px;font-weight:600;margin-bottom:12px">📊 日薪趋势（元/天）</div>
            <canvas id="salaryTrendChart" style="width:100%;height:240px"></canvas>
          </div>

          <!-- 城市薪资对比 -->
          <div class="card" style="padding:20px">
            <div style="font-size:14px;font-weight:600;margin-bottom:16px">🏙️ 各城市平均日薪对比</div>
            <div style="display:grid;gap:12px">
              ${trend.cities.map(c => `
                <div style="display:flex;align-items:center;justify-content:space-between">
                  <span style="font-size:13px;font-weight:500">${c.city}</span>
                  <div style="display:flex;align-items:center;gap:12px">
                    <div class="progress-bar" style="width:180px">
                      <div class="progress-fill" style="width:${Math.round(c.avg / 4)}%;background:var(--stu-500)"></div>
                    </div>
                    <span style="font-size:13px;font-weight:600;color:var(--stu-600)">${c.avg}元/天</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div style="margin-top:16px;text-align:center;font-size:12px;color:var(--gray-400)">
            ℹ️ 以上数据由AI引擎基于全网招聘信息聚合分析，仅供参考
          </div>
        </div>
      </div>
    `;

    // 绘制趋势折线图
    App.loadChartJS(() => {
      const ctx = document.getElementById('salaryTrendChart');
      if (!ctx) return;
      new Chart(ctx, {
        type: 'line',
        data: {
          labels: trend.national.labels,
          datasets: [{
            label: '全国平均日薪',
            data: trend.national.data,
            borderColor: '#3370F4',
            backgroundColor: 'rgba(51,112,244,0.08)',
            fill: true,
            tension: 0.4,
            pointRadius: 5,
            pointBackgroundColor: '#3370F4',
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: ctx => `${ctx.parsed.y} 元/天`,
              },
            },
          },
          scales: {
            y: { title: { display: true, text: '元/天' }, beginAtZero: false, min: 100 },
            x: { title: { display: true, text: '季度' } },
          },
        },
      });
    });
  },

  closeSalaryTrend() {
    const el = document.getElementById('salaryTrendModal');
    if (el) el.innerHTML = '';
  },

  sortRecommendations(sortType) {
    this.currentSort = sortType;
    const jobs = DB.student.recommendations;
    
    switch(sortType) {
      case 'match':
        jobs.sort((a, b) => b.match - a.match);
        break;
      case 'salary':
        jobs.sort((a, b) => {
          const parseSalary = (s) => parseInt(s.match(/(\d+)/)?.[1] || 0);
          return parseSalary(b.salary) - parseSalary(a.salary);
        });
        break;
      case 'date':
        jobs.sort((a, b) => new Date(b.postDate) - new Date(a.postDate));
        break;
    }
    
    App.refresh();
    App.toast(`已按${sortType === 'match' ? '匹配度' : sortType === 'salary' ? '薪资' : '发布时间'}排序`, 'info');
  },

  // ---- 筛选条件：展开/收起面板 ----
  toggleFilter() {
    this.filterOpen = !this.filterOpen;
    App.refresh();
  },

  // ---- 筛选条件：设置单个筛选值 ----
  _setFilter(key, value) {
    this.filterState[key] = value;
    App.refresh();
  },

  // ---- 筛选条件：重置全部 ----
  resetFilter() {
    this.filterState = { city: '', industry: '', minSalary: 0, minMatch: 0 };
    this.filterOpen = false;
    App.toast('筛选条件已重置', 'info');
    App.refresh();
  },

  saveDemand() {
    // 读取行业偏好
    const industries = [];
    document.querySelectorAll('#industryTags .tag-chip.selected').forEach(el => industries.push(el.textContent.trim()));
    
    // 读取岗位偏好（第二个tag-group）
    const positions = [];
    const positionTags = document.querySelectorAll('.card .tag-group')[1].querySelectorAll('.tag-chip.selected');
    positionTags.forEach(el => positions.push(el.textContent.trim()));
    
    // 读取城市偏好（第三个tag-group）
    const cities = [];
    const cityTags = document.querySelectorAll('.card .tag-group')[2].querySelectorAll('.tag-chip.selected');
    cityTags.forEach(el => cities.push(el.textContent.trim()));
    
    // 更新 DB 对象
    DB.student.model.demand.industries = industries;
    DB.student.model.demand.positions = positions;
    DB.student.model.demand.cities = cities;
    
    // 保存到 localStorage
    StudentPortal.saveToLocalStorage();
    
    App.toast('诉求已保存，学生基础模型已自动更新', 'success');
  },

  togglePrivacy(key, val) {
    DB.student.privacy[key] = val;
    StudentPortal.saveToLocalStorage();
    App.toast('权限设置已保存，下次匹配生效', 'success');
  },

  saveToLocalStorage() {
    const data = {
      privacy: DB.student.privacy,
      model: DB.student.model,
      applications: DB.student.applications,
      offers: DB.student.offers,
      applicationStats: DB.student.applicationStats,
    };
    localStorage.setItem('zhilian_student_data', JSON.stringify(data));
  },

  loadFromLocalStorage() {
    const saved = localStorage.getItem('zhilian_student_data');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.privacy) DB.student.privacy = data.privacy;
        if (data.model) DB.student.model = data.model;
        if (data.applications) DB.student.applications = data.applications;
        if (data.offers) DB.student.offers = data.offers;
        if (data.applicationStats) DB.student.applicationStats = data.applicationStats;
      } catch (e) {
        console.error('加载本地数据失败:', e);
      }
    }
  },
};
