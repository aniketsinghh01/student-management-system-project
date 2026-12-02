# Student Management System

A full-stack web application for managing student records, courses, departments, subjects, marks and attendance. Built as the BCA 5th Semester Summer Training Project at Trinity Institute of Professional Studies (affiliated to GGSIPU).

## Tech Stack

| Layer    | Technology                  |
| -------- | --------------------------- |
| Frontend | HTML, CSS, JavaScript       |
| Backend  | Node.js, Express.js         |
| Database | MySQL (mysql2 driver)       |
| Pattern  | MVC (Model-View-Controller) |

## Features

- **Dashboard**: totals of students, courses, departments and subjects, active students by course, and a count of students below 75% attendance, with quick links
- **Student management**: add, edit and delete students, with search (name, roll no, e-mail), filters (course, semester, status), sorting and pagination
- **Department, course and subject management**: add, edit and delete records
- **Attendance**: mark attendance by course, semester, subject and date, with a "Mark all Present" option, plus a per-student summary showing attendance percentage and eligible/shortage status
- **Marks and result**: enter marks by subject and exam type, and view a result sheet with total, percentage, grade and pass/fail
- Clean MVC structure with separate routes, controllers and models
- Environment-based configuration using `.env`

## Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Students
![Students](screenshots/students.png)

### Add Student
![Add Student](screenshots/add-student.png)

### Departments
![Departments](screenshots/departments.png)

### Courses
![Courses](screenshots/courses.png)

### Subjects
![Subjects](screenshots/subjects.png)

### Attendance
![Attendance](screenshots/attendance.png)

### Enter Marks
![Enter Marks](screenshots/enter-marks.png)

### Marks and Result Sheet
![Result Sheet](screenshots/result-sheet.png)

## Project Structure

```
student-management-system-project/
├── config/          # Database and app configuration
├── controllers/     # Request handling and business logic
├── database/        # schema.sql (database tables)
├── middleware/      # Custom Express middleware
├── models/          # Database queries and models
├── public/          # Frontend (HTML, CSS, JS)
├── routes/          # attendance, course, dashboard, department,
│                    # marks, student and subject routes
├── screenshots/     # Images used in this README
├── utils/           # Helper functions
├── .env.example     # Sample environment variables
├── package.json     # Dependencies and scripts
└── server.js        # Application entry point
```

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- [MySQL](https://www.mysql.com/) v8 or later
- Git

## Installation and Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/aniketsinghh01/student-management-system-project.git
   cd student-management-system-project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up the database**

   Create the database:
   ```bash
   mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS student_mgmt_db;"
   ```
   Import the schema:
   ```bash
   mysql -u root -p student_mgmt_db < database/schema.sql
   ```
   (You can also import `database/schema.sql` using MySQL Workbench.)

4. **Configure environment variables**

   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   On Windows Command Prompt, use `copy .env.example .env`.

   Then open `.env` and set your own MySQL password:
   ```
   PORT=3000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=student_mgmt_db
   ```

5. **Run the application**
   ```bash
   npm start
   ```
   For development with auto-restart on file changes:
   ```bash
   npm run dev
   ```

6. Open your browser and go to **http://localhost:3000**

## Scripts

| Command       | Description                                   |
| ------------- | --------------------------------------------- |
| `npm start`   | Starts the server with `node server.js`       |
| `npm run dev` | Starts the server in watch mode (auto-reload) |

## Author

**Aniket Singh**

## License

This project was developed for academic purposes.
