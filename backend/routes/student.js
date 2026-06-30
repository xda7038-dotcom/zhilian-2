const express = require('express');
const router  = express.Router();
const auth    = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// 所有学生路由必须为 student 角色

// ---- 已有基础端点 ----
router.get('/profile',           auth, roleCheck('student'), (req, res) => res.json({ code: 0, data: { id: req.user.id } }));
router.get('/recommendations',   auth, roleCheck('student'), (req, res) => res.json({ code: 0, data: [] }));
router.post('/demand',           auth, roleCheck('student'), (req, res) => res.json({ code: 0, data: { updated: true } }));
router.patch('/salary-demand',   auth, roleCheck('student'), (req, res) => res.json({ code: 0, data: { updated: true } }));
router.patch('/privacy',         auth, roleCheck('student'), (req, res) => res.json({ code: 0, data: { updated: true } }));
router.get('/data-access-logs',  auth, roleCheck('student'), (req, res) => res.json({ code: 0, data: [] }));

// ---- F5 投递记录（升级） ----
// POST   投递岗位
router.post('/applications', auth, roleCheck('student'), (req, res) => {
  res.json({ code: 0, data: { applicationId: `app_${Date.now()}`, status: 'delivered' } });
});
// GET    投递列表（支持筛选: ?status=&company=&from=&to=&sort=）
router.get('/applications', auth, roleCheck('student'), (req, res) => {
  res.json({ code: 0, data: { list: [], total: 0, stats: {} } });
});
// GET    投递统计
router.get('/applications/stats', auth, roleCheck('student'), (req, res) => {
  res.json({ code: 0, data: { total: 0, delivered: 0, viewed: 0, screening: 0, interviewing: 0, offered: 0, rejected: 0 } });
});
// GET    投递详情
router.get('/applications/:id', auth, roleCheck('student'), (req, res) => {
  res.json({ code: 40401, data: null, message: '投递记录不存在' });
});
// POST   撤回投递
router.post('/applications/:id/withdraw', auth, roleCheck('student'), (req, res) => {
  res.json({ code: 0, data: { withdrawn: true } });
});

// ---- F6 Offer管理 ----
// GET    Offer列表
router.get('/offers', auth, roleCheck('student'), (req, res) => {
  res.json({ code: 0, data: [] });
});
// GET    Offer详情
router.get('/offers/:id', auth, roleCheck('student'), (req, res) => {
  res.json({ code: 40401, data: null, message: 'Offer不存在' });
});
// POST   接受Offer
router.post('/offers/:id/accept', auth, roleCheck('student'), (req, res) => {
  res.json({ code: 0, data: { accepted: true, nextStep: 'agreement' } });
});
// POST   拒绝Offer
router.post('/offers/:id/decline', auth, roleCheck('student'), (req, res) => {
  res.json({ code: 0, data: { declined: true } });
});
// POST   对比Offer
router.post('/offers/compare', auth, roleCheck('student'), (req, res) => {
  res.json({ code: 0, data: [] });
});

// ---- F1 简历上传解析（预留）----
// TODO: 阶段二实现

// ---- F8 就业测评（预留）----
// TODO: 阶段三实现

// ---- F10 AI模拟面试（预留）----
// TODO: 阶段四实现

// ---- F11 宣讲会（预留）----
// TODO: 阶段五实现

module.exports = router;