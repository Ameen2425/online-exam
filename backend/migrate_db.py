import sqlite3
import os

db_path = 'instance/online_exam.db'
if os.path.exists(db_path):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    try:
        cursor.execute("ALTER TABLE questions ADD COLUMN examId INTEGER REFERENCES exams(id);")
        conn.commit()
        print("Successfully added 'examId' column to 'questions' table.")
    except sqlite3.OperationalError as e:
        if "duplicate column name" in str(e).lower():
            print("'examId' column already exists.")
        else:
            print(f"Error: {e}")
    conn.close()
else:
    print(f"Database not found at {db_path}")
