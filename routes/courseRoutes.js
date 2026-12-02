const router = require('express').Router();
const c = require('../controllers/courseController');
const { validateCourse } = require('../middleware/validators');
router.get('/', c.list);
router.get('/:id', c.get);
router.post('/', validateCourse, c.create);
router.put('/:id', validateCourse, c.update);
router.delete('/:id', c.remove);
module.exports = router;
