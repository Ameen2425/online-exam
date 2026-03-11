from flask import Blueprint, request, jsonify
from models import db, Result, Question
from utils import token_required

results_bp = Blueprint('results', __name__)

@results_bp.route('/', methods=['GET'])
@token_required
def get_results(current_user):
    if current_user.role == 'admin':
        results = Result.query.all()
    else:
        results = Result.query.filter_by(userId=current_user.id).all()
        
    output = []
    for r in results:
        result_data = {
            'id': r.id,
            'userId': r.userId,
            'examId': r.examId,
            'score': r.score,
            'totalQuestions': r.totalQuestions,
            'date': r.date.isoformat()
        }
        output.append(result_data)
        
    return jsonify({'results': output}), 200

@results_bp.route('/submit', methods=['POST'])
@token_required
def submit_exam(current_user):
    data = request.get_json()
    
    if not data or not data.get('examId') or 'answers' not in data:
        return jsonify({'message': 'Missing examId or answers!'}), 400
        
    answers = data['answers'] # List of dicts: {'questionId': 1, 'selectedAnswer': 'A'}
    
    correct_count = 0
    total_questions = len(answers)
    
    for ans in answers:
        q = Question.query.get(ans['questionId'])
        if q and q.correctAnswer == ans.get('selectedAnswer'):
            correct_count += 1
            
    # Calculate score percentage or just raw count
    score_percentage = int((correct_count / total_questions) * 100) if total_questions > 0 else 0
            
    new_result = Result(
        userId=current_user.id,
        examId=data['examId'],
        score=score_percentage,
        totalQuestions=total_questions
    )
    
    db.session.add(new_result)
    db.session.commit()
    
    return jsonify({
        'message': 'Exam submitted successfully!',
        'score': score_percentage,
        'correctAnswers': correct_count,
        'totalQuestions': total_questions
    }), 200

@results_bp.route('/stats', methods=['GET'])
@token_required
def get_stats(current_user):
    if current_user.role != 'admin':
        return jsonify({'message': 'Admin privileges required!'}), 403
        
    from models import User, Exam
    
    total_students = User.query.filter_by(role='student').count()
    total_exams = Exam.query.count()
    total_questions = Question.query.count()
    
    results = Result.query.all()
    average_score = sum(r.score for r in results) / len(results) if results else 0
    
    return jsonify({
        'totalStudents': total_students,
        'totalExams': total_exams,
        'totalQuestions': total_questions,
        'averageScore': int(average_score)
    }), 200
