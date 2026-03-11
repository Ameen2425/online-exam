import React from 'react';
import { Link } from 'react-router-dom';
import { Brain, TrendingUp, Clock, ShieldCheck, ArrowRight } from 'lucide-react';

const Landing = () => {
    return (
        <div className="min-h-screen bg-slate-50 overflow-hidden">
            {/* Hero Section */}
            <section className="relative pt-20 pb-32 lg:pt-32 lg:pb-40">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-50 to-blue-50 -z-10" />

                {/* Background decorative elements */}
                <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3">
                    <div className="w-96 h-96 bg-primary-400/20 rounded-full blur-3xl" />
                </div>
                <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3">
                    <div className="w-96 h-96 bg-blue-400/20 rounded-full blur-3xl" />
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
                    <div className="inline-flex items-center space-x-2 bg-white/60 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium text-primary-600 mb-8 border border-primary-100 shadow-sm animate-fade-in">
                        <span className="flex h-2 w-2 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
                        </span>
                        <span>AI-Powered Adaptive Algorithms</span>
                    </div>

                    <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-8">
                        Next Generation <br className="hidden md:block" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-blue-600">
                            Online Examination
                        </span>
                    </h1>

                    <p className="mt-4 text-xl text-slate-600 max-w-3xl mx-auto mb-10">
                        A smart assessment platform that adapts to student capabilities in real-time,
                        providing fairer evaluations and deeper performance insights.
                    </p>

                    <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6">
                        <Link to="/register" className="btn-primary text-lg px-8 py-4 w-full sm:w-auto flex items-center justify-center space-x-2 shadow-xl shadow-primary-500/20">
                            <span>Get Started</span>
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                        <Link to="/login" className="btn-secondary text-lg px-8 py-4 w-full sm:w-auto">
                            Login to Account
                        </Link>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-24 bg-white relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-slate-900">Why Choose AdaptExam?</h2>
                        <p className="mt-4 text-lg text-slate-600">Built for modern educational institutions requiring robust assessment tools.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        <FeatureCard
                            icon={<Brain className="w-8 h-8 text-primary-500" />}
                            title="Adaptive Testing"
                            description="Question difficulty adjusts automatically based on previous answers, providing a tailored testing experience."
                        />
                        <FeatureCard
                            icon={<TrendingUp className="w-8 h-8 text-blue-500" />}
                            title="Detailed Analytics"
                            description="Comprehensive charts and insights on student performance and topic strengths."
                        />
                        <FeatureCard
                            icon={<Clock className="w-8 h-8 text-amber-500" />}
                            title="Timed Assessments"
                            description="Strictly timed exams with auto-submission ensuring precision and fairness."
                        />
                        <FeatureCard
                            icon={<ShieldCheck className="w-8 h-8 text-emerald-500" />}
                            title="Secure Platform"
                            description="Role-based access control and JWT authentication ensuring data security."
                        />
                    </div>
                </div>
            </section>
        </div>
    );
};

const FeatureCard = ({ icon, title, description }) => (
    <div className="glass-card p-8 hover:-translate-y-2 transition-transform duration-300">
        <div className="bg-slate-50 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
            {icon}
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
        <p className="text-slate-600 leading-relaxed">
            {description}
        </p>
    </div>
);

export default Landing;
