-- ============================================================
-- Student Management System - database schema and sample data
-- Run this file ONCE in MySQL Workbench (MySQL 8.0.16 or newer).
-- ============================================================
CREATE DATABASE IF NOT EXISTS student_mgmt_db;
USE student_mgmt_db;

CREATE TABLE IF NOT EXISTS departments (
  dept_id    INT AUTO_INCREMENT PRIMARY KEY,
  dept_name  VARCHAR(100) NOT NULL UNIQUE,
  hod_name   VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS courses (
  course_id    INT AUTO_INCREMENT PRIMARY KEY,
  course_code  VARCHAR(20)  NOT NULL UNIQUE,
  course_name  VARCHAR(100) NOT NULL,
  dept_id      INT NOT NULL,
  duration_sem TINYINT NOT NULL,
  CONSTRAINT fk_course_dept FOREIGN KEY (dept_id) REFERENCES departments(dept_id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS subjects (
  subject_id   INT AUTO_INCREMENT PRIMARY KEY,
  subject_code VARCHAR(20)  NOT NULL UNIQUE,
  subject_name VARCHAR(100) NOT NULL,
  course_id    INT NOT NULL,
  semester     TINYINT NOT NULL,
  CONSTRAINT fk_subject_course FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS students (
  student_id     INT AUTO_INCREMENT PRIMARY KEY,
  roll_no        VARCHAR(20)  NOT NULL UNIQUE,
  first_name     VARCHAR(50)  NOT NULL,
  last_name      VARCHAR(50),
  email          VARCHAR(100) NOT NULL UNIQUE,
  phone          VARCHAR(15),
  dob            DATE,
  gender         ENUM('Male','Female','Other'),
  address        VARCHAR(255),
  course_id      INT NOT NULL,
  semester       TINYINT NOT NULL,
  admission_date DATE,
  status         ENUM('Active','Inactive') DEFAULT 'Active',
  CONSTRAINT fk_student_course FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE RESTRICT,
  INDEX idx_student_course (course_id),
  INDEX idx_student_lname (last_name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS attendance (
  attendance_id INT AUTO_INCREMENT PRIMARY KEY,
  student_id    INT NOT NULL,
  subject_id    INT NOT NULL,
  att_date      DATE NOT NULL,
  status        ENUM('Present','Absent','Leave') NOT NULL,
  CONSTRAINT fk_att_student FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
  CONSTRAINT fk_att_subject FOREIGN KEY (subject_id) REFERENCES subjects(subject_id) ON DELETE RESTRICT,
  UNIQUE KEY uq_attendance (student_id, subject_id, att_date),
  INDEX idx_att_student (student_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS marks (
  mark_id        INT AUTO_INCREMENT PRIMARY KEY,
  student_id     INT NOT NULL,
  subject_id     INT NOT NULL,
  exam_type      ENUM('Internal','External') NOT NULL,
  max_marks      SMALLINT NOT NULL,
  marks_obtained DECIMAL(5,2) NOT NULL,
  CONSTRAINT fk_marks_student FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
  CONSTRAINT fk_marks_subject FOREIGN KEY (subject_id) REFERENCES subjects(subject_id) ON DELETE RESTRICT,
  CONSTRAINT chk_marks CHECK (marks_obtained >= 0 AND marks_obtained <= max_marks),
  UNIQUE KEY uq_marks (student_id, subject_id, exam_type),
  INDEX idx_marks_student (student_id)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Sample data (fictional names) so that every screen has content
-- ------------------------------------------------------------
INSERT INTO departments (dept_name, hod_name) VALUES
  ('Computer Applications', 'Dr. A. Kumar'),
  ('Management Studies', 'Dr. S. Mehra');

INSERT INTO courses (course_code, course_name, dept_id, duration_sem) VALUES
  ('BCA', 'Bachelor of Computer Applications', 1, 6),
  ('BBA', 'Bachelor of Business Administration', 2, 6);

INSERT INTO subjects (subject_code, subject_name, course_id, semester) VALUES
  ('BCA301', 'Data Structures', 1, 3),
  ('BCA501', 'Database Management System', 1, 5),
  ('BCA502', 'Java Programming', 1, 5),
  ('BCA503', 'Computer Networks', 1, 5),
  ('BBA101', 'Principles of Management', 2, 1),
  ('BBA301', 'Marketing Management', 2, 3);

INSERT INTO students (roll_no, first_name, last_name, email, phone, dob, gender, address, course_id, semester, admission_date, status) VALUES
  ('101', 'Rahul', 'Sharma', 'rahul.sharma@example.com', '9876543210', '2005-04-12', 'Male',   'Dwarka, New Delhi',   1, 5, '2024-08-01', 'Active'),
  ('102', 'Neha',  'Verma',  'neha.verma@example.com',   '9876543211', '2005-07-23', 'Female', 'Janakpuri, New Delhi', 1, 5, '2024-08-01', 'Active'),
  ('103', 'Amit',  'Singh',  'amit.singh@example.com',   '9876543212', '2006-01-15', 'Male',   'Uttam Nagar, New Delhi', 1, 3, '2025-08-01', 'Active'),
  ('104', 'Priya', 'Gupta',  'priya.gupta@example.com',  '9876543213', '2006-03-09', 'Female', 'Palam, New Delhi',    2, 3, '2025-08-01', 'Active'),
  ('105', 'Karan', 'Mehta',  'karan.mehta@example.com',  '9876543214', '2007-11-30', 'Male',   'Rohini, New Delhi',   2, 1, '2026-08-01', 'Active');

-- 10 days of sample attendance for every student in the subjects of his/her course and semester
INSERT INTO attendance (student_id, subject_id, att_date, status)
WITH RECURSIVE n AS (SELECT 0 AS i UNION ALL SELECT i + 1 FROM n WHERE i < 9)
SELECT s.student_id, sb.subject_id, DATE_ADD('2026-09-01', INTERVAL n.i DAY),
       IF((s.student_id + sb.subject_id + n.i) % 4 = 0, 'Absent', 'Present')
FROM students s
JOIN subjects sb ON sb.course_id = s.course_id AND sb.semester = s.semester
CROSS JOIN n;

-- Internal (max 30) and External (max 70) sample marks
INSERT INTO marks (student_id, subject_id, exam_type, max_marks, marks_obtained)
SELECT s.student_id, sb.subject_id, 'Internal', 30, 18 + (s.student_id * sb.subject_id) % 12
FROM students s JOIN subjects sb ON sb.course_id = s.course_id AND sb.semester = s.semester;
INSERT INTO marks (student_id, subject_id, exam_type, max_marks, marks_obtained)
SELECT s.student_id, sb.subject_id, 'External', 70, 35 + (s.student_id * 7 + sb.subject_id * 5) % 30
FROM students s JOIN subjects sb ON sb.course_id = s.course_id AND sb.semester = s.semester;
