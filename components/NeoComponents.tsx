import React, { ReactNode, useEffect, useRef } from 'react';

// --- Dynamic Background Component (Canvas Constellation) ---
export const NeoBackground: React.FC<{ children: ReactNode }> = ({ children }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = window.innerWidth;
        let height = window.innerHeight;
        let particles: Particle[] = [];
        let animationFrameId: number;

        // Configuration
        const PARTICLE_DENSITY = 120; // Lower number = more particles
        const CONNECT_DISTANCE = 110;
        const MOVE_SPEED_MIN = 0.3;
        const MOVE_SPEED_MAX = 0.8;

        // Resize handler
        const resize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
            initParticles();
        };

        class Particle {
            x: number;
            y: number;
            vx: number;
            vy: number;
            size: number;
            color: string;

            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.vx = (Math.random() - 0.5) * 0.2; // Slight horizontal drift
                this.vy = Math.random() * (MOVE_SPEED_MAX - MOVE_SPEED_MIN) + MOVE_SPEED_MIN; // Downward movement
                
                // Random size: Tiny, Medium, Large
                const rand = Math.random();
                if (rand > 0.95) {
                    this.size = Math.random() * 1.5 + 2; // Large (GLOWING HUB)
                } else if (rand > 0.7) {
                    this.size = Math.random() * 1 + 1; // Medium
                } else {
                    this.size = Math.random() * 0.8 + 0.5; // Tiny
                }

                // Color slight variations
                this.color = `rgba(${14 + Math.random() * 20}, ${165 + Math.random() * 50}, ${233}, ${Math.random() * 0.5 + 0.5})`;
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;

                // Wrap around screen
                if (this.y > height) {
                    this.y = -10;
                    this.x = Math.random() * width;
                }
                if (this.x > width) this.x = 0;
                if (this.x < 0) this.x = width;
            }

            draw() {
                if (!ctx) return;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = "white";
                
                // Glow Effect
                ctx.shadowBlur = this.size * 5;
                ctx.shadowColor = "#0ea5e9"; // Neo Primary Cyan
                
                ctx.fill();
                ctx.shadowBlur = 0; // Reset shadow for lines
            }
        }

        const initParticles = () => {
            particles = [];
            const particleCount = (width * height) / (PARTICLE_DENSITY * PARTICLE_DENSITY);
            for (let i = 0; i < particleCount; i++) {
                particles.push(new Particle());
            }
        };

        const animate = () => {
            if (!ctx) return;
            ctx.clearRect(0, 0, width, height);

            // 1. Update and Draw Particles
            particles.forEach(p => {
                p.update();
                p.draw();
            });

            // 2. Draw Connections (Constellations)
            ctx.lineWidth = 0.4;
            for (let i = 0; i < particles.length; i++) {
                for (let j = i; j < particles.length; j++) {
                    const p1 = particles[i];
                    const p2 = particles[j];
                    const dx = p1.x - p2.x;
                    const dy = p1.y - p2.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < CONNECT_DISTANCE) {
                        ctx.beginPath();
                        // Opacity based on distance (fades out as they get further)
                        const opacity = 1 - (distance / CONNECT_DISTANCE);
                        ctx.strokeStyle = `rgba(14, 165, 233, ${opacity * 0.4})`; // Cyan lines
                        ctx.moveTo(p1.x, p1.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.stroke();
                        
                        // Add a tiny extra glow at intersections occasionally
                        if (opacity > 0.8 && Math.random() > 0.995) {
                             ctx.beginPath();
                             ctx.arc((p1.x + p2.x)/2, (p1.y + p2.y)/2, 1, 0, Math.PI*2);
                             ctx.fillStyle = "#fff";
                             ctx.shadowBlur = 10;
                             ctx.shadowColor = "#fff";
                             ctx.fill();
                             ctx.shadowBlur = 0;
                        }
                    }
                }
            }

            animationFrameId = requestAnimationFrame(animate);
        };

        window.addEventListener('resize', resize);
        resize();
        animate();

        return () => {
            window.removeEventListener('resize', resize);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <div className="min-h-screen bg-neo-dark relative overflow-hidden text-slate-200 selection:bg-neo-primary/30">
            {/* Deep Space Gradient Base */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#020617] via-[#0f172a] to-[#020617] opacity-90 z-0"></div>

            {/* Canvas for Constellation Effect */}
            <canvas 
                ref={canvasRef} 
                className="absolute inset-0 z-0 pointer-events-none opacity-60"
            />

            {/* Subtle Vignette Overlay */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(2,6,23,0.8)_100%)] z-0 pointer-events-none"></div>

            {/* Content */}
            <div className="relative z-10 w-full h-full">
                {children}
            </div>
        </div>
    );
};

// --- Neo Button ---
interface NeoButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost';
    isLoading?: boolean;
}

export const NeoButton: React.FC<NeoButtonProps> = ({ children, variant = 'primary', isLoading, className, ...props }) => {
    // Base styles
    let variantStyles = "";
    
    switch(variant) {
        case 'primary':
            variantStyles = "bg-neo-primary text-black hover:shadow-[0_0_20px_rgba(14,165,233,0.6)] hover:bg-cyan-400 border border-neo-primary";
            break;
        case 'secondary':
            variantStyles = "bg-neo-secondary text-black hover:shadow-[0_0_20px_rgba(16,185,129,0.6)] hover:bg-emerald-400 border border-neo-secondary";
            break;
        case 'accent':
            variantStyles = "bg-neo-accent text-white hover:shadow-[0_0_20px_rgba(99,102,241,0.6)] hover:bg-indigo-500 border border-neo-accent";
            break;
        case 'outline':
            variantStyles = "bg-transparent text-neo-primary border border-neo-primary/50 hover:bg-neo-primary/10 hover:border-neo-primary hover:shadow-[0_0_15px_rgba(14,165,233,0.3)]";
            break;
        case 'ghost':
            variantStyles = "bg-transparent text-slate-400 hover:text-white hover:bg-white/5";
            break;
    }

    return (
        <button 
            className={`
                relative px-6 py-3 rounded-lg font-display font-semibold tracking-wide
                transition-all duration-300 transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed
                ${variantStyles}
                ${className || ''}
            `} 
            {...props}
        >
            {isLoading ? (
                <div className="flex items-center justify-center space-x-2">
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Processing...</span>
                </div>
            ) : children}
        </button>
    );
};

// --- Neo Card ---
export const NeoCard: React.FC<{ children: ReactNode; className?: string; glowing?: boolean }> = ({ children, className, glowing }) => (
    <div className={`
        relative backdrop-blur-xl bg-neo-glass border border-white/5 rounded-xl p-6 
        ${glowing ? 'shadow-[0_0_30px_rgba(14,165,233,0.15)]' : 'shadow-xl'}
        neo-border
        ${className || ''}
    `}>
        {/* Corner Accents */}
        <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-neo-primary rounded-tl-md opacity-50"></div>
        <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-neo-primary rounded-tr-md opacity-50"></div>
        <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-neo-primary rounded-bl-md opacity-50"></div>
        <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-neo-primary rounded-br-md opacity-50"></div>
        
        {children}
    </div>
);

// --- Neo Input ---
export const NeoInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
    <div className="relative group">
        <input 
            {...props}
            className={`
                w-full bg-slate-900/50 border border-slate-700/50 rounded-lg px-4 py-3 
                text-white placeholder-slate-500
                focus:outline-none focus:border-neo-primary focus:ring-1 focus:ring-neo-primary 
                transition-all duration-300
                hover:border-slate-600
                ${props.className || ''}
            `}
        />
        <div className="absolute bottom-0 left-2 right-2 h-[1px] bg-gradient-to-r from-transparent via-neo-primary to-transparent opacity-0 group-hover:opacity-50 transition-opacity"></div>
    </div>
);

// --- Neo Text Area ---
export const NeoTextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => (
    <div className="relative group">
        <textarea 
            {...props}
            className={`
                w-full bg-slate-900/50 border border-slate-700/50 rounded-lg px-4 py-3 
                text-white placeholder-slate-500
                focus:outline-none focus:border-neo-primary focus:ring-1 focus:ring-neo-primary 
                transition-all duration-300
                hover:border-slate-600
                ${props.className || ''}
            `}
        />
    </div>
);