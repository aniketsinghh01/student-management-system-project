const router = require('express').Router();
const c = require('../controllers/marksController');
const { validateMarks } = require('../middleware/validators');
router.get('/', c.list);                           // ?student_id=1
router.get('/result/:studentId', c.result);
router.post('/', validateMarks, c.save);
router.delete('/:id', c.remove);
module.exports = router;
