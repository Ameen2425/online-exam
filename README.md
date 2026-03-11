# AI Powered Adaptive Online Examination System

This is a modern, responsive, and adaptive online examination platform built with a high degree of visual design quality.

## Features Included
1. **Dynamic Adaptive Engine**: Automatically serves questions based on randomized difficulty buckets to emulate adaptive AI assessment.
2. **Gorgeous UI/UX**: Premium landing page, glassmorphism dashboards, smooth gradients, and micro-interactions natively built with TailwindCSS.
3. **Dashboards**: Separate capabilities and routing for Students and Administrators.
4. **Data Analytics**: Powerful charts using Recharts displaying average scores, past exams, and question history.
5. **Secure Core**: JWT authentication implemented natively with Flask and React.

## Pre-requisites
- **Python 3.10+**
- **Node.js v18+**

## How to Run Locally

### 1. Setup Backend (Flask)
1. Open a terminal and navigate to the project directory.
2. `cd backend`
3. Create a python virtual environment:
   ```bash
   python -m venv venv
   ```
4. Activate the virtual environment:
   - On Windows: `.\venv\Scripts\activate`
   - On Mac/Linux: `source venv/bin/activate`
5. Install python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
6. Start the development server:
   ```bash
   python app.py
   ```
*(The backend will run on http://127.0.0.1:5000 and auto-initialize the SQLite database)*

### 2. Setup Frontend (React + Vite)
1. Open a new terminal and navigate to the project directory.
2. `cd frontend`
3. Install the NPM packages:
   ```bash
   npm install
   ```
4. Run the frontend development server:
   ```bash
   npm run dev
   ```
5. Follow the link provided in the terminal (usually http://localhost:5173).

## Demo

Register an account on the `/register` page to see the test-taking experience. Administrator registration is now restricted; use the following credentials to log in as an Admin:

**Admin Credentials:**
- **Email:** `admin@exam.com`
- **Password:** `admin123`

> *Tip: Admins can view aggregated charts for all users, whereas students have their own personal progression analytics.*
