
import React, { useState, useRef, useEffect } from 'react';
import { User, Feature, Message, SlideData, CorrectionResult, CorrectionPipeline, StudentSubmission } from '../types';
import { NeoButton, NeoCard, NeoInput, NeoTextArea, NeoBackground } from './NeoComponents';
import * as Gemini from '../services/geminiService';

// --- Icons ---
const Icons = {
    Chat: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>,
    Image: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
    Video: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>,
    PPT: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>,
    Docs: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
    Correct: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>,
    ArrowLeft: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>,
    ArrowRight: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>,
    Grid: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>,
    Send: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>,
    Plus: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>,
    Upload: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>,
    Attach: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>,
    Close: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
};

interface DashboardProps {
    user: User;
    onLogout: () => void;
}

// Helper to read file as Base64
const readFileAsBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = error => reject(error);
    });
};

const Dashboard: React.FC<DashboardProps> = ({ user, onLogout }) => {
    const [activeFeature, setActiveFeature] = useState<Feature | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    
    // --- State for Features ---
    // Chat
    const [messages, setMessages] = useState<Message[]>([
        { id: '1', role: 'model', text: `System initialized. Welcome, ${user.name}. How can I assist your teaching module today?`, timestamp: Date.now() }
    ]);
    const [inputMsg, setInputMsg] = useState('');
    const [isChatting, setIsChatting] = useState(false);
    const [chatFile, setChatFile] = useState<File | null>(null); // For Chat Attachment
    const [isDragOverChat, setIsDragOverChat] = useState(false); // For Drag Effect
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const chatFileInputRef = useRef<HTMLInputElement>(null);

    // Image
    const [imgPrompt, setImgPrompt] = useState('');
    const [generatedImg, setGeneratedImg] = useState<string | null>(null);
    const [isImgLoading, setIsImgLoading] = useState(false);

    // Video
    const [vidPrompt, setVidPrompt] = useState('');
    const [generatedVid, setGeneratedVid] = useState<string | null>(null);
    const [isVidLoading, setIsVidLoading] = useState(false);
    const [needsKey, setNeedsKey] = useState(false);

    // PPT
    const [pptTopic, setPptTopic] = useState('');
    const [slides, setSlides] = useState<SlideData[]>([]);
    const [isPptLoading, setIsPptLoading] = useState(false);

    // Corrector Pipelines
    const [pipelines, setPipelines] = useState<CorrectionPipeline[]>([]);
    const [activePipelineId, setActivePipelineId] = useState<string | null>(null);
    const [showNewPipelineForm, setShowNewPipelineForm] = useState(false);
    
    // New Pipeline Form
    const [newPipelineTopic, setNewPipelineTopic] = useState('');
    const [newPipelineRefFile, setNewPipelineRefFile] = useState<File | null>(null);
    const [isCreatingPipeline, setIsCreatingPipeline] = useState(false);

    // --- Handlers ---

    // Chat Handlers
    const handleChatFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setChatFile(e.target.files[0]);
        }
    };

    const handleChatDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOverChat(true);
    };

    const handleChatDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOverChat(false);
    };

    const handleChatDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOverChat(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setChatFile(e.dataTransfer.files[0]);
        }
    };

    const handleSendChat = async () => {
        if (!inputMsg.trim() && !chatFile) return;
        
        let fileData = undefined;
        let attachmentDisplay = undefined;
        let promptToSend = inputMsg;

        if (chatFile) {
            const base64 = await readFileAsBase64(chatFile);
            fileData = {
                mimeType: chatFile.type,
                data: base64
            };
            attachmentDisplay = {
                name: chatFile.name,
                mimeType: chatFile.type,
                data: base64
            };

            // If no text is provided with file, add default instruction
            if (!promptToSend.trim()) {
                promptToSend = "Analisis dokumen ini dan berikan rangkuman singkat poin-poin pentingnya.";
            }
        }

        const userMsg: Message = { 
            id: Date.now().toString(), 
            role: 'user', 
            text: inputMsg, // Display what user typed
            attachment: attachmentDisplay,
            timestamp: Date.now() 
        };

        setMessages(prev => [...prev, userMsg]);
        setInputMsg('');
        setChatFile(null); // Clear attachment
        setIsChatting(true);

        const history = messages.map(m => ({
            role: m.role,
            parts: [{ text: m.text }] // History simplistic for now, ideally includes attachments if API supported history images well
        }));

        try {
            // Pass the modified prompt (with default instruction if needed) and the attachment
            const stream = Gemini.streamChat(history, promptToSend, 'gemini-2.5-flash', fileData);
            let fullResponse = '';
            
            const botMsgId = (Date.now() + 1).toString();
            setMessages(prev => [...prev, { id: botMsgId, role: 'model', text: '', timestamp: Date.now() }]);

            for await (const chunk of stream) {
                fullResponse += chunk;
                setMessages(prev => prev.map(m => m.id === botMsgId ? { ...m, text: fullResponse } : m));
            }
        } catch (error) {
            console.error(error);
            setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: 'Error in neural link. Connection reset.', timestamp: Date.now() }]);
        } finally {
            setIsChatting(false);
        }
    };

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Image
    const handleGenImage = async () => {
        if(!imgPrompt) return;
        setIsImgLoading(true);
        try {
            const result = await Gemini.generateImage(imgPrompt);
            setGeneratedImg(result);
        } catch (e) {
            alert('Visual matrix generation failed.');
        } finally {
            setIsImgLoading(false);
        }
    };

    // Video
    const handleGenVideo = async () => {
        if(!vidPrompt) return;
        
        // @ts-ignore
        if (window.aistudio && await window.aistudio.hasSelectedApiKey()) {
            setNeedsKey(false);
            setIsVidLoading(true);
            try {
                const url = await Gemini.generateVideo(vidPrompt);
                setGeneratedVid(url);
            } catch (e: any) {
                 if (e.toString().includes("Requested entity was not found")) {
                     setNeedsKey(true);
                 } else {
                    alert('Video sequence generation failed: ' + e);
                 }
            } finally {
                setIsVidLoading(false);
            }
        } else {
             setNeedsKey(true);
        }
    };

    const openKeySelector = async () => {
        // @ts-ignore
        if(window.aistudio) {
            // @ts-ignore
            await window.aistudio.openSelectKey();
            setNeedsKey(false);
        }
    };

    // PPT
    const handleGenPPT = async () => {
        if(!pptTopic) return;
        setIsPptLoading(true);
        try {
            const data = await Gemini.generatePPTStructure(pptTopic);
            setSlides(data);
        } catch (e) {
            alert('Data structure generation failed');
        } finally {
            setIsPptLoading(false);
        }
    };

    // Corrector Pipeline Handlers
    const handleCreatePipeline = async () => {
        if (!newPipelineTopic) return;
        setIsCreatingPipeline(true);
        
        try {
            let refData = undefined;
            if (newPipelineRefFile) {
                const base64 = await readFileAsBase64(newPipelineRefFile);
                refData = {
                    name: newPipelineRefFile.name,
                    data: base64,
                    mimeType: newPipelineRefFile.type
                };
            }

            const newPipeline: CorrectionPipeline = {
                id: Date.now().toString(),
                topic: newPipelineTopic,
                referenceFile: refData,
                submissions: [],
                createdAt: Date.now()
            };

            setPipelines(prev => [newPipeline, ...prev]);
            setNewPipelineTopic('');
            setNewPipelineRefFile(null);
            setShowNewPipelineForm(false);
            setActivePipelineId(newPipeline.id); // Go to new pipeline
        } catch (e) {
            alert("Failed to initialize grading pipeline.");
        } finally {
            setIsCreatingPipeline(false);
        }
    };

    const handleStudentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!activePipelineId || !e.target.files || e.target.files.length === 0) return;
        
        const pipelineIndex = pipelines.findIndex(p => p.id === activePipelineId);
        if (pipelineIndex === -1) return;

        const files = Array.from(e.target.files);
        const pipeline = pipelines[pipelineIndex];

        // Create placeholders
        const newSubmissions: StudentSubmission[] = files.map(file => ({
            id: Math.random().toString(36).substr(2, 9),
            fileName: file.name,
            studentName: 'Processing...',
            className: '...',
            score: 0,
            feedback: '',
            corrections: '',
            status: 'PROCESSING',
            timestamp: Date.now()
        }));

        // Update UI first
        const updatedPipelines = [...pipelines];
        updatedPipelines[pipelineIndex].submissions = [...newSubmissions, ...pipeline.submissions];
        setPipelines(updatedPipelines);

        // Process sequentially (could be parallelized but safer sequential for API limits)
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const subId = newSubmissions[i].id;
            
            try {
                const base64 = await readFileAsBase64(file);
                const result = await Gemini.gradeStudentWork(
                    pipeline.referenceFile ? { data: pipeline.referenceFile.data, mimeType: pipeline.referenceFile.mimeType } : null,
                    { data: base64, mimeType: file.type },
                    pipeline.topic
                );

                // Update submission
                setPipelines(current => {
                    const pIdx = current.findIndex(p => p.id === activePipelineId);
                    if (pIdx === -1) return current;
                    const p = { ...current[pIdx] };
                    p.submissions = p.submissions.map(s => s.id === subId ? {
                        ...s,
                        studentName: result.studentName || 'Unknown',
                        className: result.className || 'Unknown',
                        score: result.score || 0,
                        feedback: result.feedback || 'No feedback generated',
                        corrections: result.corrections || '',
                        status: 'COMPLETED'
                    } : s);
                    const newPipelines = [...current];
                    newPipelines[pIdx] = p;
                    return newPipelines;
                });

            } catch (error) {
                setPipelines(current => {
                     const pIdx = current.findIndex(p => p.id === activePipelineId);
                     if(pIdx === -1) return current;
                     const p = {...current[pIdx]};
                     p.submissions = p.submissions.map(s => s.id === subId ? {...s, status: 'ERROR', feedback: "Failed to process document."} : s);
                     const newPipelines = [...current];
                     newPipelines[pIdx] = p;
                     return newPipelines;
                });
            }
        }
    };


    // --- Navigation Data ---
    const navItems = [
        { id: Feature.CHAT, label: 'Neural Chat', icon: Icons.Chat, desc: 'Advanced AI assistant. Supports Document Analysis.' },
        { id: Feature.IMAGE, label: 'Visual Generator', icon: Icons.Image, desc: 'Create infographics and educational diagrams.' },
        { id: Feature.VIDEO, label: 'Video Studio', icon: Icons.Video, desc: 'Generate engaging educational video content.' },
        { id: Feature.PPT, label: 'Presentation Core', icon: Icons.PPT, desc: 'Build slide structures instantly.' },
        { id: Feature.CORRECTOR, label: 'Auto Corrector', icon: Icons.Correct, desc: 'Automated grading pipelines with file support.' },
    ];

    // --- Renders ---
    
    return (
        <NeoBackground>
            <div className="flex h-screen overflow-hidden">
                {/* Collapsible Sidebar */}
                <aside 
                    className={`
                        bg-neo-glass/50 backdrop-blur-md border-r border-white/5 z-20 flex flex-col relative transition-all duration-300 ease-in-out
                        ${isSidebarOpen ? 'w-64' : 'w-20'}
                    `}
                >
                    {/* Header Logo */}
                    <div className={`p-6 flex items-center ${isSidebarOpen ? 'justify-between' : 'justify-center'} border-b border-white/5 h-20`}>
                        <div className={`flex items-center space-x-3 transition-opacity duration-300 ${!isSidebarOpen && 'hidden'}`}>
                             <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neo-primary to-neo-secondary flex items-center justify-center shadow-lg">
                                 <div className="w-4 h-4 border-2 border-black rounded-full"></div>
                            </div>
                            <span className="font-display font-bold text-lg tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">NEO<span className="text-neo-primary">EDU</span></span>
                        </div>
                        
                        {/* Collapse Toggle */}
                        <button 
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className={`p-1.5 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-colors ${!isSidebarOpen && 'mx-auto'}`}
                        >
                            {isSidebarOpen ? <Icons.ArrowLeft /> : <Icons.ArrowRight />}
                        </button>
                    </div>

                    {/* Nav Items */}
                    <nav className="flex-1 flex flex-col space-y-2 p-3 mt-4 overflow-y-auto">
                        
                        {/* Home/Grid Button */}
                        <button
                            onClick={() => setActiveFeature(null)}
                            className={`
                                flex items-center space-x-3 px-3 py-3 rounded-xl transition-all duration-200 group relative
                                ${activeFeature === null ? 'bg-white/10 text-white shadow-lg' : 'text-slate-400 hover:bg-white/5 hover:text-white'}
                                ${!isSidebarOpen && 'justify-center'}
                            `}
                        >
                            <span className="relative z-10"><Icons.Grid /></span>
                            {isSidebarOpen && <span className="relative z-10 font-medium tracking-wide">Command Center</span>}
                        </button>
                        
                        <div className="h-[1px] bg-white/10 my-2 mx-2"></div>

                        {navItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => setActiveFeature(item.id)}
                                className={`
                                    flex items-center space-x-3 px-3 py-3 rounded-xl transition-all duration-200 group relative
                                    ${activeFeature === item.id ? 'text-white' : 'text-slate-400 hover:text-white'}
                                    ${!isSidebarOpen && 'justify-center'}
                                `}
                            >
                                {/* Active Indicator (Background & Glow) */}
                                {activeFeature === item.id && (
                                    <div className="absolute inset-0 bg-gradient-to-r from-neo-primary/20 to-transparent rounded-xl border-l-4 border-neo-primary animate-pulse-slow"></div>
                                )}
                                
                                <span className={`relative z-10 transition-transform duration-300 ${activeFeature === item.id ? 'scale-110 text-neo-primary' : 'group-hover:scale-110'}`}>
                                    {item.icon()}
                                </span>
                                {isSidebarOpen && <span className="relative z-10 font-medium tracking-wide truncate">{item.label}</span>}
                            </button>
                        ))}
                    </nav>

                    <div className="p-4 border-t border-white/5 bg-black/20">
                        <button onClick={onLogout} className={`flex items-center space-x-3 text-slate-400 hover:text-red-400 transition-colors w-full px-2 py-2 group ${!isSidebarOpen && 'justify-center'}`}>
                            <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                            {isSidebarOpen && <span className="text-sm">LOGOUT</span>}
                        </button>
                    </div>
                </aside>

                {/* Main Content Area */}
                <main className="flex-1 overflow-y-auto p-6 lg:p-8 z-10 relative scroll-smooth flex flex-col">
                    
                    {/* Header User Badge (Top Right) - Only shown when NOT on dashboard (activeFeature is not null) */}
                    {activeFeature !== null && (
                        <div className="absolute top-6 right-6 z-50 animate-fade-in-up">
                            <div className="flex items-center space-x-3 bg-black/40 backdrop-blur-md border border-white/10 rounded-full py-2 px-4 shadow-xl">
                                <div className="text-right">
                                    <div className="text-[10px] text-neo-primary uppercase tracking-widest font-bold">PLAYER</div>
                                    <div className="text-xs text-white font-mono">{user.name}</div>
                                </div>
                                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-neo-primary to-neo-accent flex items-center justify-center">
                                    <span className="font-bold text-black">{user.name.charAt(0).toUpperCase()}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* COMMAND CENTER (HOME GRID) */}
                    {activeFeature === null && (
                        <div className="max-w-7xl mx-auto w-full h-full flex flex-col justify-center items-center">
                             {/* Central Geometric Animation */}
                            <div className="flex flex-col items-center justify-center mb-16 relative z-10">
                                {/* Geometric Core Animation */}
                                <div className="relative w-40 h-40 mb-10 flex items-center justify-center">
                                    {/* Outer rotating hex */}
                                    <div className="absolute inset-0 border-2 border-neo-primary/30 clip-hex animate-[spin_10s_linear_infinite]"></div>
                                    <div className="absolute inset-2 border border-neo-secondary/30 clip-hex animate-[spin_15s_linear_infinite_reverse]"></div>
                                    {/* Inner pulsing core */}
                                    <div className="absolute w-20 h-20 bg-gradient-to-br from-neo-primary to-neo-accent opacity-50 blur-xl rounded-full animate-pulse"></div>
                                    <div className="absolute w-16 h-16 bg-white/10 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center">
                                        <div className="w-2 h-2 bg-white rounded-full shadow-[0_0_10px_white] animate-ping"></div>
                                    </div>
                                    {/* Orbiting particles */}
                                    <div className="absolute inset-[-40px] animate-spin-slow duration-[8s]">
                                        <div className="absolute top-0 left-1/2 w-1 h-1 bg-neo-primary rounded-full shadow-[0_0_5px_cyan]"></div>
                                    </div>
                                </div>

                                <h1 className="text-6xl lg:text-7xl font-display font-bold text-white tracking-widest relative z-10 text-center">
                                    NEO<span className="text-transparent bg-clip-text bg-gradient-to-r from-neo-primary to-neo-secondary">EDU</span>
                                </h1>
                                
                                {/* Dynamic Status Bar */}
                                <div className="mt-8 flex items-center space-x-4 bg-black/40 border border-white/5 rounded-full px-8 py-3 backdrop-blur-sm hover:border-neo-primary/30 transition-colors duration-500">
                                    <div className="flex space-x-1">
                                        {[1,2,3].map(i => (
                                            <div key={i} className="w-1 h-5 bg-neo-primary/50 rounded-full animate-pulse" style={{animationDelay: `${i*0.1}s`}}></div>
                                        ))}
                                    </div>
                                    <div className="text-xs font-mono text-neo-secondary tracking-[0.2em] flex flex-col md:flex-row gap-2 items-center text-center">
                                        <span>SYSTEM READY</span>
                                        <span className="hidden md:inline text-slate-600">//</span>
                                        <span className="text-slate-300">PLAYER: {user.name.toUpperCase()}</span>
                                    </div>
                                    <div className="flex space-x-1">
                                         {[1,2,3].map(i => (
                                            <div key={i} className="w-1 h-5 bg-neo-secondary/50 rounded-full animate-pulse" style={{animationDelay: `${i*0.1}s`}}></div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl relative z-10 px-4">
                                {navItems.map((item, idx) => (
                                    <button 
                                        key={item.id}
                                        onClick={() => setActiveFeature(item.id)}
                                        className="group relative bg-neo-glass border border-white/5 rounded-2xl p-8 hover:bg-white/5 transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_0_30px_rgba(14,165,233,0.1)] text-left clip-tech overflow-hidden"
                                        style={{ animationDelay: `${idx * 100}ms` }}
                                    >
                                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-30 transition-opacity transform group-hover:scale-125 duration-500">
                                            <div className="text-neo-primary transform scale-[2.5]">{item.icon()}</div>
                                        </div>
                                        
                                        <div className="relative z-10">
                                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-neo-primary/20 to-neo-accent/20 border border-white/10 flex items-center justify-center mb-6 text-neo-primary group-hover:text-white group-hover:bg-neo-primary transition-colors duration-300">
                                                {item.icon()}
                                            </div>
                                            <h3 className="text-xl font-display font-bold text-white mb-2">{item.label}</h3>
                                            <p className="text-sm text-slate-400 group-hover:text-slate-200">{item.desc}</p>
                                        </div>
                                        
                                        {/* Bottom Accent */}
                                        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-neo-primary to-neo-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ACTIVE FEATURE VIEW */}
                    {activeFeature !== null && (
                        <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col animate-fade-in-up">
                            
                            {/* Feature Header */}
                            <header className="mb-6 flex justify-between items-end pb-4 border-b border-white/5">
                                <div>
                                    <p className="text-neo-primary text-xs font-bold tracking-[0.2em] uppercase mb-1">Active Mode</p>
                                    <h2 className="text-3xl lg:text-4xl font-display font-bold text-white uppercase tracking-wide drop-shadow-lg flex items-center gap-3">
                                        {navItems.find(i => i.id === activeFeature)?.icon()}
                                        {navItems.find(i => i.id === activeFeature)?.label}
                                    </h2>
                                </div>
                            </header>
                        
                            {/* CHAT VIEW (Enhanced with Drag & Drop & Attachments) */}
                            {activeFeature === Feature.CHAT && (
                                <NeoCard className="h-[75vh] flex flex-col !p-0 overflow-hidden">
                                    <div className="flex-1 overflow-y-auto space-y-6 p-6 scroll-smooth">
                                        {messages.map((m) => (
                                            <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                                <div className={`
                                                    max-w-[85%] lg:max-w-[70%] p-5 relative
                                                    ${m.role === 'user' 
                                                    ? 'bg-gradient-to-br from-neo-primary/90 to-cyan-600/90 text-black rounded-2xl rounded-tr-sm' 
                                                    : 'bg-slate-900/80 border border-white/10 text-slate-200 rounded-2xl rounded-tl-sm shadow-lg'}
                                                `}>
                                                    {/* Display Attachment if present */}
                                                    {m.attachment && (
                                                        <div className={`mb-3 p-2 rounded-lg flex items-center gap-3 ${m.role === 'user' ? 'bg-white/20 text-black' : 'bg-white/10 text-white'}`}>
                                                            <div className="p-2 bg-white/30 rounded-md">
                                                                <Icons.Docs />
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <p className="text-xs font-bold truncate">{m.attachment.name}</p>
                                                                <p className="text-[10px] opacity-70">FILE ATTACHMENT</p>
                                                            </div>
                                                        </div>
                                                    )}
                                                    <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
                                                </div>
                                            </div>
                                        ))}
                                        <div ref={messagesEndRef} />
                                    </div>
                                    <div className="p-4 bg-black/20 border-t border-white/10 backdrop-blur-sm z-20">
                                        <div 
                                            className={`relative w-full rounded-lg transition-all duration-300 ${isDragOverChat ? 'ring-2 ring-neo-primary bg-neo-primary/10' : ''}`}
                                            onDragOver={handleChatDragOver}
                                            onDragLeave={handleChatDragLeave}
                                            onDrop={handleChatDrop}
                                        >
                                            {/* Drag Overlay Text */}
                                            {isDragOverChat && (
                                                <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 rounded-lg backdrop-blur-sm pointer-events-none">
                                                    <p className="text-neo-primary font-bold tracking-widest animate-pulse">DROP FILE TO ANALYZE</p>
                                                </div>
                                            )}

                                            {/* File Attachment Preview (Holographic Card) */}
                                            {chatFile && (
                                                <div className="absolute -top-14 left-0 p-2 animate-fade-in-up z-10">
                                                    <div className="bg-neo-glass border border-neo-primary/50 text-neo-primary px-4 py-2 rounded-lg shadow-lg flex items-center gap-3 backdrop-blur-xl">
                                                        <div className="animate-pulse"><Icons.Docs /></div>
                                                        <span className="text-xs font-mono max-w-[200px] truncate">{chatFile.name}</span>
                                                        <button onClick={() => setChatFile(null)} className="hover:text-white transition-colors">
                                                            <Icons.Close />
                                                        </button>
                                                    </div>
                                                </div>
                                            )}

                                            <div className="flex items-center bg-slate-900/50 border border-slate-700/50 rounded-lg focus-within:border-neo-primary focus-within:ring-1 focus-within:ring-neo-primary transition-all duration-300">
                                                {/* Attach Button */}
                                                <input 
                                                    type="file" 
                                                    hidden 
                                                    ref={chatFileInputRef} 
                                                    onChange={handleChatFileSelect} 
                                                    accept="image/*,application/pdf"
                                                />
                                                <button 
                                                    onClick={() => chatFileInputRef.current?.click()}
                                                    className="p-4 text-slate-400 hover:text-neo-primary transition-colors border-r border-white/5 hover:bg-white/5"
                                                    title="Attach Document or Image"
                                                >
                                                    <Icons.Attach />
                                                </button>

                                                {/* Text Input */}
                                                <input 
                                                    value={inputMsg}
                                                    onChange={(e) => setInputMsg(e.target.value)}
                                                    onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                                                    placeholder={chatFile ? "Add instructions for analysis (Optional)..." : "Enter command, query, or drag file here..."}
                                                    disabled={isChatting}
                                                    className="flex-1 bg-transparent border-none px-4 py-4 text-white placeholder-slate-500 focus:ring-0 focus:outline-none"
                                                />

                                                {/* Send Button */}
                                                <button 
                                                    onClick={handleSendChat}
                                                    disabled={isChatting || (!inputMsg.trim() && !chatFile)}
                                                    className="p-4 text-neo-primary hover:text-white hover:bg-neo-primary/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed border-l border-white/5"
                                                >
                                                    {isChatting ? (
                                                        <svg className="animate-spin w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                        </svg>
                                                    ) : <Icons.Send />}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </NeoCard>
                            )}

                            {/* IMAGE VIEW */}
                            {activeFeature === Feature.IMAGE && (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
                                    <div className="flex flex-col gap-6">
                                        <NeoCard>
                                            <h3 className="text-lg font-bold mb-4 text-neo-secondary uppercase tracking-wider">Input Parameters</h3>
                                            <NeoTextArea 
                                                className="h-40 mb-4 font-mono text-sm"
                                                placeholder="// Describe visual output desired..."
                                                value={imgPrompt}
                                                onChange={(e) => setImgPrompt(e.target.value)}
                                            />
                                            <NeoButton onClick={handleGenImage} isLoading={isImgLoading} className="w-full group" variant="secondary">
                                                <span className="group-hover:tracking-widest transition-all">GENERATE VISUAL</span>
                                            </NeoButton>
                                        </NeoCard>
                                        
                                        <div className="bg-neo-primary/10 rounded-xl p-6 border border-neo-primary/20">
                                            <h4 className="text-neo-primary font-bold text-sm uppercase mb-2">Tips</h4>
                                            <p className="text-xs text-slate-400">Be specific about style. Use keywords like "minimalist", "futuristic", "diagram", or "3d render".</p>
                                        </div>
                                    </div>

                                    <div className="relative rounded-2xl overflow-hidden border-2 border-dashed border-slate-700 bg-black/40 flex items-center justify-center min-h-[400px]">
                                        {isImgLoading ? (
                                            <div className="text-center space-y-4">
                                                <div className="w-16 h-16 border-4 border-neo-secondary border-t-transparent rounded-full animate-spin mx-auto"></div>
                                                <p className="text-neo-secondary font-mono animate-pulse">RENDERING PIXELS...</p>
                                            </div>
                                        ) : generatedImg ? (
                                            <div className="relative group w-full h-full">
                                                <img src={generatedImg} alt="Generated" className="w-full h-full object-contain p-4" />
                                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                    <a href={generatedImg} download="neo-image.png" className="bg-white text-black px-6 py-2 rounded-full font-bold hover:scale-105 transition-transform">Download</a>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="text-slate-600 font-mono text-sm">
                                                [NO OUTPUT DATA]
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* VIDEO VIEW */}
                            {activeFeature === Feature.VIDEO && (
                                <div className="space-y-8 max-w-4xl mx-auto">
                                    {needsKey && (
                                        <div className="bg-yellow-500/10 border border-yellow-500/50 p-4 rounded-lg flex justify-between items-center animate-pulse">
                                            <span className="text-yellow-200 font-mono text-sm">⚠ PAID API KEY REQUIRED FOR VIDEO RENDER</span>
                                            <NeoButton onClick={openKeySelector} variant="outline" className="text-xs py-2 px-4 border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-black">AUTHENTICATE KEY</NeoButton>
                                        </div>
                                    )}
                                    <NeoCard>
                                        <div className="flex gap-4 items-stretch">
                                            <NeoInput 
                                                placeholder="Describe motion sequence..." 
                                                value={vidPrompt}
                                                onChange={(e) => setVidPrompt(e.target.value)}
                                                className="font-mono"
                                            />
                                            <NeoButton onClick={handleGenVideo} isLoading={isVidLoading} variant="accent" className="whitespace-nowrap">
                                                INITIATE RENDER
                                            </NeoButton>
                                        </div>
                                    </NeoCard>
                                    
                                    <div className="aspect-video bg-black rounded-xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] flex items-center justify-center relative border border-slate-800 ring-1 ring-white/10">
                                        {isVidLoading ? (
                                            <div className="text-center w-full">
                                                <div className="h-1 w-full bg-slate-800 absolute top-0 left-0">
                                                    <div className="h-full bg-neo-accent animate-progress-bar w-[50%]"></div>
                                                </div>
                                                <div className="text-neo-accent font-display tracking-widest text-2xl animate-pulse">PROCESSING VIDEO DATA</div>
                                            </div>
                                        ) : generatedVid ? (
                                            <video controls className="w-full h-full" src={generatedVid} autoPlay loop></video>
                                        ) : (
                                            <div className="text-slate-600 flex flex-col items-center">
                                                <Icons.Video />
                                                <span className="mt-2 font-mono text-xs">WAITING FOR INPUT</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* PPT VIEW */}
                            {activeFeature === Feature.PPT && (
                                <div className="space-y-8">
                                    <NeoCard className="flex gap-6 items-end">
                                        <div className="flex-1">
                                            <label className="text-xs text-neo-primary font-bold uppercase tracking-wider mb-2 block">Presentation Topic</label>
                                            <NeoInput 
                                                value={pptTopic} 
                                                onChange={(e) => setPptTopic(e.target.value)}
                                                placeholder="e.g. Quantum Physics for Beginners"
                                            />
                                        </div>
                                        <NeoButton onClick={handleGenPPT} isLoading={isPptLoading} className="mb-[1px]">GENERATE STRUCTURE</NeoButton>
                                    </NeoCard>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {slides.map((slide, idx) => (
                                            <div key={idx} className="bg-slate-100 text-slate-900 p-6 rounded-lg shadow-xl transform hover:-translate-y-2 transition-all duration-300 h-72 overflow-y-auto flex flex-col relative group border-t-4 border-neo-primary">
                                                <div className="absolute top-2 right-2 text-slate-300 font-display text-4xl font-bold opacity-20 group-hover:opacity-40 transition-opacity">0{idx + 1}</div>
                                                <h4 className="text-xl font-bold mb-4 leading-tight text-slate-800 pr-8">{slide.title}</h4>
                                                <ul className="list-disc pl-4 text-sm space-y-2 mb-4 flex-1 text-slate-600">
                                                    {slide.content.map((point, i) => (
                                                        <li key={i}>{point}</li>
                                                    ))}
                                                </ul>
                                                <div className="bg-slate-200 p-3 rounded text-xs text-slate-600 mt-auto border-l-2 border-slate-400">
                                                    <strong className="block mb-1 text-slate-800">Speaker Notes:</strong> {slide.notes}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* CORRECTOR (PIPELINE) VIEW */}
                            {activeFeature === Feature.CORRECTOR && (
                                <div className="h-full flex flex-col">
                                    {!activePipelineId ? (
                                        // --- Pipeline List View ---
                                        <div className="space-y-8 animate-fade-in-up">
                                            <div className="flex justify-between items-center">
                                                <h3 className="text-xl font-display font-bold text-white">Grading Pipelines</h3>
                                                <NeoButton onClick={() => setShowNewPipelineForm(true)} variant="primary" className="flex items-center gap-2">
                                                    <Icons.Plus /> <span>New Pipeline</span>
                                                </NeoButton>
                                            </div>

                                            {showNewPipelineForm && (
                                                <NeoCard className="border-neo-primary/50 bg-neo-primary/5">
                                                    <h4 className="font-bold text-neo-primary mb-4">Initialize New Grading Pipeline</h4>
                                                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                                                        <div>
                                                            <label className="block text-xs uppercase text-slate-400 mb-1">Topic / Subject Name</label>
                                                            <NeoInput 
                                                                placeholder="e.g. Physics Mid-Term Exam" 
                                                                value={newPipelineTopic}
                                                                onChange={(e) => setNewPipelineTopic(e.target.value)}
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-xs uppercase text-slate-400 mb-1">Reference Material (Answer Key/Rubric)</label>
                                                            <input 
                                                                type="file" 
                                                                onChange={(e) => setNewPipelineRefFile(e.target.files ? e.target.files[0] : null)}
                                                                className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-neo-primary file:text-black hover:file:bg-cyan-400"
                                                                accept="image/*,application/pdf"
                                                            />
                                                            <p className="text-[10px] text-slate-500 mt-1">Supported: Images, PDF, Scanned Docs.</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex justify-end gap-3">
                                                        <NeoButton onClick={() => setShowNewPipelineForm(false)} variant="ghost">Cancel</NeoButton>
                                                        <NeoButton onClick={handleCreatePipeline} isLoading={isCreatingPipeline} disabled={!newPipelineTopic}>Create Pipeline</NeoButton>
                                                    </div>
                                                </NeoCard>
                                            )}

                                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                                {pipelines.length === 0 && !showNewPipelineForm && (
                                                    <div className="col-span-full py-12 text-center text-slate-500 border border-dashed border-slate-700 rounded-xl">
                                                        No pipelines active. Create one to start batch grading.
                                                    </div>
                                                )}
                                                {pipelines.map(pipeline => (
                                                    <button 
                                                        key={pipeline.id} 
                                                        onClick={() => setActivePipelineId(pipeline.id)}
                                                        className="group text-left"
                                                    >
                                                        <NeoCard className="h-full hover:border-neo-primary/50 transition-colors">
                                                            <div className="flex justify-between items-start mb-4">
                                                                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-neo-secondary to-emerald-800 flex items-center justify-center text-white font-bold">
                                                                    {pipeline.submissions.length}
                                                                </div>
                                                                {pipeline.referenceFile && (
                                                                    <span className="text-[10px] bg-white/10 px-2 py-1 rounded text-slate-300">Ref: {pipeline.referenceFile.name}</span>
                                                                )}
                                                            </div>
                                                            <h4 className="text-xl font-bold text-white mb-2 group-hover:text-neo-primary transition-colors">{pipeline.topic}</h4>
                                                            <p className="text-xs text-slate-400">Created: {new Date(pipeline.createdAt).toLocaleDateString()}</p>
                                                            <div className="mt-4 pt-4 border-t border-white/5 flex items-center gap-2 text-xs text-neo-secondary">
                                                                <span>OPEN PIPELINE</span>
                                                                <Icons.ArrowRight />
                                                            </div>
                                                        </NeoCard>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        // --- Active Pipeline View ---
                                        <div className="flex flex-col h-full animate-fade-in-up">
                                            <div className="flex items-center gap-4 mb-6">
                                                <button onClick={() => setActivePipelineId(null)} className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors">
                                                    <Icons.ArrowLeft />
                                                </button>
                                                <div>
                                                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                                        {pipelines.find(p => p.id === activePipelineId)?.topic}
                                                        <span className="text-xs bg-neo-primary/20 text-neo-primary px-2 py-0.5 rounded border border-neo-primary/30">ACTIVE PIPELINE</span>
                                                    </h3>
                                                </div>
                                            </div>

                                            <div className="grid lg:grid-cols-3 gap-8 flex-1 overflow-hidden">
                                                {/* Left Panel: Ingest & Status */}
                                                <div className="lg:col-span-1 space-y-6 flex flex-col">
                                                    <NeoCard>
                                                        <h4 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4">Ingest Student Work</h4>
                                                        <div className="border-2 border-dashed border-slate-600 rounded-xl p-8 text-center hover:bg-slate-800/30 hover:border-neo-primary transition-all relative group cursor-pointer">
                                                            <input 
                                                                type="file" 
                                                                multiple 
                                                                onChange={handleStudentUpload} 
                                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                                accept="image/*,application/pdf" 
                                                            />
                                                            <div className="w-12 h-12 rounded-full bg-slate-800 mx-auto flex items-center justify-center mb-2 group-hover:bg-neo-primary group-hover:text-black transition-colors text-neo-primary">
                                                                <Icons.Upload />
                                                            </div>
                                                            <p className="font-bold text-white">Batch Upload</p>
                                                            <p className="text-xs text-slate-400 mt-1">Select multiple images/PDFs</p>
                                                        </div>
                                                    </NeoCard>

                                                    <NeoCard className="flex-1 flex flex-col">
                                                        <h4 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-2">Reference Context</h4>
                                                        {pipelines.find(p => p.id === activePipelineId)?.referenceFile ? (
                                                            <div className="bg-emerald-900/20 border border-emerald-500/30 p-3 rounded-lg flex items-center gap-3">
                                                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                                                                <div className="overflow-hidden">
                                                                    <p className="text-xs text-emerald-400 font-bold truncate">{pipelines.find(p => p.id === activePipelineId)?.referenceFile?.name}</p>
                                                                    <p className="text-[10px] text-emerald-600">Active Answer Key</p>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="bg-yellow-900/20 border border-yellow-500/30 p-3 rounded-lg text-xs text-yellow-500">
                                                                No specific answer key provided. Grading based on general knowledge.
                                                            </div>
                                                        )}
                                                    </NeoCard>
                                                </div>

                                                {/* Right Panel: Results Grid */}
                                                <div className="lg:col-span-2 flex flex-col h-full overflow-hidden">
                                                     <div className="bg-neo-glass border border-white/10 rounded-t-xl p-4 flex justify-between items-center">
                                                         <h4 className="font-bold text-white">Analysis Log</h4>
                                                         <span className="text-xs text-slate-400">{pipelines.find(p => p.id === activePipelineId)?.submissions.length || 0} Entries</span>
                                                     </div>
                                                     <div className="flex-1 bg-black/30 border-x border-b border-white/10 rounded-b-xl overflow-y-auto p-4 space-y-3 custom-scrollbar">
                                                         {pipelines.find(p => p.id === activePipelineId)?.submissions.length === 0 && (
                                                             <div className="text-center text-slate-600 py-10 font-mono text-sm">
                                                                 WAITING FOR DATA INGESTION...
                                                             </div>
                                                         )}
                                                         {pipelines.find(p => p.id === activePipelineId)?.submissions.map(sub => (
                                                             <div key={sub.id} className="bg-slate-900/50 border border-white/5 p-4 rounded-lg hover:border-neo-primary/30 transition-all flex flex-col md:flex-row md:items-center gap-4 group">
                                                                 {/* Status Icon */}
                                                                 <div className="flex-shrink-0">
                                                                     {sub.status === 'PROCESSING' && <div className="w-4 h-4 rounded-full border-2 border-neo-primary border-t-transparent animate-spin"></div>}
                                                                     {sub.status === 'COMPLETED' && <div className="w-4 h-4 rounded-full bg-emerald-500 shadow-[0_0_10px_#10b981]"></div>}
                                                                     {sub.status === 'ERROR' && <div className="w-4 h-4 rounded-full bg-red-500"></div>}
                                                                 </div>
                                                                 
                                                                 {/* Info */}
                                                                 <div className="flex-1 min-w-0 grid grid-cols-2 md:grid-cols-4 gap-4 items-center">
                                                                     <div>
                                                                         <p className="text-[10px] text-slate-500 uppercase">File</p>
                                                                         <p className="text-xs text-slate-300 truncate" title={sub.fileName}>{sub.fileName}</p>
                                                                     </div>
                                                                     <div>
                                                                         <p className="text-[10px] text-slate-500 uppercase">Student</p>
                                                                         <p className="text-sm font-bold text-white truncate">{sub.studentName}</p>
                                                                     </div>
                                                                     <div>
                                                                         <p className="text-[10px] text-slate-500 uppercase">Class</p>
                                                                         <p className="text-xs text-slate-300">{sub.className}</p>
                                                                     </div>
                                                                     <div>
                                                                         <p className="text-[10px] text-slate-500 uppercase">Score</p>
                                                                         <div className="flex items-baseline gap-1">
                                                                             <span className={`text-xl font-display font-bold ${sub.score >= 75 ? 'text-emerald-400' : sub.score >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                                                                                 {sub.status === 'PROCESSING' ? '--' : sub.score}
                                                                             </span>
                                                                             <span className="text-xs text-slate-500">/100</span>
                                                                         </div>
                                                                     </div>
                                                                 </div>

                                                                 {/* Expand/Feedback */}
                                                                 {sub.status === 'COMPLETED' && (
                                                                    <details className="w-full md:w-auto md:ml-auto">
                                                                        <summary className="list-none text-xs text-neo-primary cursor-pointer hover:underline text-right md:text-left mt-2 md:mt-0">
                                                                            VIEW FEEDBACK
                                                                        </summary>
                                                                        <div className="mt-4 pt-4 border-t border-white/5 text-sm text-slate-300 bg-black/20 p-3 rounded">
                                                                            <p className="mb-2"><strong className="text-white">Analysis:</strong> {sub.feedback}</p>
                                                                            {sub.corrections && (
                                                                                <p className="text-xs font-mono text-yellow-500/80 mt-2 border-l-2 border-yellow-500 pl-2">
                                                                                    {sub.corrections}
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                    </details>
                                                                 )}
                                                             </div>
                                                         ))}
                                                     </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                        </div>
                    )}
                </main>
            </div>
            
            <style>{`
                @keyframes fade-in-up {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .text-shadow-glow {
                    text-shadow: 0 0 20px rgba(99,102,241,0.5);
                }
                .animate-fade-in-up {
                    animation: fade-in-up 0.5s ease-out forwards;
                }
            `}</style>
        </NeoBackground>
    );
};

export default Dashboard;
