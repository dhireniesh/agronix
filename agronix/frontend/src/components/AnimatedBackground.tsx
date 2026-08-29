import { useEffect, useState } from 'react';

interface Props {
    children: React.ReactNode;
    type?: 'login' | 'dashboard';
}

const AnimatedBackground = ({ children, type = 'login' }: Props) => {
    const [offset, setOffset] = useState({ x: 0, y: 0 });

    // Parallax Effect on Mouse Move
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            const x = (e.clientX / window.innerWidth) * 20;
            const y = (e.clientY / window.innerHeight) * 20;
            setOffset({ x, y });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    if (type === 'login') {
        return (
            <div className="relative w-full h-screen overflow-hidden bg-green-900">
                {/* 1. Hero Background (Farmer) with Ken Burns Effect */}
                <div
                    className="absolute inset-0 z-0 animate-ken-burns"
                    style={{
                        backgroundImage: `url('/images/farmer-hero.png')`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                />

                {/* 2. Overlay Gradient for readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 z-0" />

                {/* 3. Sun Rays / Atmospheric Effects */}
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-yellow-400/20 rounded-full blur-[100px] animate-sun-ray z-0 translate-x-1/2 -translate-y-1/2" />

                {/* 4. Floating Particles (Pollen/Dust) */}
                <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                    {[...Array(5)].map((_, i) => (
                        <div
                            key={i}
                            className="absolute bg-white/40 rounded-full blur-[1px] animate-float-slow"
                            style={{
                                width: Math.random() * 6 + 2 + 'px',
                                height: Math.random() * 6 + 2 + 'px',
                                top: Math.random() * 100 + '%',
                                left: Math.random() * 100 + '%',
                                animationDelay: Math.random() * 5 + 's',
                                opacity: Math.random() * 0.5 + 0.2
                            }}
                        />
                    ))}
                </div>

                {/* 5. Content Container */}
                <div className="relative z-10 flex items-center justify-center h-full w-full">
                    {children}
                </div>
            </div>
        );
    }

    // Dashboard / Internal Page Background
    return (
        <>
            {/* 1. BACKGROUND LAYER (Fixed, Isolated, Sharp) */}
            <div className="bg-layer">
                {/* Enhanced Background Image */}
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: `url('/images/field-bg.png')`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        transform: `translate(${offset.x * -0.1}px, ${offset.y * -0.1}px)`,
                        // Step 1: Color Correction (Vibrancy)
                        filter: 'contrast(1.15) saturate(1.2) brightness(1.05)',
                    }}
                />

                {/* Step 2: Light Overlay for Text Readability (No Blur) */}
                <div className="absolute inset-0 bg-gradient-to-t from-white/40 via-white/20 to-transparent" />

                {/* Step 3: Sharp Floating Particles */}
                <div className="absolute inset-0 overflow-hidden">
                    {[...Array(8)].map((_, i) => (
                        <div
                            key={i}
                            className="absolute bg-green-600 rounded-full animate-float-slow" /* Darker green for contrast against light overlay */
                            style={{
                                width: Math.random() * 3 + 2 + 'px',
                                height: Math.random() * 3 + 2 + 'px',
                                top: Math.random() * 100 + '%',
                                left: Math.random() * 100 + '%',
                                animationDelay: Math.random() * 5 + 's',
                                opacity: 0.8
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* 3. CONTENT LAYER (Relative) */}
            <div className="content-layer">
                {children}
            </div>
        </>
    );
};

export default AnimatedBackground;
