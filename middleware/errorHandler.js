// middleware/errorHandler.js - one place that converts errors to JSON responses
module.exports = (err, req, res, next) => {
  if (err.code === 'ER_DUP_ENTRY')
    return res.status(409).json({ success: false, message: 'Duplicate entry: this value already exists (roll number, e-mail or code)' });
  if (err.code === 'ER_NO_REFERENCED_ROW_2')
    return res.status(400).json({ success: false, message: 'Invalid reference: the selected course, subject or student does not exist' });
  if (err.code === 'ER_ROW_IS_REFERENCED_2')
    return res.status(409).json({ success: false, message: 'Record is in use and cannot be deleted' });
  if (err.code === 'ER_CHECK_CONSTRAINT_VIOLATED')
    return res.status(400).json({ success: false, message: 'Marks must be between 0 and the maximum marks' });
  if (err.type === 'entity.parse.failed')
    return res.status(400).json({ success: false, message: 'Invalid JSON in request body' });
  console.error(err);
  res.status(500).json({ success: false, message: 'Server error' });
};
