
import React, { useState, useCallback, useMemo } from 'react';
import { HashRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import type { User, UserRole, StudentResult, QuestionRecord } from './types';
import { UserRole as RoleEnum, Stream } from './types';
import StudentDashboard from './components/StudentDashboard';
import TeacherDashboard from './components/TeacherDashboard';
import PublicResultsPage from './components/PublicResultsPage';
import { TEACHER_SECRET_CODE, SECTION_HEAD_SECRET_CODE } from './constants';
import { LanguageProvider, useLanguage } from './context/LanguageContext';

const LanguageSwitcher = () => {
    const { language, setLanguage } = useLanguage();

    const buttonStyle = (lang: string) =>
        `px-3 py-1 text-sm font-medium rounded-md transition-colors ${
            language === lang
                ? 'bg-sky-600 text-white'
                : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'
        }`;

    return (
        <div className="absolute top-4 right-4 flex space-x-2 z-20">
            <button onClick={() => setLanguage('en')} className={buttonStyle('en')}>English</button>
            <button onClick={() => setLanguage('si')} className={buttonStyle('si')}>සිංහල</button>
        </div>
    );
};

const DecorativePanel = () => (
    <div className="hidden lg:flex w-1/2 bg-sky-600 items-center justify-center p-12 text-white relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-sky-500 rounded-full opacity-50"></div>
        <div className="absolute -bottom-24 -right-12 w-96 h-96 bg-sky-500 rounded-full opacity-40"></div>
        <div className="z-10 text-center">
            <img src="https://up.yimg.com/ib/th/id/OIP.fxW7AA2Q86zaBFAIWxZ-3AHaHa?pid=Api&rs=1&c=1&qlt=95&w=111&h=111" alt="Community Logo" className="w-40 h-40 mx-auto mb-6 rounded-full border-4 border-white shadow-lg" />
            <h1 className="text-4xl font-extrabold mb-4">Damso Science Community</h1>
            <p className="text-xl text-sky-200">Your All-in-One A-Level Science Platform</p>
        </div>
    </div>
);

const Login: React.FC<{
    onLogin: (user: User) => void;
    onSignUp: (newUser: Omit<User, 'id' | 'profilePicture'>) => User | null;
    allUsers: User[];
}> = ({ onLogin, onSignUp, allUsers }) => {
    const { t } = useLanguage();
    const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [username, setUsername] = useState('');
    const [indexNumber, setIndexNumber] = useState('');
    const [role, setRole] = useState<UserRole>(RoleEnum.STUDENT);
    const [secretCode, setSecretCode] = useState('');
    const [error, setError] = useState('');

    const handleLogin = () => {
        setError('');
        if (!identifier || !password) {
            setError(t('login.error.fillAllFields'));
            return;
        }
        const foundUser = allUsers.find(u => 
            ((u.role === RoleEnum.TEACHER && u.username === identifier) || 
             (u.role === RoleEnum.SECTION_HEAD && u.username === identifier) ||
             (u.role === RoleEnum.STUDENT && u.indexNumber === identifier))
            && u.password === password
        );

        if (foundUser) {
            onLogin(foundUser);
        } else {
            setError(t('login.error.invalidCredentials'));
        }
    };
    
    const handleSignUp = () => {
        setError('');
        if (!fullName || !password || (role === RoleEnum.STUDENT && !indexNumber) || ((role === RoleEnum.TEACHER || role === RoleEnum.SECTION_HEAD) && !username)) {
            setError(t('login.error.fillAllFields'));
            return;
        }
        if (role === RoleEnum.TEACHER) {
            if (secretCode !== TEACHER_SECRET_CODE) {
                setError(t('login.error.invalidTeacherCode'));
                return;
            }
        }
        if (role === RoleEnum.SECTION_HEAD) {
            if (secretCode !== SECTION_HEAD_SECRET_CODE) {
                 setError(t('login.error.invalidSectionHeadCode'));
                return;
            }
        }
        
        const newUser = onSignUp({
            name: fullName,
            username: role !== RoleEnum.STUDENT ? username : '',
            indexNumber: role === RoleEnum.STUDENT ? indexNumber : undefined,
            password,
            role
        });

        if (newUser) {
            onLogin(newUser);
        } else {
            setError(t('login.error.userExists'));
        }
    };
    
    const loginForm = (
        <div className="w-full max-w-sm mx-auto">
            <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-6 text-center">{t('login.title')}</h2>
            <div className="space-y-4">
                <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={t('login.identifierPlaceholder')}
                    className="w-full px-4 py-3 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                    placeholder={t('login.passwordPlaceholder')}
                    className="w-full px-4 py-3 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                 {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                <button onClick={handleLogin} className="w-full px-4 py-3 bg-sky-600 text-white font-bold rounded-lg shadow-md hover:bg-sky-700 transition-colors">
                    {t('login.button')}
                </button>
                 <div className="text-center text-sm mt-4">
                    <Link to="/public-results" className="font-semibold text-sky-600 dark:text-sky-400 hover:underline">
                        {t('public_leaderboard.link')}
                    </Link>
                </div>
                <p className="text-center text-sm text-slate-600 dark:text-slate-400 mt-2">
                    {t('login.signupPrompt')}{' '}
                    <button onClick={() => { setAuthMode('signup'); setError('') }} className="font-semibold text-sky-600 dark:text-sky-400 hover:underline">
                        {t('login.signUp')}
                    </button>
                </p>
            </div>
        </div>
    );

    const signupForm = (
        <div className="w-full max-w-sm mx-auto">
            <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-6 text-center">{t('signup.title')}</h2>
            <div className="space-y-4">
                 <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t('signup.fullNamePlaceholder')}
                    required
                    className="w-full px-4 py-3 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                
                 <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-300">{t('signup.accountType')}</label>
                     <div className="relative" x-data="{ open: false }">
                        <select
                            value={role}
                            onChange={(e) => setRole(e.target.value as UserRole)}
                            className="w-full px-4 py-3 appearance-none bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                        >
                            <option value={RoleEnum.STUDENT}>{t('role.student')}</option>
                            <option value={RoleEnum.TEACHER}>{t('role.teacher')}</option>
                            <option value={RoleEnum.SECTION_HEAD}>{t('role.section-head')}</option>
                        </select>
                     </div>
                </div>

                {role === RoleEnum.STUDENT && (
                     <input
                        type="text"
                        value={indexNumber}
                        onChange={(e) => setIndexNumber(e.target.value)}
                        placeholder={t('signup.indexNumberPlaceholder')}
                        required
                        className="w-full px-4 py-3 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                )}

                {(role === RoleEnum.TEACHER || role === RoleEnum.SECTION_HEAD) && (
                    <>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder={t('login.usernamePlaceholder')}
                            required
                            className="w-full px-4 py-3 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                        />
                        <input
                            type="password"
                            value={secretCode}
                            onChange={(e) => setSecretCode(e.target.value)}
                            placeholder={role === RoleEnum.TEACHER ? t('signup.teacherCodePlaceholder') : t('signup.sectionHeadCodePlaceholder')}
                            required
                            className="w-full px-4 py-3 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                        />
                    </>
                )}
                
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('login.passwordPlaceholder')}
                    required
                    className="w-full px-4 py-3 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />

                 {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                <button onClick={handleSignUp} onKeyPress={(e) => e.key === 'Enter' && handleSignUp()} className="w-full px-4 py-3 bg-sky-600 text-white font-bold rounded-lg shadow-md hover:bg-sky-700 transition-colors">
                    {t('login.signUp')}
                </button>
                 <p className="text-center text-sm text-slate-600 dark:text-slate-400">
                    {t('signup.loginPrompt')}{' '}
                    <button onClick={() => { setAuthMode('login'); setError('') }} className="font-semibold text-sky-600 dark:text-sky-400 hover:underline">
                        {t('login.title')}
                    </button>
                </p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
            <div className="w-full max-w-5xl lg:flex rounded-xl shadow-2xl overflow-hidden mx-4">
                <DecorativePanel />
                <div className="w-full lg:w-1/2 p-8 sm:p-12 flex flex-col items-center justify-center bg-slate-100 dark:bg-slate-800 relative">
                    <LanguageSwitcher />
                    {authMode === 'login' ? loginForm : signupForm}
                </div>
            </div>
        </div>
    );
};

const calculateZScores = (allResults: StudentResult[]): StudentResult[] => {
    const approvedResults = allResults.filter(r => r.approved);
    
    const resultsByStream: Record<string, StudentResult[]> = {
        [Stream.BIOLOGY]: approvedResults.filter(r => r.stream === Stream.BIOLOGY),
        [Stream.PHYSICAL_SCIENCE]: approvedResults.filter(r => r.stream === Stream.PHYSICAL_SCIENCE),
    };

    const streamStats: Record<string, { mean: number, stdDev: number }> = {};

    for (const stream in resultsByStream) {
        const streamResults = resultsByStream[stream];
        if (streamResults.length > 1) {
            const scores = streamResults.map(r => r.totalMarks);
            const mean = scores.reduce((acc, score) => acc + score, 0) / scores.length;
            const stdDev = Math.sqrt(scores.map(score => Math.pow(score - mean, 2)).reduce((acc, val) => acc + val, 0) / scores.length);
            streamStats[stream] = { mean, stdDev };
        }
    }

    return allResults.map(result => {
        if (!result.approved) {
            return { ...result, zScore: null };
        }
        const stats = streamStats[result.stream];
        if (stats && stats.stdDev > 0) {
            const zScore = (result.totalMarks - stats.mean) / stats.stdDev;
            return { ...result, zScore };
        }
        return { ...result, zScore: null }; // zScore is null if stdDev is 0 or not enough data
    });
};


const AppContent: React.FC = () => {
    const [user, setUser] = useState<User | null>(null);
    const [allUsers, setAllUsers] = useState<User[]>([]);
    const [results, setResults] = useState<StudentResult[]>([]);
    const [questions, setQuestions] = useState<QuestionRecord[]>([]);
    const { t } = useLanguage();

    const handleLogin = (loggedInUser: User) => {
        setUser(loggedInUser);
    };

    const handleLogout = () => {
        setUser(null);
    };

    const handleSignUp = useCallback((newUser: Omit<User, 'id' | 'profilePicture'>): User | null => {
        const userExists = allUsers.some(u => 
            (newUser.username && u.username && u.username === newUser.username) ||
            (newUser.indexNumber && u.indexNumber && u.indexNumber === newUser.indexNumber)
        );

        if (userExists) {
            return null;
        }
        const userWithId: User = {
            ...newUser,
            id: `user-${Date.now()}`,
            profilePicture: ''
        };
        setAllUsers(prev => [...prev, userWithId]);
        return userWithId;
    }, [allUsers]);

    const updateUser = useCallback(async (updates: Partial<User>, currentPassword?: string) => {
        if (!user) throw new Error("No user logged in");
    
        const userToUpdate = allUsers.find(u => u.id === user.id);
        if (!userToUpdate) throw new Error("User not found");
    
        if (currentPassword && userToUpdate.password !== currentPassword) {
            throw new Error(t('common.error.incorrectPassword'));
        }
    
        // Check for username/indexNumber collision
        if (updates.username && updates.username !== userToUpdate.username) {
            const collision = allUsers.some(u => u.id !== user.id && u.username && u.username === updates.username);
            if (collision) throw new Error(t('login.error.userExists'));
        }
        if (updates.indexNumber && updates.indexNumber !== userToUpdate.indexNumber) {
            const collision = allUsers.some(u => u.id !== user.id && u.indexNumber && u.indexNumber === updates.indexNumber);
            if (collision) throw new Error(t('login.error.userExists'));
        }
        
        const updatedUser = { ...userToUpdate, ...updates };
    
        setAllUsers(prev => prev.map(u => (u.id === user.id ? updatedUser : u)));
        setUser(updatedUser); // update logged-in user state
    }, [allUsers, user, t]);
    
    const deleteAccount = useCallback(async (currentPassword: string) => {
         if (!user) throw new Error("No user logged in");

        const userToDelete = allUsers.find(u => u.id === user.id);
        if (!userToDelete) throw new Error("User not found");
    
        if (userToDelete.password !== currentPassword) {
            throw new Error(t('common.error.incorrectPassword'));
        }
        
        // Also delete their results if student
        if(userToDelete.role === RoleEnum.STUDENT && userToDelete.indexNumber){
            setResults(prev => prev.filter(r => r.indexNumber !== userToDelete.indexNumber));
        }
        // Also delete their questions
        setQuestions(prev => prev.filter(q => q.studentId !== user.id));
        // Delete user
        setAllUsers(prev => prev.filter(u => u.id !== user.id));
        // Log out
        setUser(null);
    }, [allUsers, user, t]);

    const addResult = useCallback((newResult: Omit<StudentResult, 'id' | 'approved' | 'zScore'>) => {
        const resultWithId: StudentResult = { 
            ...newResult, 
            id: `res-${Date.now()}`, 
            approved: false,
            zScore: null
        };
        setResults(prev => calculateZScores([...prev, resultWithId]));
    }, []);

    const editResult = useCallback((updatedResult: StudentResult) => {
        setResults(prev => calculateZScores(prev.map(r => r.id === updatedResult.id ? updatedResult : r)));
    }, []);

    const deleteResult = useCallback((resultId: string) => {
        setResults(prev => calculateZScores(prev.filter(r => r.id !== resultId)));
    }, []);

    const approveResult = useCallback((resultId: string) => {
        setResults(prev => {
            const updated = prev.map(r => r.id === resultId ? { ...r, approved: true } : r);
            return calculateZScores(updated);
        });
    }, []);
    
    const approveAllResults = useCallback(() => {
        setResults(prev => {
            const updated = prev.map(r => (r.approved ? r : { ...r, approved: true }));
            return calculateZScores(updated);
        });
    }, []);

    const addQuestionRecord = useCallback((question: string) => {
        if (user && user.role === RoleEnum.STUDENT) {
            const newRecord: QuestionRecord = {
                studentId: user.id,
                question,
                timestamp: new Date().toISOString()
            };
            setQuestions(prev => [...prev, newRecord]);
        }
    }, [user]);

    const dashboardContent = useMemo(() => {
        if (!user) {
            return null;
        }
        if (user.role === RoleEnum.STUDENT) {
            return <StudentDashboard 
                        user={user} 
                        onLogout={handleLogout} 
                        results={results} 
                        addQuestionRecord={addQuestionRecord} 
                        onUpdateUser={updateUser}
                        onDeleteAccount={deleteAccount}
                    />;
        }
        if (user.role === RoleEnum.TEACHER || user.role === RoleEnum.SECTION_HEAD) {
            return <TeacherDashboard 
                        user={user} 
                        allUsers={allUsers}
                        onLogout={handleLogout} 
                        results={results}
                        questions={questions}
                        onAddResult={addResult}
                        onEditResult={editResult}
                        onDeleteResult={deleteResult}
                        onApproveResult={user.role === RoleEnum.SECTION_HEAD ? approveResult : undefined}
                        onApproveAllResults={user.role === RoleEnum.SECTION_HEAD ? approveAllResults : undefined}
                        onUpdateUser={updateUser}
                        onDeleteAccount={deleteAccount}
                    />;
        }
        return <Navigate to="/" />;
    }, [user, allUsers, results, questions, handleSignUp, addResult, editResult, deleteResult, approveResult, approveAllResults, addQuestionRecord, updateUser, deleteAccount, handleLogout]);

    return (
        <Routes>
            <Route path="/" element={!user ? <Login onLogin={handleLogin} onSignUp={handleSignUp} allUsers={allUsers} /> : <Navigate to="/dashboard" />} />
            <Route path="/public-results" element={<PublicResultsPage results={results} />} />
            <Route path="/dashboard" element={user ? dashboardContent : <Navigate to="/" />} />
            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    );
};

const App: React.FC = () => (
    <LanguageProvider>
        <HashRouter>
            <AppContent />
        </HashRouter>
    </LanguageProvider>
);

export default App;
