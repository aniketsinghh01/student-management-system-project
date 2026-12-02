const router = require('express').Router();
const c = require('../controllers/attendanceController');
const { validateAttendance } = require('../middleware/validators');
router.get('/', c.byClass);                        // ?subject_id=1&date=2026-09-01
router.get('/summary/:studentId', c.summary);
router.post('/', validateAttendance, c.save);
module.exports = router;
