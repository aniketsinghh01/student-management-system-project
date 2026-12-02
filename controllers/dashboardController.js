// controllers/dashboardController.js
const Dashboard = require('../models/dashboardModel');
exports.summary = async (req, res, next) => {
  try { res.status(200).json({ success: true, data: await Dashboard.summary() }); } catch (err) { next(err); }
};
