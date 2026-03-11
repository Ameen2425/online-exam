import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { resultService, examService, questionService } from '../../services/api';
import { Users, FileText, CheckCircle, BarChart2, Plus, Trash2, Edit } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview'); // overview, questions, exams
    const [questions, setQuestions] = useState([]);
    const [exams, setExams] = useState([]);

    // Modal states
    const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
    const [isExamModalOpen, setIsExamModalOpen] = useState(false);
    const [editingQuestion, setEditingQuestion] = useState(null);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [statsRes, qRes, eRes] = await Promise.all([
                resultService.getStats(),
                questionService.getQuestions(),
                examService.getExams()
            ]);
            setStats(statsRes.data);
            setQuestions(qRes.data.questions);
            setExams(eRes.data.exams);
        } catch (error) {
            console.error("Failed to fetch admin data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddQuestion = () => {
        setEditingQuestion(null);
        setIsQuestionModalOpen(true);
    };

    const handleEditQuestion = (question) => {
        setEditingQuestion(question);
        setIsQuestionModalOpen(true);
    };

    const handleDeleteQuestion = async (id) => {
        if (window.confirm("Are you sure you want to delete this question?")) {
            try {
                await questionService.deleteQuestion(id);
                fetchDashboardData();
            } catch (error) {
                alert("Failed to delete question");
            }
        }
    };

    const handleSaveQuestion = async (questionData) => {
        try {
            if (editingQuestion) {
                await questionService.updateQuestion(editingQuestion.id, questionData);
            } else {
                await questionService.addQuestion(questionData);
            }
            setIsQuestionModalOpen(false);
            fetchDashboardData();
        } catch (error) {
            const errorMsg = error.response?.data?.message || "Failed to save question";
            alert(errorMsg);
        }
    };

    const handleCreateExam = () => {
        setIsExamModalOpen(true);
    };

    const handleDeleteExam = async (id) => {
        if (window.confirm("Are you sure you want to delete this exam?")) {
            try {
                await examService.deleteExam(id);
                fetchDashboardData();
            } catch (error) {
                alert("Failed to delete exam");
            }
        }
    };

    const handleSaveExam = async (examData) => {
        try {
            await examService.createExam(examData);
            setIsExamModalOpen(false);
            fetchDashboardData();
        } catch (error) {
            alert("Failed to create exam");
        }
    };

    if (loading || !stats) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    const chartData = [
        { name: 'Students', value: stats.totalStudents, fill: '#8b5cf6' },
        { name: 'Exams', value: stats.totalExams, fill: '#3b82f6' },
        { name: 'Questions', value: stats.totalQuestions, fill: '#10b981' },
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

            {/* Header */}
            <div className="mb-8 animate-fade-in flex flex-col md:flex-row md:items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Admin Control Center</h1>
                    <p className="text-slate-600 mt-1">Manage platform content and monitor performance.</p>
                </div>

                {/* Tabs */}
                <div className="mt-4 md:mt-0 flex space-x-2 bg-slate-200 p-1 rounded-lg">
                    {['overview', 'questions', 'exams'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-2 rounded-md font-medium text-sm transition-all ${activeTab === tab
                                ? 'bg-white text-slate-900 shadow-sm'
                                : 'text-slate-600 hover:text-slate-800'
                                }`}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
                <div className="space-y-8 animate-fade-in">
                    {/* Key Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <MetricCard icon={<Users className="text-indigo-500" />} title="Total Students" value={stats.totalStudents} />
                        <MetricCard icon={<FileText className="text-blue-500" />} title="Total Exams" value={stats.totalExams} />
                        <MetricCard icon={<CheckCircle className="text-emerald-500" />} title="Total Questions" value={stats.totalQuestions} />
                        <MetricCard icon={<BarChart2 className="text-amber-500" />} title="Avg. Score" value={`${stats.averageScore}%`} />
                    </div>

                    <div className="glass-card p-6 border-t-4 border-t-indigo-500 w-full h-96">
                        <h2 className="text-xl font-bold text-slate-800 mb-6">Platform Statistics</h2>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <RechartsTooltip cursor={{ fill: 'transparent' }} />
                                <Bar dataKey="value" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            {activeTab === 'questions' && (
                <QuestionsManager
                    questions={questions}
                    exams={exams}
                    onAdd={handleAddQuestion}
                    onEdit={handleEditQuestion}
                    onDelete={handleDeleteQuestion}
                />
            )}

            {activeTab === 'exams' && (
                <ExamsManager
                    exams={exams}
                    onCreate={handleCreateExam}
                    onDelete={handleDeleteExam}
                />
            )}

            {/* Modals */}
            <QuestionModal
                isOpen={isQuestionModalOpen}
                onClose={() => setIsQuestionModalOpen(false)}
                onSave={handleSaveQuestion}
                initialData={editingQuestion}
                exams={exams}
            />

            <ExamModal
                isOpen={isExamModalOpen}
                onClose={() => setIsExamModalOpen(false)}
                onSave={handleSaveExam}
            />

        </div>
    );
};

const MetricCard = ({ icon, title, value }) => (
    <div className="glass-card p-6 flex items-center space-x-4">
        <div className="p-3 bg-slate-50 rounded-xl shadow-inner">
            {React.cloneElement(icon, { className: 'w-8 h-8 ' + icon.props.className })}
        </div>
        <div>
            <p className="text-sm font-semibold text-slate-500 uppercase">{title}</p>
            <p className="text-3xl font-extrabold text-slate-900">{value}</p>
        </div>
    </div>
);

const QuestionsManager = ({ questions, exams, onAdd, onEdit, onDelete }) => (
    <div className="glass-card p-6 animate-fade-in">
        <div className="flex justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800">Question Bank Manager</h2>
            <button onClick={onAdd} className="btn-primary flex items-center text-sm py-1.5"><Plus className="w-4 h-4 mr-1" /> Add Question</button>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead className="bg-slate-50 border-y border-slate-200">
                    <tr>
                        <th className="p-4 font-semibold text-slate-600">Question</th>
                        <th className="p-4 font-semibold text-slate-600">Exam</th>
                        <th className="p-4 font-semibold text-slate-600">Difficulty</th>
                        <th className="p-4 font-semibold text-slate-600">Answer</th>
                        <th className="p-4 font-semibold text-slate-600">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {questions.map(q => {
                        const exam = exams.find(e => e.id === q.examId);
                        return (
                            <tr key={q.id} className="border-b border-slate-100 hover:bg-slate-50">
                                <td className="p-4 truncate max-w-xs" title={q.question}>{q.question}</td>
                                <td className="p-4">
                                    <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded">
                                        {exam ? exam.examTitle : 'Unlinked'}
                                    </span>
                                </td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 text-xs rounded-full font-medium ${q.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                                        q.difficulty === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                                        }`}>{q.difficulty}</span>
                                </td>
                                <td className="p-4 font-medium text-slate-700">Option {q.correctAnswer}</td>
                                <td className="p-4 flex space-x-2">
                                    <button onClick={() => onEdit(q)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Edit className="w-4 h-4" /></button>
                                    <button onClick={() => onDelete(q.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
                                </td>
                            </tr>
                        );
                    })}
                    {questions.length === 0 && <tr><td colSpan="5" className="p-6 text-center text-slate-500">No questions found.</td></tr>}
                </tbody>
            </table>
        </div>
    </div>
);

const ExamsManager = ({ exams, onCreate, onDelete }) => (
    <div className="glass-card p-6 animate-fade-in">
        <div className="flex justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800">Exams Manager</h2>
            <button onClick={onCreate} className="btn-primary flex items-center text-sm py-1.5"><Plus className="w-4 h-4 mr-1" /> Create Exam</button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {exams.map(e => (
                <div key={e.id} className="border border-slate-200 rounded-xl p-5 hover:border-primary-300 hover:shadow-md transition-all">
                    <h3 className="font-bold text-lg text-slate-800">{e.examTitle}</h3>
                    <p className="text-slate-500 text-sm mt-1 mb-4">{e.duration} Minutes</p>
                    <button onClick={() => onDelete(e.id)} className="text-red-500 text-sm font-medium hover:text-red-700 flex items-center">
                        <Trash2 className="w-4 h-4 mr-1" /> Delete
                    </button>
                </div>
            ))}
            {exams.length === 0 && <p className="col-span-3 text-center py-8 text-slate-500">No exams created yet.</p>}
        </div>
    </div>
);

const QuestionModal = ({ isOpen, onClose, onSave, initialData, exams }) => {
    const [formData, setFormData] = useState({
        question: '',
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        correctAnswer: 'A',
        difficulty: 'easy',
        examId: ''
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                ...initialData,
                examId: initialData.examId || ''
            });
        } else {
            setFormData({
                question: '',
                optionA: '',
                optionB: '',
                optionC: '',
                optionD: '',
                correctAnswer: 'A',
                difficulty: 'easy',
                examId: ''
            });
        }
    }, [initialData, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({
            ...formData,
            examId: formData.examId ? parseInt(formData.examId) : null
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
            <div className="glass-card max-w-2xl w-full p-8 relative max-h-[90vh] overflow-y-auto">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">{initialData ? 'Edit Question' : 'Add New Question'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Target Exam</label>
                        <select
                            required
                            className="input-field"
                            value={formData.examId}
                            onChange={(e) => setFormData({ ...formData, examId: e.target.value })}
                        >
                            <option value="">Select an Exam</option>
                            {exams.map(e => (
                                <option key={e.id} value={e.id}>{e.examTitle}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Question Text</label>
                        <textarea
                            required
                            className="input-field min-h-[100px]"
                            value={formData.question}
                            onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                        />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Option A</label>
                            <input
                                required
                                type="text"
                                className="input-field"
                                value={formData.optionA}
                                onChange={(e) => setFormData({ ...formData, optionA: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Option B</label>
                            <input
                                required
                                type="text"
                                className="input-field"
                                value={formData.optionB}
                                onChange={(e) => setFormData({ ...formData, optionB: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Option C</label>
                            <input
                                required
                                type="text"
                                className="input-field"
                                value={formData.optionC}
                                onChange={(e) => setFormData({ ...formData, optionC: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Option D</label>
                            <input
                                required
                                type="text"
                                className="input-field"
                                value={formData.optionD}
                                onChange={(e) => setFormData({ ...formData, optionD: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Correct Answer</label>
                            <select
                                className="input-field"
                                value={formData.correctAnswer}
                                onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                            >
                                <option value="A">Option A</option>
                                <option value="B">Option B</option>
                                <option value="C">Option C</option>
                                <option value="D">Option D</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Difficulty</label>
                            <select
                                className="input-field"
                                value={formData.difficulty}
                                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                            >
                                <option value="easy">Easy</option>
                                <option value="medium">Medium</option>
                                <option value="hard">Hard</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex justify-end space-x-3 mt-8">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-slate-600 font-medium hover:text-slate-800">Cancel</button>
                        <button type="submit" className="btn-primary px-8">Save Question</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const ExamModal = ({ isOpen, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        examTitle: '',
        duration: 30
    });

    useEffect(() => {
        setFormData({ examTitle: '', duration: 30 });
    }, [isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
            <div className="glass-card max-w-md w-full p-8 relative">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Create New Exam</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Exam Title</label>
                        <input
                            required
                            type="text"
                            placeholder="e.g. Mathematics Midterm"
                            className="input-field"
                            value={formData.examTitle}
                            onChange={(e) => setFormData({ ...formData, examTitle: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Duration (Minutes)</label>
                        <input
                            required
                            type="number"
                            min="1"
                            max="300"
                            className="input-field"
                            value={formData.duration}
                            onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                        />
                    </div>
                    <div className="flex justify-end space-x-3 mt-8">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-slate-600 font-medium hover:text-slate-800">Cancel</button>
                        <button type="submit" className="btn-primary px-8">Create Exam</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdminDashboard;
