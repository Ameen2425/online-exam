from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), default='student') # 'student' or 'admin'
    results = db.relationship('Result', backref='student', lazy=True)

class Question(db.Model):
    __tablename__ = 'questions'
    id = db.Column(db.Integer, primary_key=True)
    question = db.Column(db.Text, nullable=False)
    optionA = db.Column(db.String(255), nullable=False)
    optionB = db.Column(db.String(255), nullable=False)
    optionC = db.Column(db.String(255), nullable=False)
    optionD = db.Column(db.String(255), nullable=False)
    correctAnswer = db.Column(db.String(1), nullable=False) # A, B, C, or D
    difficulty = db.Column(db.String(20), nullable=False) # 'easy', 'medium', 'hard'
    examId = db.Column(db.Integer, db.ForeignKey('exams.id'), nullable=True) # Optional linking
    exam = db.relationship('Exam', backref='questions')

class Exam(db.Model):
    __tablename__ = 'exams'
    id = db.Column(db.Integer, primary_key=True)
    examTitle = db.Column(db.String(255), nullable=False)
    duration = db.Column(db.Integer, nullable=False) # in minutes
    createdBy = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    creator = db.relationship('User', backref='created_exams')
    results = db.relationship('Result', backref='exam_detail', lazy=True)

class Result(db.Model):
    __tablename__ = 'results'
    id = db.Column(db.Integer, primary_key=True)
    userId = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    examId = db.Column(db.Integer, db.ForeignKey('exams.id'), nullable=False)
    score = db.Column(db.Integer, nullable=False)
    totalQuestions = db.Column(db.Integer, nullable=False)
    date = db.Column(db.DateTime, default=datetime.utcnow)
