import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examService, resultService } from '../../services/api';
import { Clock, CheckCircle, AlertCircle, Send, ChevronRight } from 'lucide-react';

const ExamInterface = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [exam, setExam] = useState(null);
    const [questionsPool, setQuestionsPool] = useState({ easy: [], medium: [], hard: [] });
    const [currentQuestion, setCurrentQuestion] = useState(null);
    const [currentDifficulty, setCurrentDifficulty] = useState('medium');

    const [answers, setAnswers] = useState([]); // [{questionId, selectedAnswer}]
    const [timeLeft, setTimeLeft] = useState(0);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [selectedOption, setSelectedOption] = useState('');

    useEffect(() => {
        const fetchExamData = async () => {
            try {
                const [examRes, questionsRes] = await Promise.all([
                    examService.getExams(), // Get all and find
                    examService.getExamQuestions(id)
                ]);

                const currentExam = examRes.data.exams.find(e => e.id === parseInt(id));
                if (!currentExam) {
                    navigate('/student');
                    return;
                }

                setExam(currentExam);
                setTimeLeft(currentExam.duration * 60); // minutes to seconds

                // Group questions by difficulty
                const grouped = { easy: [], medium: [], hard: [] };
                questionsRes.data.questions.forEach(q => {
                    if (grouped[q.difficulty]) grouped[q.difficulty].push(q);
                });

                // Shuffle arrays for randomness
                Object.keys(grouped).forEach(k => grouped[k].sort(() => 0.5 - Math.random()));

                setQuestionsPool(grouped);

                // Pick first question (medium if available, else whatever)
                let startingQ = null;
                if (grouped.medium.length > 0) startingQ = grouped.medium.pop();
                else if (grouped.easy.length > 0) startingQ = grouped.easy.pop();
                else if (grouped.hard.length > 0) startingQ = grouped.hard.pop();

                setCurrentQuestion(startingQ);
            } catch (error) {
                console.error("Failed to load exam", error);
            } finally {
                setLoading(false);
            }
        };

        fetchExamData();
    }, [id, navigate]);

    // Timer effect
    useEffect(() => {
        if (loading || timeLeft <= 0 || submitting) return;

        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    handleSubmitExam();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [loading, timeLeft, submitting]);

    // Anti-Cheating Logic
    useEffect(() => {
        if (loading || submitting || !exam) return;

        const handleCheating = () => {
            alert("Warning: Tab switch detected! The exam will be submitted automatically to prevent cheating.");
            handleSubmitExam();
        };

        window.addEventListener('blur', handleCheating);
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                handleCheating();
            }
        });

        return () => {
            window.removeEventListener('blur', handleCheating);
            document.removeEventListener('visibilitychange', handleCheating);
        };
    }, [loading, submitting, exam]);

    const handleNextQuestion = () => {
        if (!selectedOption) return;

        // Save answer
        const currentAnswer = {
            questionId: currentQuestion.id,
            selectedAnswer: selectedOption,
            difficulty: currentDifficulty // to track and check correctness logic (assumed backend checks truth)
        };

        const newAnswers = [...answers, currentAnswer];
        setAnswers(newAnswers);

        setSelectedOption('');

        const nextDiffOptions = ['easy', 'medium', 'hard'];
        let nextDifficulty = nextDiffOptions[Math.floor(Math.random() * nextDiffOptions.length)];

        let nextQ = null;
        if (questionsPool[nextDifficulty].length > 0) {
            nextQ = questionsPool[nextDifficulty].pop();
            setCurrentDifficulty(nextDifficulty);
        } else {
            // Find any available
            for (const diff of nextDiffOptions) {
                if (questionsPool[diff].length > 0) {
                    nextQ = questionsPool[diff].pop();
                    setCurrentDifficulty(diff);
                    break;
                }
            }
        }

        setQuestionsPool({ ...questionsPool });

        if (nextQ) {
            setCurrentQuestion(nextQ);
        } else {
            // Out of questions
            handleSubmitExam(newAnswers);
        }
    };

    const handleSubmitExam = async (finalAnswers = answers) => {
        if (submitting) return; // Prevent double submission
        setSubmitting(true);
        try {
            const res = await resultService.submitExam(exam.id, finalAnswers);
            // Navigate to results page representing this specific score
            navigate('/student/results', { state: { result: res.data } });
        } catch (error) {
            console.error("Submission failed", error);
            setSubmitting(false);
        }
    };

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div></div>;
    if (!exam || !currentQuestion) return <div className="min-h-screen flex items-center justify-center text-slate-500">No questions available for this exam.</div>;

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

            {/* Header bar */}
            <div className="glass-card p-4 mb-6 flex justify-between items-center sticky top-20 z-10 border-t-4 border-t-primary-500">
                <div>
                    <h1 className="text-xl font-bold text-slate-800">{exam.examTitle}</h1>
                    <p className="text-sm text-slate-500 font-medium tracking-wide uppercase">Question {answers.length + 1}</p>
                </div>

                <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-bold ${timeLeft < 60 ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-700'
                    }`}>
                    <Clock className="w-5 h-5" />
                    <span>{formatTime(timeLeft)}</span>
                </div>
            </div>

            {/* Question Card */}
            <div className="glass-card p-8 min-h-[400px] flex flex-col animate-fade-in relative overflow-hidden">
                <div className={`absolute top-0 right-0 px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-bl-lg ${currentDifficulty === 'easy' ? 'bg-green-100 text-green-700' :
                    currentDifficulty === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                    }`}>
                    {currentDifficulty} Level
                </div>

                <h2 className="text-2xl font-semibold text-slate-900 mb-8 mt-4 leading-relaxed">
                    {currentQuestion.question}
                </h2>

                <div className="space-y-4 flex-grow">
                    {['A', 'B', 'C', 'D'].map(opt => (
                        <button
                            key={opt}
                            onClick={() => setSelectedOption(opt)}
                            className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${selectedOption === opt
                                ? 'border-primary-500 bg-primary-50 pl-6 shadow-sm ring-1 ring-primary-500'
                                : 'border-slate-200 hover:border-primary-300 hover:bg-slate-50'
                                }`}
                        >
                            <div className="flex items-center space-x-4">
                                <span className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${selectedOption === opt ? 'bg-primary-500 text-white' : 'bg-slate-200 text-slate-600'
                                    }`}>
                                    {opt}
                                </span>
                                <span className={`text-lg ${selectedOption === opt ? 'text-primary-800 font-medium' : 'text-slate-700'}`}>
                                    {currentQuestion[`option${opt}`]}
                                </span>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Controls */}
            <div className="mt-8 flex justify-between items-center">
                <div className="text-slate-500 text-sm">
                    Auto-submits when time expires.
                </div>

                {/* Next or Submit based on pool */}
                <button
                    onClick={handleNextQuestion}
                    disabled={!selectedOption || submitting}
                    className={`btn-primary px-8 py-3 flex items-center space-x-2 shadow-lg ${!selectedOption ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    {submitting ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                        <>
                            <span>Next Question</span>
                            <ChevronRight className="w-5 h-5" />
                        </>
                    )}
                </button>
            </div>

        </div>
    );
};

export default ExamInterface;
