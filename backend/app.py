import os
from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from werkzeug.security import generate_password_hash
from models import db, User
from routes.auth import auth_bp
from routes.questions import questions_bp
from routes.exams import exams_bp
from routes.results import results_bp

# Load env vars
load_dotenv()

app = Flask(__name__)
CORS(app)

app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'super-secret-key')
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///online_exam.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

with app.app_context():
    db.create_all()
    
    # Check if any admin exists, if not create a default one
    admin_user = User.query.filter_by(role='admin').first()
    if not admin_user:
        hashed_password = generate_password_hash('admin123', method='pbkdf2:sha256')
        default_admin = User(
            name='Administrator',
            email='admin@exam.com',
            password=hashed_password,
            role='admin'
        )
        db.session.add(default_admin)
        db.session.commit()
        print("Default admin user created: admin@exam.com / admin123")

app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(questions_bp, url_prefix='/api/questions')
app.register_blueprint(exams_bp, url_prefix='/api/exams')
app.register_blueprint(results_bp, url_prefix='/api/results')

@app.route('/')
def index():
    return jsonify({"message": "Welcome to AI Powered Adaptive Online Examination API"}), 200

if __name__ == '__main__':
    app.run(debug=True, port=5000)
