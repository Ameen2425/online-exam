from flask import Blueprint, request, jsonify
from models import db, Exam, Question
from utils import token_required, admin_required

exams_bp = Blueprint('exams', __name__)

@exams_bp.route('/', methods=['GET'])
@token_required
def get_exams(current_user):
    exams = Exam.query.all()
    output = []
    for e in exams:
        exam_data = {
            'id': e.id,
            'examTitle': e.examTitle,
            'duration': e.duration,
            'createdBy': e.createdBy
        }
        output.append(exam_data)
    return jsonify({'exams': output}), 200

@exams_bp.route('/<int:id>', methods=['GET'])
@token_required
def get_exam(current_user, id):
    e = Exam.query.get_or_404(id)
    return jsonify({
        'id': e.id,
        'examTitle': e.examTitle,
        'duration': e.duration,
        'createdBy': e.createdBy
    }), 200

@exams_bp.route('/', methods=['POST'])
@token_required
@admin_required
def create_exam(current_user):
    data = request.get_json()
    
    if not data or not data.get('examTitle') or not data.get('duration'):
        return jsonify({'message': 'Missing required fields!'}), 400
        
    new_exam = Exam(
        examTitle=data['examTitle'],
        duration=data['duration'],
        createdBy=current_user.id
    )
    
    db.session.add(new_exam)
    db.session.commit()
    
    return jsonify({'message': 'Exam created successfully!', 'id': new_exam.id}), 201

@exams_bp.route('/<int:id>', methods=['DELETE'])
@token_required
@admin_required
def delete_exam(current_user, id):
    e = Exam.query.get_or_404(id)
    db.session.delete(e)
    db.session.commit()
    return jsonify({'message': 'Exam deleted successfully!'}), 200

@exams_bp.route('/<int:id>/questions', methods=['GET'])
@token_required
def get_exam_questions(current_user, id):
    # For adaptive exam, we return a pool of questions linked to this exam.
    questions = Question.query.filter_by(examId=id).all()
    output = []
    for q in questions:
        output.append({
            'id': q.id,
            'question': q.question,
            'optionA': q.optionA,
            'optionB': q.optionB,
            'optionC': q.optionC,
            'optionD': q.optionD,
            'difficulty': q.difficulty
        })
    return jsonify({'questions': output}), 200
