from flask import Blueprint, request, jsonify
from models import db, Question
from utils import token_required, admin_required

questions_bp = Blueprint('questions', __name__)

@questions_bp.route('/', methods=['GET'])
@token_required
def get_questions(current_user):
    questions = Question.query.all()
    output = []
    for q in questions:
        question_data = {
            'id': q.id,
            'question': q.question,
            'optionA': q.optionA,
            'optionB': q.optionB,
            'optionC': q.optionC,
            'optionD': q.optionD,
            'correctAnswer': q.correctAnswer,
            'difficulty': q.difficulty,
            'examId': q.examId
        }
        output.append(question_data)
    return jsonify({'questions': output}), 200

@questions_bp.route('/<int:id>', methods=['GET'])
@token_required
def get_question(current_user, id):
    q = Question.query.get_or_404(id)
    return jsonify({
        'id': q.id,
        'question': q.question,
        'optionA': q.optionA,
        'optionB': q.optionB,
        'optionC': q.optionC,
        'optionD': q.optionD,
        'correctAnswer': q.correctAnswer,
        'difficulty': q.difficulty
    }), 200

@questions_bp.route('/', methods=['POST'])
@token_required
@admin_required
def add_question(current_user):
    data = request.get_json()
    
    required_fields = ['question', 'optionA', 'optionB', 'optionC', 'optionD', 'correctAnswer', 'difficulty']
    if not all(field in data for field in required_fields):
        return jsonify({'message': 'Missing required fields!'}), 400
        
    new_question = Question(
        question=data['question'],
        optionA=data['optionA'],
        optionB=data['optionB'],
        optionC=data['optionC'],
        optionD=data['optionD'],
        correctAnswer=data['correctAnswer'],
        difficulty=data['difficulty'],
        examId=data.get('examId')
    )
    
    db.session.add(new_question)
    db.session.commit()
    
    return jsonify({'message': 'Question added successfully!'}), 201

@questions_bp.route('/<int:id>', methods=['PUT'])
@token_required
@admin_required
def update_question(current_user, id):
    q = Question.query.get_or_404(id)
    data = request.get_json()
    
    if 'question' in data: q.question = data['question']
    if 'optionA' in data: q.optionA = data['optionA']
    if 'optionB' in data: q.optionB = data['optionB']
    if 'optionC' in data: q.optionC = data['optionC']
    if 'optionD' in data: q.optionD = data['optionD']
    if 'correctAnswer' in data: q.correctAnswer = data['correctAnswer']
    if 'difficulty' in data: q.difficulty = data['difficulty']
    if 'examId' in data: q.examId = data['examId']
        
    db.session.commit()
    return jsonify({'message': 'Question updated successfully!'}), 200

@questions_bp.route('/<int:id>', methods=['DELETE'])
@token_required
@admin_required
def delete_question(current_user, id):
    q = Question.query.get_or_404(id)
    db.session.delete(q)
    db.session.commit()
    return jsonify({'message': 'Question deleted successfully!'}), 200
