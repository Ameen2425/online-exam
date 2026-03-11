import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { examService, resultService } from '../../services/api';
import { Play, CheckCircle, Clock, Award, BrainCircuit } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const StudentDashboard = () => {
    const { user } = useContext(AuthContext);
    const [exams, setExams] = useState([]);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [examsRes, resultsRes] = await Promise.all([
                    examService.getExams(),
                    resultService.getResults()
                ]);
                setExams(examsRes.data.exams);
                setResults(resultsRes.data.results);
            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    // Determine completed vs available exams
    const completedExamIds = new Set(results.map(r => r.examId));
    const availableExams = exams.filter(e => !completedExamIds.has(e.id));
    const completedExams = exams.filter(e => completedExamIds.has(e.id));

    // Chart Data preparation
    const chartData = results.map((r, i) => ({
        name: `Exam ${i + 1}`,
        score: r.score,
        date: new Date(r.date).toLocaleDateString()
    })).reverse(); // Past to present

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="mb-10 animate-fade-in">
                <h1 className="text-3xl font-bold text-slate-900">Welcome, {user.name.split(' ')[0]} 👋</h1>
                <p className="text-slate-600 mt-1">Here is an overview of your adaptive learning progress.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Main Content Area */}
                <div className="lg:col-span-2 space-y-8">

                    {/* Available Exams */}
                    <section className="glass-card p-6 border-t-4 border-t-primary-500">
                        <div className="flex items-center space-x-2 mb-6">
                            <BrainCircuit className="w-6 h-6 text-primary-500" />
                            <h2 className="text-xl font-bold text-slate-800">Available Exams</h2>
                        </div>

                        {availableExams.length === 0 ? (
                            <p className="text-slate-500 text-center py-6 bg-slate-50 rounded-lg border border-dashed border-slate-300">You're all caught up! No exams available right now.</p>
                        ) : (
                            <div className="grid gap-4">
                                {availableExams.map(exam => (
                                    <div key={exam.id} className="bg-white border text-center sm:text-left sm:flex sm:justify-between items-center border-slate-200 p-5 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                                        <div>
                                            <h3 className="font-bold text-lg text-slate-800">{exam.examTitle}</h3>
                                            <div className="flex items-center space-x-2 text-sm text-slate-500 mt-1 justify-center sm:justify-start">
                                                <Clock className="w-4 h-4" />
                                                <span>{exam.duration} minutes</span>
                                            </div>
                                        </div>
                                        <Link to={`/student/exam/${exam.id}`} className="mt-4 sm:mt-0 btn-primary flex items-center space-x-2">
                                            <span>Start Exam</span>
                                            <Play className="w-4 h-4" />
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Performance Chart */}
                    <section className="glass-card p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-slate-800">Performance Over Time</h2>
                        </div>
                        <div className="h-72 w-full">
                            {results.length < 2 ? (
                                <div className="h-full flex items-center justify-center text-slate-400">
                                    <p>Complete at least 2 exams to see performance trends.</p>
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={chartData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis dataKey="name" stroke="#64748b" />
                                        <YAxis stroke="#64748b" domain={[0, 100]} />
                                        <Tooltip
                                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="score"
                                            stroke="#22c55e"
                                            strokeWidth={3}
                                            dot={{ r: 6, fill: '#22c55e', strokeWidth: 2, stroke: '#fff' }}
                                            activeDot={{ r: 8 }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </section>

                </div>

                {/* Sidebar */}
                <div className="space-y-8">

                    <div className="glass-card p-6 bg-gradient-to-br from-indigo-50 to-blue-50">
                        <div className="flex items-center space-x-3 mb-4">
                            <Award className="w-8 h-8 text-indigo-500" />
                            <div>
                                <h3 className="text-slate-500 text-sm font-semibold uppercase tracking-wider">Average Score</h3>
                                <p className="text-3xl font-extrabold text-slate-900">
                                    {results.length > 0
                                        ? Math.round(results.reduce((acc, curr) => acc + curr.score, 0) / results.length)
                                        : 0}%
                                </p>
                            </div>
                        </div>
                        <p className="text-sm text-slate-600">Based on {results.length} completed exams.</p>
                    </div>

                    <section className="glass-card p-6">
                        <div className="flex items-center space-x-2 mb-6">
                            <CheckCircle className="w-6 h-6 text-slate-700" />
                            <h2 className="text-xl font-bold text-slate-800">Recent Results</h2>
                        </div>

                        {results.length === 0 ? (
                            <p className="text-slate-500 text-center py-6">No exam history yet.</p>
                        ) : (
                            <div className="space-y-4">
                                {results.slice(0, 5).map(result => {
                                    const exam = exams.find(e => e.id === result.examId);
                                    return (
                                        <div key={result.id} className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-100">
                                            <div>
                                                <p className="font-semibold text-slate-800">
                                                    {exam ? exam.examTitle : `Exam ${result.examId}`}
                                                </p>
                                                <p className="text-xs text-slate-500">{new Date(result.date).toLocaleDateString()}</p>
                                            </div>
                                            <div className="text-right">
                                                <span className={`inline-flex items-center justify-center px-2 py-1 rounded font-bold text-sm ${result.score >= 80 ? 'bg-green-100 text-green-700' :
                                                        result.score >= 50 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                                                    }`}>
                                                    {result.score}%
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                        {results.length > 5 && (
                            <Link to="/student/results" className="block text-center mt-4 text-primary-600 font-medium hover:text-primary-700 text-sm">
                                View All Results
                            </Link>
                        )}
                    </section>

                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
