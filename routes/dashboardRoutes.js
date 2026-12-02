const router = require('express').Router();
router.get('/summary', require('../controllers/dashboardController').summary);
module.exports = router;
