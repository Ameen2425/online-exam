import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export const authService = {
    login: (email, password) => api.post('/auth/login', { email, password }),
    register: (name, email, password, role) => api.post('/auth/register', { name, email, password, role }),
};

export const questionService = {
    getQuestions: () => api.get('/questions/'),
    addQuestion: (data) => api.post('/questions/', data),
    updateQuestion: (id, data) => api.put(`/questions/${id}`, data),
    deleteQuestion: (id) => api.delete(`/questions/${id}`),
};

export const examService = {
    getExams: () => api.get('/exams/'),
    createExam: (data) => api.post('/exams/', data),
    deleteExam: (id) => api.delete(`/exams/${id}`),
    getExamQuestions: (id) => api.get(`/exams/${id}/questions`),
};

export const resultService = {
    getResults: () => api.get('/results/'),
    submitExam: (examId, answers) => api.post('/results/submit', { examId, answers }),
    getStats: () => api.get('/results/stats'),
};

export default api;
