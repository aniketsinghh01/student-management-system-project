// server.js - application entry point
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/students',    require('./routes/studentRoutes'));
app.use('/api/departments', require('./routes/departmentRoutes'));
app.use('/api/courses',     require('./routes/courseRoutes'));
app.use('/api/subjects',    require('./routes/subjectRoutes'));
app.use('/api/attendance',  require('./routes/attendanceRoutes'));
app.use('/api/marks',       require('./routes/marksRoutes'));
app.use('/api/dashboard',   require('./routes/dashboardRoutes'));

app.use('/api', (req, res) => res.status(404).json({ success: false, message: 'API endpoint not found' }));
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Student Management System running on http://localhost:${PORT}`));
