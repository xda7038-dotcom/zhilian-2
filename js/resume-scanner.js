// =============================================
// F1 简历扫描上传解析模块 ResumeScanner
// =============================================

const ResumeScanner = {
  uploadState: { file: null, status: 'idle', progress: 0 },
  parsedData: null,
  parseRecords: [],

  // 初始化加载历史解析记录
  init() {
    const saved = localStorage.getItem('zhilian_resume_parse_records');
    if (saved) {
      try { this.parseRecords = JSON.parse(saved); } catch(e) {}
    }
  },

  saveRecords() {
    localStorage.setItem('zhilian_resume_parse_records', JSON.stringify(this.parseRecords));
  },

  // 渲染上传区域
  renderUploadZone(containerId) {
    return `
    <div class="resume-upload-zone" id="${containerId}"
         ondragover="event.preventDefault();this.classList.add('dragover')"
         ondragleave="this.classList.remove('dragover')"
         ondrop="ResumeScanner.handleDrop(event);this.classList.remove('dragover')">
      <input type="file" id="resumeFileInput" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
             style="display:none" onchange="ResumeScanner.handleFileSelect(event)">
      <div class="resume-upload-icon">📄</div>
      <div class="resume-upload-hint">
        <strong>点击上传或拖拽简历文件到此处</strong>
        <span style="font-size:11px;color:var(--gray-400)">支持 PDF / Word / 图片，大小不超过 10MB</span>
      </div>
      <button class="btn btn-primary" style="margin-top:12px"
              onclick="document.getElementById('resumeFileInput').click()">📁 选择文件</button>
    </div>`;
  },

  // 处理拖拽
  handleDrop(e) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) this.processFile(file);
  },

  // 处理文件选择
  handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) this.processFile(file);
  },

  // 验证并处理文件
  processFile(file) {
    const allowedTypes = ['application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg', 'image/png'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(pdf|doc|docx|jpg|jpeg|png)$/i)) {
      App.toast('不支持的文件格式，请上传 PDF/Word/图片文件', 'error');
      return;
    }
    if (file.size > maxSize) {
      App.toast('文件过大，请上传小于 10MB 的文件', 'error');
      return;
    }

    this.uploadState = { file, status: 'uploading', progress: 0 };
    this.simulateParse(file);
  },

  // 模拟解析流程（Mock模式）
  async simulateParse(file) {
    const steps = [
      { label: '上传文件...', pct: 20 },
      { label: '提取文本内容...', pct: 40 },
      { label: 'AI 结构化分析中...', pct: 70 },
      { label: '生成解析结果...', pct: 90 },
      { label: '解析完成', pct: 100 },
    ];

    this.uploadState.status = 'uploading';
    App.refresh();

    for (const step of steps) {
      this.uploadState.progress = step.pct;
      this.uploadState.status = step.pct >= 100 ? 'completed' : 'parsing';
      await new Promise(r => setTimeout(r, 400 + Math.random() * 600));
    }

    // 模拟AI解析结果
    this.parsedData = {
      basicInfo: { name: '张晓宇', email: 'zhangxy@example.com', phone: '138****6789', city: '上海' },
      education: [{ school: '华东科技大学', major: '计算机科学', degree: '本科', startYear: 2023, endYear: 2027, gpa: 3.8 }],
      skills: [
        { name: 'Python', level: '熟练', category: '后端', confidence: 0.95 },
        { name: 'Java', level: '熟练', category: '后端', confidence: 0.90 },
        { name: 'MySQL', level: '熟练', category: '数据库', confidence: 0.92 },
        { name: 'React', level: '了解', category: '前端', confidence: 0.78 },
        { name: '机器学习', level: '了解', category: 'AI', confidence: 0.75 },
        { name: '数据分析', level: '熟练', category: '数据', confidence: 0.88 },
      ],
      internships: [
        { company: '某科技公司', position: '后端开发实习生', startDate: '2025-07', endDate: '2025-09', description: '参与公司核心系统的后端开发，使用Python Flask框架开发RESTful API接口，修复了12个系统缺陷。' },
      ],
      projects: [
        { name: '校园二手交易平台', role: '后端负责人', startDate: '2025-10', endDate: '2025-12', description: '设计并实现了一个校园二手交易系统，支持用户认证、商品发布、搜索和交易功能。', techStack: ['Python', 'Flask', 'MySQL', 'Docker'] },
      ],
      certificates: [{ name: 'CET-6', date: '2025-06', issuer: '教育部' }],
      languages: [{ name: '英语', level: 'CET-6', score: '520' }],
    };

    // 保存解析记录
    const record = {
      id: Date.now(),
      fileName: file.name,
      fileType: file.name.split('.').pop(),
      uploadDate: new Date().toISOString().slice(0, 10),
      parseStatus: 'completed',
      confidence: 0.89,
      parsedData: this.parsedData,
    };
    this.parseRecords.unshift(record);
    if (this.parseRecords.length > 10) this.parseRecords.pop();
    this.saveRecords();

    App.toast('简历解析完成！请预览并确认信息', 'success');
    App.refresh();
  },

  // 渲染解析进度
  renderProgress() {
    return `
    <div class="parse-progress">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
        <div style="font-size:20px">${this.uploadState.status === 'completed' ? '✅' : '⏳'}</div>
        <div>
          <div style="font-weight:600">${this.uploadState.status === 'completed' ? '解析完成' : '正在解析简历...'}</div>
          <div style="font-size:12px;color:var(--gray-400)">${this.uploadState.file?.name}</div>
        </div>
      </div>
      <div class="progress-bar" style="height:6px;border-radius:3px;background:var(--gray-100)">
        <div class="progress-fill" style="width:${this.uploadState.progress}%;background:var(--pri-500);transition:width .4s"></div>
      </div>
      <div style="text-align:right;font-size:12px;color:var(--gray-400);margin-top:4px">${this.uploadState.progress}%</div>
    </div>`;
  },

  // 渲染解析数据预览
  renderDataPreview() {
    if (!this.parsedData) return '';
    const d = this.parsedData;
    const confidenceColor = v => v >= 0.9 ? 'green' : v >= 0.7 ? 'amber' : 'red';

    return `
    <div class="card" style="margin-top:16px">
      <div class="card-header">
        <div class="card-title">📋 解析结果预览</div>
        <div style="display:flex;gap:8px">
          <span class="badge badge-green">整体置信度 ${(this.parseRecords[0]?.confidence * 100 || 89).toFixed(0)}%</span>
          <button class="btn btn-primary btn-sm" onclick="ResumeScanner.confirmFill()">✅ 确认并填充到档案</button>
          <button class="btn btn-ghost btn-sm" onclick="ResumeScanner.parsedData=null;App.refresh()">重新上传</button>
        </div>
      </div>

      <div style="display:grid;gap:16px;margin-top:12px">
        <!-- 基本信息 -->
        <div class="card" style="background:var(--gray-50)">
          <div style="font-weight:600;margin-bottom:8px">👤 基本信息</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;font-size:13px">
            ${Object.entries(d.basicInfo).map(([k, v]) => `
              <div><span style="color:var(--gray-400)">${k === 'name' ? '姓名' : k === 'email' ? '邮箱' : k === 'phone' ? '电话' : k === 'city' ? '城市' : k}:</span> ${v}</div>
            `).join('')}
          </div>
        </div>

        <!-- 教育背景 -->
        <div class="card" style="background:var(--gray-50)">
          <div style="font-weight:600;margin-bottom:8px">🎓 教育背景</div>
          ${d.education.map(e => `
            <div style="font-size:13px;padding:6px 0;border-bottom:1px solid var(--gray-100)">
              ${e.school} · ${e.major} · ${e.degree} · ${e.startYear}-${e.endYear} · GPA ${e.gpa}
            </div>
          `).join('')}
        </div>

        <!-- 技能标签 -->
        <div class="card" style="background:var(--gray-50)">
          <div style="font-weight:600;margin-bottom:8px">🏷️ 识别技能 (${d.skills.length}项)</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            ${d.skills.map(s => `
              <span class="badge badge-${confidenceColor(s.confidence)}" style="font-size:12px" title="置信度: ${(s.confidence * 100).toFixed(0)}%">
                ${s.name} · ${s.level}
              </span>
            `).join('')}
          </div>
        </div>

        <!-- 实习经历 -->
        <div class="card" style="background:var(--gray-50)">
          <div style="font-weight:600;margin-bottom:8px">💼 实习经历</div>
          ${d.internships.map(e => `
            <div style="font-size:13px;padding:6px 0;border-bottom:1px solid var(--gray-100)">
              <strong>${e.company}</strong> · ${e.position} · ${e.startDate}-${e.endDate}
              <div style="color:var(--gray-500);margin-top:4px">${e.description}</div>
            </div>
          `).join('')}
        </div>

        <!-- 项目经历 -->
        <div class="card" style="background:var(--gray-50)">
          <div style="font-weight:600;margin-bottom:8px">📁 项目经历</div>
          ${d.projects.map(p => `
            <div style="font-size:13px;padding:6px 0;border-bottom:1px solid var(--gray-100)">
              <strong>${p.name}</strong> · ${p.role} · ${p.startDate}-${p.endDate}
              <div style="color:var(--gray-500);margin-top:4px">${p.description}</div>
              <div style="display:flex;gap:4px;margin-top:4px">${(p.techStack || []).map(t => `<span class="badge badge-blue" style="font-size:10px">${t}</span>`).join('')}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>`;
  },

  // 确认填充到档案
  confirmFill() {
    if (!this.parsedData) return;
    // 更新 DB.student 数据
    const d = this.parsedData;
    if (d.basicInfo?.city) DB.student.city = d.basicInfo.city;
    if (d.skills?.length) {
      DB.student.model.skills = d.skills.map(s => ({ name: s.name, level: s.level === '精通' ? 90 : s.level === '熟练' ? 75 : 55 }));
    }
    StudentPortal.saveToLocalStorage();
    App.toast('简历信息已填充到档案！', 'success');
    this.parsedData = null;
    App.refresh();
  },

  // 渲染历史解析记录
  renderHistory() {
    if (this.parseRecords.length === 0) return '';
    return `
    <div class="card" style="margin-top:16px">
      <div class="card-header"><div class="card-title">📚 历史解析记录</div></div>
      <table>
        <thead><tr><th>文件名</th><th>类型</th><th>上传日期</th><th>状态</th><th>置信度</th></tr></thead>
        <tbody>
          ${this.parseRecords.map(r => `
            <tr>
              <td>${r.fileName}</td>
              <td>${r.fileType?.toUpperCase()}</td>
              <td style="font-size:12px;color:var(--gray-500)">${r.uploadDate}</td>
              <td><span class="badge badge-green">已完成</span></td>
              <td>${(r.confidence * 100).toFixed(0)}%</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>`;
  }
};
