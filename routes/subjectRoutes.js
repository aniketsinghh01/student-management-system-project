const router = require('express').Router();
const c = require('../controllers/subjectController');
const { validateSubject } = require('../middleware/validators');
router.get('/', c.list);
router.get('/:id', c.get);
router.post('/', validateSubject, c.create);
router.put('/:id', validateSubject, c.update);
router.delete('/:id', c.remove);
module.exports = router;
