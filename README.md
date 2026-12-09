# 📚 Bookwise - School Library Management System

A full-stack web application for managing a school library, built with the **MERN stack** (MongoDB, Express, React, Node.js).

Students can search books, track due dates and reserve books. Librarians can manage the catalogue, issue and return books, collect fines and view reports.

---

## ✨ Features

### 👩‍🎓 For Students
- Sign up and log in securely
- Search books by title, author or ISBN, and filter by category
- See how many copies are available on the shelf
- View borrowed books, due dates and fines
- Reserve a book when all copies are borrowed, and see your place in the queue

### 👨‍🏫 For Librarians
- Add, edit and delete books
- Issue books to students and receive returns
- Automatic late fines (Rs. 10 per day)
- Manage the reservation queue
- Reports: monthly loans, most borrowed books, copies by category

### 📏 Library Rules
- Loan period: **14 days**
- Maximum **3 books** per student at a time
- Students with overdue books or unpaid fines over Rs. 100 cannot borrow
- Reserved books are held for **3 days** when they come back

All rules can be changed in `backend/config/rules.js`.

---

## 🛠️ Tech Stack

| Part | Technologies |
|------|--------------|
| **Frontend** | React, Vite, React Router, Framer Motion, Axios, Lucide Icons |
| **Backend** | Node.js, Express 5, Mongoose |
| **Database** | MongoDB Atlas |
| **Security** | JWT authentication, bcrypt password hashing, role-based access |

---

## 📁 Project Structure

```
school-library/
├── backend/          # Express API
│   ├── config/       # Database connection and library rules
│   ├── middleware/   # Auth and error handling
│   ├── models/       # User, Book, Loan, Reservation
│   ├── routes/       # API endpoints
│   ├── utils/        # Fine and reservation helpers
│   ├── seed.js       # Sample data
│   └── server.js     # App entry point
└── frontend/         # React app
    └── src/
        ├── components/
        ├── context/
        └── pages/
            ├── student/
            └── librarian/
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (LTS version 22 or newer)
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) account

### 1. Clone the repository
```bash
git clone https://github.com/ChariV7/school-library-mern.git
cd school-library-mern
```

### 2. Set up the backend
```bash
cd backend
npm install
```

Create a `.env` file in the `backend` folder (see `.env.example`):
```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
LIBRARIAN_CODE=your_secret_librarian_code
CLIENT_URL=http://localhost:5173
```

Add sample data (optional) and start the server:
```bash
npm run seed
npm run dev
```

### 3. Set up the frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## 🔑 Sample Logins

After running `npm run seed`:

| Role | Email | Password |
|------|-------|----------|
| Librarian | librarian@school.lk | library123 |
| Student | nimal@school.lk | student123 |

---

## 📡 API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Create an account |
| POST | `/api/auth/login` | Public | Log in |
| GET | `/api/books` | Logged in | Search books |
| POST | `/api/books` | Librarian | Add a book |
| POST | `/api/loans/issue` | Librarian | Issue a book |
| POST | `/api/loans/:id/return` | Librarian | Return a book |
| GET | `/api/loans/my` | Student | My loans and fines |
| POST | `/api/reservations` | Student | Reserve a book |
| GET | `/api/reports/summary` | Librarian | Library reports |

---

## 👤 Author

**Charitha**
- GitHub: [@ChariV7](https://github.com/ChariV7)

---

⭐ If you found this project useful, please give it a star!