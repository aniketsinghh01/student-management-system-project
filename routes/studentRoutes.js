const router = require('express').Router();
const c = require('../controllers/studentController');
const { validateStudent } = require('../middleware/validators');
router.get('/', c.list);
router.get('/:id', c.get);
router.post('/', validateStudent, c.create);
router.put('/:id', validateStudent, c.update);
router.delete('/:id', c.remove);
module.exports = router;
