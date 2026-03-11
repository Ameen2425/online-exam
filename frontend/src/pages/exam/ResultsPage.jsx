import React, { useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Target, CheckCircle2, TrendingUp, ArrowLeft } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const ResultsPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const result = location.state?.result;

    useEffect(() => {
        if (!result) {
            navigate('/student');
        }
    }, [result, navigate]);

    if (!result) return null;

    const data = [
        { name: 'Correct', value: result.correctAnswers, color: '#22c55e' },
        { name: 'Incorrect', value: result.totalQuestions - result.correctAnswers, color: '#f43f5e' }
    ];

    const getPerformanceMessage = (score) => {
        if (score >= 90) return "Outstanding! You have a profound understanding of the material.";
        if (score >= 75) return "Great job! You are well above average.";
        if (score >= 50) return "Good effort. Reviewing a few topics will make you an expert.";
        return "Keep learning! Try reviewing the core material before your next attempt.";
    };

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">

            <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center p-4 bg-primary-100 rounded-full mb-4">
                    <Target className="w-12 h-12 text-primary-600" />
                </div>
                <h1 className="text-4xl font-extrabold text-slate-900 mb-2">Exam Completed!</h1>
                <p className="text-xl text-slate-600">Your results have been securely recorded.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">

                {/* Score Overview */}
                <div className="glass-card p-8 flex flex-col items-center justify-center text-center border-t-4 border-t-primary-500">
                    <h2 className="text-lg font-bold text-slate-500 uppercase tracking-widest mb-4">Final Score</h2>
                    <div className="relative flex items-center justify-center">
                        <svg className="w-48 h-48 transform -rotate-90">
                            <circle cx="96" cy="96" r="88" className="text-slate-100" strokeWidth="12" fill="none" stroke="currentColor"></circle>
                            <circle
                                cx="96" cy="96" r="88"
                                className={`transition-all duration-1000 ease-out ${result.score >= 80 ? 'text-primary-500' :
                                        result.score >= 50 ? 'text-amber-500' : 'text-red-500'
                                    }`}
                                strokeWidth="12" strokeDasharray="553" strokeDashoffset={553 - (553 * result.score) / 100}
                                strokeLinecap="round" fill="none" stroke="currentColor"
                            ></circle>
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-5xl font-extrabold text-slate-800">{result.score}%</span>
                        </div>
                    </div>

                    <div className="mt-6 flex items-center justify-center space-x-6 text-sm">
                        <div className="flex items-center space-x-2">
                            <span className="w-3 h-3 rounded-full bg-primary-500"></span>
                            <span className="text-slate-600 font-medium">{result.correctAnswers} Correct</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <span className="w-3 h-3 rounded-full bg-slate-200"></span>
                            <span className="text-slate-600 font-medium">{result.totalQuestions} Total</span>
                        </div>
                    </div>
                </div>

                {/* AI Summary / Chart */}
                <div className="glass-card p-8 flex flex-col">
                    <div className="flex items-center space-x-2 mb-6">
                        <TrendingUp className="w-6 h-6 text-indigo-500" />
                        <h2 className="text-xl font-bold text-slate-800">AI Performance Summary</h2>
                    </div>

                    <p className="text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-100 leading-relaxed italic border-l-4 border-l-indigo-400">
                        "{getPerformanceMessage(result.score)}"
                    </p>

                    <div className="flex-grow mt-6 max-h-48 relative -ml-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {data.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value) => [`${value} Questions`, '']}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

            </div>

            <div className="text-center">
                <Link to="/student" className="btn-secondary inline-flex items-center space-x-2 px-6 py-3">
                    <ArrowLeft className="w-5 h-5" />
                    <span>Return to Dashboard</span>
                </Link>
            </div>

        </div>
    );
};

export default ResultsPage;
