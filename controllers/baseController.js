// controllers/baseController.js - shared CRUD controller used by department, course and subject modules
module.exports = (model, label) => ({
  list: async (req, res, next) => {
    try { res.status(200).json({ success: true, data: await model.findAll(req.query) }); } catch (err) { next(err); }
  },
  get: async (req, res, next) => {
    try {
      const row = await model.findById(req.params.id);
      if (!row) return res.status(404).json({ success: false, message: `${label} not found` });
      res.status(200).json({ success: true, data: row });
    } catch (err) { next(err); }
  },
  create: async (req, res, next) => {
    try {
      const id = await model.create(req.body);
      res.status(201).json({ success: true, data: { id } });
    } catch (err) { next(err); }
  },
  update: async (req, res, next) => {
    try {
      if (!(await model.findById(req.params.id))) return res.status(404).json({ success: false, message: `${label} not found` });
      await model.update(req.params.id, req.body);
      res.status(200).json({ success: true, data: { id: Number(req.params.id) } });
    } catch (err) { next(err); }
  },
  remove: async (req, res, next) => {
    try {
      const n = await model.remove(req.params.id);
      if (!n) return res.status(404).json({ success: false, message: `${label} not found` });
      res.status(200).json({ success: true, data: { deleted: n } });
    } catch (err) { next(err); }
  }
});
