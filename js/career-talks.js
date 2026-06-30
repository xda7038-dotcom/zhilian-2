// =============================================
// F11 宣讲会智能预约模块 CareerTalks
// =============================================

const CareerTalks = {
  talks: [],
  myBookings: [],
  currentFilter: 'recommended',

  init() {
    // Mock宣讲会数据
    this.talks = [
      { id: 'talk001', title: '字节跳动 2027届实习生招聘宣讲会', company: '字节跳动', companyLogo: '字', industry: '互联网', companyDesc: '全球领先的互联网科技公司', talkType: 'online', date: '2026-07-15', time: '14:00-16:00', location: '线上 · 腾讯会议', liveUrl: '', targetIndustries: ['互联网', '人工智能'], targetMajors: ['计算机科学', '软件工程', '数据科学'], positions: ['后端开发', '前端开发', '算法工程师', '产品经理'], matchScore: 92, matchReasons: ['你的意向行业包含"互联网"', '技能与岗位要求高度匹配', '有相关实习经历'], capacity: 500, bookedCount: 156, status: 'published', posterUrl: '' },
      { id: 'talk002', title: '腾讯 技术大咖分享暨实习生招聘', company: '腾讯', companyLogo: '腾', industry: '互联网', companyDesc: '领先的互联网综合服务提供商', talkType: 'online', date: '2026-07-18', time: '15:00-17:00', location: '线上 · 腾讯会议', liveUrl: '', targetIndustries: ['互联网', '游戏', '金融科技'], targetMajors: ['计算机科学', '软件工程', '数字媒体'], positions: ['数据分析', '后端开发', '游戏开发', '产品运营'], matchScore: 85, matchReasons: ['技能匹配度较高', '行业偏好吻合'], capacity: 300, bookedCount: 98, status: 'published', posterUrl: '' },
      { id: 'talk003', title: '华为 云计算与AI实习生招聘宣讲', company: '华为', companyLogo: '华', industry: '通信/IT', companyDesc: '全球领先的ICT基础设施提供商', talkType: 'offline', date: '2026-07-22', time: '14:30-17:00', location: '华东科技大学 · 计算机学院报告厅', liveUrl: '', targetIndustries: ['通信/IT', '人工智能', '云计算'], targetMajors: ['计算机科学', '通信工程', '软件工程'], positions: ['云计算开发', 'AI工程师', 'DevOps'], matchScore: 78, matchReasons: ['部分技能匹配', '城市偏好符合'], capacity: 200, bookedCount: 67, status: 'published', posterUrl: '' },
      { id: 'talk004', title: '美团 技术团队校园行 · 数据驱动业务', company: '美团', companyLogo: '美', industry: '互联网/本地生活', companyDesc: '中国领先的生活服务电商平台', talkType: 'online', date: '2026-07-25', time: '16:00-18:00', location: '线上 · Zoom', liveUrl: '', targetIndustries: ['互联网', '电商'], targetMajors: ['计算机科学', '数据科学', '软件工程'], positions: ['Java后端', '数据研发', '前端开发'], matchScore: 72, matchReasons: ['行业方向匹配'], capacity: 400, bookedCount: 45, status: 'published', posterUrl: '' },
    ];

    const saved = localStorage.getItem('zhilian_talk_bookings');
    if (saved) { try { this.myBookings = JSON.parse(saved); } catch(e) {} }
  },

  saveBookings() { localStorage.setItem('zhilian_talk_bookings', JSON.stringify(this.myBookings)); },

  bookTalk(talkId) {
    const talk = this.talks.find(t => t.id === talkId);
    if (!talk) return;

    if (this.myBookings.find(b => b.talkId === talkId)) {
      App.toast('你已经预约了该宣讲会', 'warning');
      return;
    }

    // 时间冲突检测
    const conflict = this.myBookings.find(b => {
      const bt = this.talks.find(t => t.id === b.talkId);
      return bt && bt.date === talk.date && bt.time === talk.time;
    });
    if (conflict) {
      const ct = this.talks.find(t => t.id === conflict.talkId);
      if (!confirm(`该时段已有预约：${ct?.title}\n确定还要预约吗？`)) return;
    }

    this.myBookings.push({
      id: Date.now(),
      talkId,
      bookedAt: new Date().toISOString(),
      status: 'booked',
      remindEnabled: true,
      remindBefore: 30,
      source: talk.matchScore >= 80 ? 'ai_recommend' : 'manual',
      aiMatchScore: talk.matchScore || 0,
    });
    this.saveBookings();
    App.toast('预约成功！已加入你的行程表', 'success');
    App.refresh();
  },

  cancelBooking(talkId) {
    if (!confirm('确定取消此宣讲会的预约吗？')) return;
    this.myBookings = this.myBookings.filter(b => b.talkId !== talkId);
    this.saveBookings();
    App.toast('已取消预约', 'info');
    App.refresh();
  },

  toggleReminder(talkId) {
    const booking = this.myBookings.find(b => b.talkId === talkId);
    if (booking) { booking.remindEnabled = !booking.remindEnabled; this.saveBookings(); App.refresh(); }
  },

  renderPage() {
    this.init();

    const bookedTalkIds = this.myBookings.filter(b => b.status !== 'cancelled').map(b => b.talkId);

    return `
    <div class="page-header">
      <div class="page-title">宣讲会预约</div>
      <div class="page-subtitle">AI根据你的意向智能推荐宣讲会，一键预约生成行程</div>
    </div>

    <!-- Tab切换 -->
    <div class="tab-switch" style="margin-bottom:20px">
      ${[
        { id: 'recommended', label: '🤖 AI推荐' },
        { id: 'all', label: '📋 全部宣讲会' },
        { id: 'bookings', label: `📅 我的预约 (${this.myBookings.length})` },
        { id: 'schedule', label: '🗓 行程表' },
      ].map(tab => `
        <button class="tab-switch-item ${this.currentFilter === tab.id ? 'active' : ''}"
                onclick="CareerTalks.currentFilter='${tab.id}';App.refresh()">${tab.label}</button>
      `).join('')}
    </div>

    ${this.currentFilter === 'recommended' ? this._renderRecommended() : ''}
    ${this.currentFilter === 'all' ? this._renderAll() : ''}
    ${this.currentFilter === 'bookings' ? this._renderBookings() : ''}
    ${this.currentFilter === 'schedule' ? this._renderSchedule() : ''}
    `;
  },

  _renderRecommended() {
    // AI推荐 = 按匹配度排序 + 只显示匹配度>=70的
    const recommended = [...this.talks]
      .filter(t => t.matchScore >= 70)
      .sort((a, b) => b.matchScore - a.matchScore);

    const bookedTalkIds = this.myBookings.map(b => b.talkId);

    return `
    <div class="ai-banner" style="margin-bottom:16px">
      <div class="ai-banner-icon">🤖</div>
      <div>
        <div class="ai-banner-title">AI根据你的意向行业和技能为你推荐 ${recommended.length} 场宣讲会</div>
        <div class="ai-banner-desc">综合行业偏好、技能匹配度和专业方向智能推荐</div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(380px,1fr));gap:16px">
      ${recommended.map(talk => {
        const booked = bookedTalkIds.includes(talk.id);
        return `
        <div class="card talk-card" style="position:relative">
          ${talk.matchScore >= 85 ? '<span class="ai-badge" style="position:absolute;top:-8px;right:12px">🤖 AI推荐</span>' : ''}
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
            <div class="company-logo" style="width:40px;height:40px;border-radius:10px;font-size:14px">${talk.companyLogo}</div>
            <div>
              <div style="font-weight:600;font-size:14px">${talk.company}</div>
              <div style="font-size:11px;color:var(--gray-400)">${talk.industry}</div>
            </div>
            <div style="margin-left:auto;text-align:center">
              <div style="font-weight:700;color:${talk.matchScore>=85?'#0DC963':'#3370F4'};font-size:18px">${talk.matchScore}%</div>
              <div style="font-size:10px;color:var(--gray-400)">匹配度</div>
            </div>
          </div>

          <div style="font-weight:700;font-size:15px;margin-bottom:8px">${talk.title}</div>

          <div style="display:grid;gap:6px;font-size:12px;color:var(--gray-500);margin-bottom:12px">
            <div>📅 ${talk.date} ⏰ ${talk.time}</div>
            <div>📍 ${talk.location}</div>
            <div>💼 ${talk.positions.join(' / ')}</div>
            <div style="font-size:11px;color:var(--pri-500)">🎯 ${talk.matchReasons.join(' · ')}</div>
          </div>

          <div style="display:flex;gap:8px">
            ${booked
              ? `<span class="btn btn-outline btn-sm" style="flex:1;text-align:center;cursor:default">✅ 已预约</span>`
              : `<button class="btn btn-primary btn-sm" style="flex:1" onclick="CareerTalks.bookTalk('${talk.id}')">📅 一键预约</button>`
            }
            <button class="btn btn-ghost btn-sm" onclick="CareerTalks._showTalkDetail('${talk.id}')">详情</button>
          </div>
        </div>`;
      }).join('')}
    </div>`;
  },

  _renderAll() {
    const bookedTalkIds = this.myBookings.map(b => b.talkId);
    return `
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(380px,1fr));gap:16px">
      ${this.talks.map(talk => {
        const booked = bookedTalkIds.includes(talk.id);
        return `
        <div class="card">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
            <div class="company-logo" style="width:40px;height:40px;border-radius:10px;font-size:14px">${talk.companyLogo}</div>
            <div>
              <div style="font-weight:600;font-size:14px">${talk.company}</div>
              <div style="font-size:11px;color:var(--gray-400)">${talk.talkType === 'online' ? '线上' : '线下'} · ${talk.date}</div>
            </div>
          </div>
          <div style="font-weight:700;font-size:15px;margin-bottom:6px">${talk.title}</div>
          <div style="font-size:12px;color:var(--gray-500);margin-bottom:12px">📅 ${talk.date} ⏰ ${talk.time} · ${talk.location}</div>
          <div style="display:flex;gap:8px">
            ${booked
              ? `<span class="badge badge-green">✅ 已预约</span>`
              : `<button class="btn btn-primary btn-sm" onclick="CareerTalks.bookTalk('${talk.id}')">📅 预约</button>`
            }
          </div>
        </div>`;
      }).join('')}
      ${this.talks.length === 0 ? '<div class="empty-state">暂无宣讲会</div>' : ''}
    </div>`;
  },

  _renderBookings() {
    return `
    <div style="display:grid;gap:12px">
      ${this.myBookings.map(b => {
        const talk = this.talks.find(t => t.id === b.talkId);
        if (!talk) return '';
        return `
        <div class="card" style="display:flex;justify-content:space-between;align-items:center">
          <div style="display:flex;align-items:center;gap:12px">
            <div class="company-logo" style="width:36px;height:36px;border-radius:8px;font-size:12px">${talk.companyLogo}</div>
            <div>
              <div style="font-weight:600;font-size:14px">${talk.title}</div>
              <div style="font-size:12px;color:var(--gray-400)">📅 ${talk.date} ⏰ ${talk.time}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:12px">
            <span class="badge badge-green">${b.source === 'ai_recommend' ? '🤖 AI推荐' : '手动预约'}</span>
            <button class="btn btn-ghost btn-sm" style="color:var(--danger)" onclick="CareerTalks.cancelBooking('${b.talkId}')">取消</button>
          </div>
        </div>`;
      }).join('')}
      ${this.myBookings.length === 0 ? '<div class="empty-state" style="padding:60px">📅 暂无预约<br><span style="font-size:12px;color:var(--gray-400)">去看看AI推荐的宣讲会吧</span></div>' : ''}
    </div>`;
  },

  _renderSchedule() {
    const bookingsWithTalks = this.myBookings
      .map(b => ({ ...b, talk: this.talks.find(t => t.id === b.talkId) }))
      .filter(b => b.talk)
      .sort((a, b) => a.talk.date.localeCompare(b.talk.date));

    // 按日期分组
    const grouped = {};
    bookingsWithTalks.forEach(b => {
      const date = b.talk.date;
      if (!grouped[date]) grouped[date] = [];
      grouped[date].push(b);
    });

    return `
    <div style="display:grid;gap:16px">
      ${Object.entries(grouped).map(([date, bookings]) => `
        <div class="card">
          <div style="font-weight:700;font-size:16px;margin-bottom:12px;color:var(--pri-500)">📅 ${date}</div>
          ${bookings.map(b => `
            <div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--gray-50)">
              <div style="width:4px;height:40px;background:${b.talk.matchScore >= 85 ? '#0DC963' : '#3370F4'};border-radius:2px"></div>
              <div class="company-logo" style="width:32px;height:32px;border-radius:8px;font-size:11px">${b.talk.companyLogo}</div>
              <div style="flex:1">
                <div style="font-weight:600;font-size:13px">${b.talk.title}</div>
                <div style="font-size:11px;color:var(--gray-400)">⏰ ${b.talk.time} · ${b.talk.location}</div>
              </div>
              <span class="badge ${b.talk.matchScore >= 85 ? 'badge-green' : 'badge-blue'}" style="font-size:11px">匹配${b.talk.matchScore || 0}%</span>
            </div>
          `).join('')}
        </div>
      `).join('')}
      ${Object.keys(grouped).length === 0 ? '<div class="empty-state" style="padding:60px">🗓 暂无行程<br><span style="font-size:12px;color:var(--gray-400)">预约宣讲会后将自动生成行程表</span></div>' : ''}
    </div>`;
  },

  _showTalkDetail(talkId) {
    const talk = this.talks.find(t => t.id === talkId);
    if (!talk) return;
    const booked = this.myBookings.find(b => b.talkId === talkId);
    const modalHTML = `
    <div class="login-overlay" style="display:flex;z-index:9999" onclick="if(event.target===this)this.remove()">
      <div class="login-box" style="max-width:560px;padding:28px" onclick="event.stopPropagation()">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
          <div style="display:flex;align-items:center;gap:10px">
            <div class="company-logo" style="width:40px;height:40px;border-radius:10px">${talk.companyLogo}</div>
            <div><div style="font-weight:700;font-size:18px">${talk.company}</div></div>
          </div>
          <button class="btn btn-ghost btn-sm" onclick="this.closest('.login-overlay').remove()">✕</button>
        </div>
        <div style="font-weight:700;font-size:16px;margin-bottom:12px">${talk.title}</div>
        <div style="display:grid;gap:8px;font-size:13px;color:var(--gray-600);margin-bottom:16px">
          <div>📅 ${talk.date} ⏰ ${talk.time}</div>
          <div>📍 ${talk.location}</div>
          <div>💼 招聘方向：${talk.positions.join(' / ')}</div>
          <div>👥 容量：${talk.bookedCount}/${talk.capacity} 人已预约</div>
          <div>🎯 面向专业：${talk.targetMajors.join(' / ')}</div>
          ${talk.matchScore ? `<div style="color:var(--pri-500)">🤖 AI匹配度：${talk.matchScore}% — ${talk.matchReasons.join(' · ')}</div>` : ''}
        </div>
        <div style="display:flex;gap:8px">
          ${booked
            ? `<span class="btn btn-outline" style="flex:1;text-align:center">✅ 已预约</span>`
            : `<button class="btn btn-primary" style="flex:1" onclick="CareerTalks.bookTalk('${talk.id}');this.closest('.login-overlay')?.remove()">📅 一键预约</button>`
          }
          <button class="btn btn-ghost" onclick="this.closest('.login-overlay').remove()">关闭</button>
        </div>
      </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
  }
};
