const router = require('express').Router();
const c = require('../controllers/departmentController');
const { validateDepartment } = require('../middleware/validators');
router.get('/', c.list);
router.get('/:id', c.get);
router.post('/', validateDepartment, c.create);
router.put('/:id', validateDepartment, c.update);
router.delete('/:id', c.remove);
module.exports = router;
