import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import { User, AppMode } from './types';

const App: React.FC = () => {
    const [mode, setMode] = useState<AppMode>(AppMode.LOGIN);
    const [user, setUser] = useState<User | null>(null);

    // Check for existing session (Simulated)
    useEffect(() => {
        const storedUser = localStorage.getItem('neo_user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
            setMode(AppMode.DASHBOARD);
        }
    }, []);

    const handleLogin = (newUser: User) => {
        setUser(newUser);
        localStorage.setItem('neo_user', JSON.stringify(newUser));
        setMode(AppMode.DASHBOARD);
    };

    const handleLogout = () => {
        setUser(null);
        localStorage.removeItem('neo_user');
        setMode(AppMode.LOGIN);
    };

    return (
        <>
           {mode === AppMode.LOGIN ? (
               <Login onLogin={handleLogin} />
           ) : (
               user && <Dashboard user={user} onLogout={handleLogout} />
           )}
        </>
    );
};

export default App;
