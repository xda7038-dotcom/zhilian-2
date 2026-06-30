// =============================================
// F7 三方协议签署模块 AgreementSigner
// =============================================

const AgreementSigner = {
  agreements: [],
  signatureData: null,

  init() {
    const saved = localStorage.getItem('zhilian_agreements');
    if (saved) { try { this.agreements = JSON.parse(saved); } catch(e) {} }
    // Mock数据
    if (this.agreements.length === 0 && DB.student.offers?.some(o => o.status === 'accepted')) {
      this.agreements.push({
        id: 'agr001', agreementNo: 'TPA-20260630-0001', offerId: 'offer001',
        company: '蚂蚁集团', companyLogo: '蚂', position: '算法工程师实习生',
        salaryInfo: { monthly: '7,700元/月' }, onboardDate: '2026-07-15',
        studentSigned: false, companySigned: false, schoolSigned: false,
        status: 'pending_student', createdAt: '2026-06-30',
        agreementContent: '三方就业协议\n\n甲方（用人单位）：蚂蚁集团\n乙方（学生）：张晓宇\n丙方（学校）：华东科技大学\n\n一、甲方同意录用乙方，岗位为算法工程师实习生。\n二、实习期自2026年7月15日至2026年10月15日。\n三、实习期间待遇：350元/天，提供五险一金、免费三餐、住房补贴。\n四、乙方应遵守甲方规章制度，按期到岗。\n五、丙方负责监督协调，保障实习质量。',
      });
    }
  },

  save() { localStorage.setItem('zhilian_agreements', JSON.stringify(this.agreements)); },

  renderPage() {
    this.init();

    if (this.agreements.length === 0) {
      return `
      <div class="card" style="text-align:center;padding:60px">
        <div style="font-size:48px;margin-bottom:16px">📝</div>
        <div style="font-weight:600;font-size:16px;margin-bottom:8px">暂无待签署的三方协议</div>
        <div style="color:var(--gray-400);font-size:13px">接受Offer后将自动生成三方协议</div>
      </div>`;
    }

    return this.agreements.map(agr => this._renderAgreementCard(agr)).join('<div style="margin-top:20px"></div>');
  },

  _renderAgreementCard(agr) {
    const allSigned = agr.studentSigned && agr.companySigned && agr.schoolSigned;
    const statusLabel = allSigned ? '已完成 ✅' :
      agr.status === 'pending_student' ? '待学生签署' :
      agr.status === 'pending_company' ? '待企业签署' : '待校方签署';
    const statusBadge = allSigned ? 'badge-green' : 'badge-amber';

    return `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <div>
          <div style="font-size:13px;color:var(--gray-400)">协议编号</div>
          <div style="font-weight:700">${agr.agreementNo}</div>
        </div>
        <span class="badge ${statusBadge}">${statusLabel}</span>
      </div>

      <!-- 签署流程图 -->
      <div style="display:flex;align-items:center;justify-content:center;gap:0;margin:24px 0">
        ${[
          { label: '学生', icon: '👨‍🎓', signed: agr.studentSigned, current: agr.status === 'pending_student' },
          { label: '企业', icon: '🏢', signed: agr.companySigned, current: agr.status === 'pending_company' },
          { label: '学校', icon: '🏫', signed: agr.schoolSigned, current: agr.status === 'pending_school' },
        ].map((step, i, arr) => `
          <div style="text-align:center;position:relative">
            <div style="width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:20px;
              background:${step.signed ? '#F0FDF4' : step.current ? 'var(--pri-50)' : 'var(--gray-50)'};
              border:2px solid ${step.signed ? '#0DC963' : step.current ? 'var(--pri-500)' : 'var(--gray-200)'}">
              ${step.icon}
            </div>
            <div style="font-size:11px;margin-top:4px;color:${step.signed ? '#0DC963' : step.current ? 'var(--pri-500)' : 'var(--gray-400')}">
              ${step.label}${step.signed ? ' ✅' : ''}
            </div>
            ${step.current ? '<div style="font-size:10px;color:var(--pri-500);font-weight:600">待签署</div>' : ''}
          </div>
          ${i < arr.length - 1 ? `<div style="flex:1;height:2px;margin:0 8px;background:${arr[i].signed && arr[i+1].signed ? '#0DC963' : 'var(--gray-200)'};margin-bottom:28px"></div>` : ''}
        `).join('')}
      </div>

      <!-- 协议信息 -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px;margin-bottom:16px;padding:12px;background:var(--gray-50);border-radius:8px">
        <div>🏢 企业：<strong>${agr.company}</strong></div>
        <div>💼 岗位：<strong>${agr.position}</strong></div>
        <div>💰 薪资：<strong>${agr.salaryInfo.monthly}</strong></div>
        <div>📅 入职：<strong>${agr.onboardDate}</strong></div>
      </div>

      <!-- 协议正文 -->
      <div style="max-height:200px;overflow-y:auto;padding:16px;background:var(--gray-50);border-radius:8px;margin-bottom:16px;font-size:13px;white-space:pre-line;color:var(--gray-700);border:1px solid var(--gray-100)">
        ${agr.agreementContent}
      </div>

      <!-- 操作区 -->
      ${!allSigned ? `
        <div style="margin-top:16px">
          ${!agr.studentSigned ? `
            <div style="margin-bottom:12px">
              <div style="font-weight:600;margin-bottom:8px">✍️ 电子签名</div>
              <canvas id="signaturePad" width="300" height="100" style="border:1px dashed var(--gray-300);border-radius:8px;cursor:crosshair;width:100%"></canvas>
              <div style="display:flex;gap:8px;margin-top:8px">
                <button class="btn btn-ghost btn-sm" onclick="AgreementSigner._clearSignature()">清空</button>
                <button class="btn btn-primary" onclick="AgreementSigner._signAgreement('${agr.id}')">✅ 确认签署</button>
              </div>
              <div style="font-size:11px;color:var(--gray-400);margin-top:4px">请在签名区手写签名，点击"确认签署"完成协议签署</div>
            </div>
          ` : ''}
          ${agr.studentSigned && !agr.companySigned ? `<div style="color:var(--gray-400);padding:20px;text-align:center">⏳ 等待企业方签署...</div>` : ''}
          ${agr.studentSigned && agr.companySigned && !agr.schoolSigned ? `<div style="color:var(--gray-400);padding:20px;text-align:center">⏳ 等待校方审核签署...</div>` : ''}
        </div>
      ` : `
        <div style="text-align:center;padding:16px;background:#F0FDF4;border-radius:8px">
          <div style="font-size:20px;margin-bottom:4px">🎉</div>
          <div style="font-weight:600;color:#2F855A">三方协议已完成签署</div>
          <button class="btn btn-outline btn-sm" style="margin-top:8px" onclick="App.toast('PDF下载功能开发中','info')">📥 下载协议PDF</button>
        </div>
      `}
    </div>`;
  },

  _clearSignature() {
    const canvas = document.getElementById('signaturePad');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    this.signatureData = null;
  },

  _signAgreement(id) {
    const agr = this.agreements.find(a => a.id === id);
    if (!agr) return;

    // 获取签名数据
    const canvas = document.getElementById('signaturePad');
    if (canvas) {
      this.signatureData = canvas.toDataURL();
      // 检查是否有签名内容
      const ctx = canvas.getContext('2d');
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const hasContent = Array.from(imageData).some((v, i) => i % 4 === 3 && v > 0);
      if (!hasContent) { App.toast('请先在签名区手写签名', 'warning'); return; }
    }

    if (!confirm('确认签署三方协议？签署后将具有法律效力。')) return;

    agr.studentSigned = true;
    agr.studentSignedAt = new Date().toISOString();
    agr.status = 'pending_company';
    this.save();
    App.toast('签署成功！等待企业方签署', 'success');
    App.refresh();
  }
};

// 初始化签名板
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    const canvas = document.getElementById('signaturePad');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let drawing = false;
    canvas.addEventListener('mousedown', e => { drawing = true; ctx.beginPath(); ctx.moveTo(e.offsetX, e.offsetY); });
    canvas.addEventListener('mousemove', e => { if (!drawing) return; ctx.lineTo(e.offsetX, e.offsetY); ctx.stroke(); });
    canvas.addEventListener('mouseup', () => { drawing = false; });
    canvas.addEventListener('mouseleave', () => { drawing = false; });
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
  }, 500);
});
