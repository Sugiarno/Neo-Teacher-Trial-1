import React, { useState } from 'react';
import { NeoButton, NeoInput, NeoCard, NeoBackground } from './NeoComponents';
import { User } from '../types';

interface LoginProps {
    onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        
        // MOCK SUPABASE LOGIN
        setTimeout(() => {
            const mockUser: User = {
                email: email,
                name: email.split('@')[0] || 'NeoUser'
            };
            onLogin(mockUser);
            setIsLoading(false);
        }, 1500);
    };

    return (
        <NeoBackground>
            <div className="flex items-center justify-center min-h-screen p-4">
                
                {/* Rotating HUD Rings Background Effect for Login */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-20">
                    <div className="w-[500px] h-[500px] border border-neo-primary rounded-full animate-spin-slow border-dashed"></div>
                </div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-20">
                    <div className="w-[350px] h-[350px] border border-neo-secondary rounded-full animate-spin-slow border-dotted" style={{ animationDirection: 'reverse' }}></div>
                </div>

                <NeoCard className="w-full max-w-md z-20 backdrop-blur-2xl bg-neo-dark/80" glowing>
                    <div className="text-center mb-10 relative">
                        {/* Decorative Icon */}
                        <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-neo-primary to-neo-secondary rounded-2xl flex items-center justify-center shadow-lg transform rotate-3 hover:rotate-6 transition-transform">
                            <svg className="w-8 h-8 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                        </div>
                        
                        <h1 className="text-4xl font-display font-bold text-white tracking-wider mb-2">
                            NEO<span className="text-neo-primary">TEACHER</span>
                        </h1>
                        <p className="text-slate-400 text-sm tracking-wide uppercase">AI Assistant System v2.0</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-1">
                            <label className="block text-xs font-bold text-neo-primary tracking-wider uppercase">Identity</label>
                            <NeoInput 
                                type="email" 
                                required 
                                placeholder="ACCESS ID (email)" 
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="block text-xs font-bold text-neo-secondary tracking-wider uppercase">Security Key</label>
                            <NeoInput 
                                type="password" 
                                required 
                                placeholder="PASSCODE" 
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                        <NeoButton type="submit" className="w-full mt-4 group" isLoading={isLoading}>
                            <span className="group-hover:mr-2 transition-all">INITIATE SESSION</span>
                            <span className="opacity-0 group-hover:opacity-100 transition-all">→</span>
                        </NeoButton>
                    </form>
                    
                    <div className="mt-8 flex justify-between items-center text-[10px] text-slate-500 uppercase tracking-widest border-t border-white/5 pt-4">
                        <span>Secured by Supabase</span>
                        <span>System Online</span>
                    </div>
                </NeoCard>
            </div>
        </NeoBackground>
    );
};

export default Login;