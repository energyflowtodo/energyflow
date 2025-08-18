import React, { useEffect, useRef, useState, SVGProps, CSSProperties } from 'react';
import * as Icons from './Icons';
import { cn } from '../lib/utils';

interface LandingPageProps {
  onEnter: () => void;
}

interface AnimatedSectionProps {
    children: React.ReactNode;
    className?: string;
    style?: CSSProperties;
}

const AnimatedSection: React.FC<AnimatedSectionProps> = ({ children, className, style }) => {
    const ref = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.unobserve(entry.target);
                }
            },
            { threshold: 0.1 }
        );

        if (ref.current) {
            observer.observe(ref.current);
        }

        return () => {
            if (ref.current) {
                observer.unobserve(ref.current);
            }
        };
    }, []);

    return (
        <div
            ref={ref}
            className={cn('transition-opacity duration-1000', isVisible ? 'opacity-100 animate-fade-in-up' : 'opacity-0', className)}
            style={style}
        >
            {children}
        </div>
    );
};

const HeroIllustration: React.FC = () => (
    <div className="relative w-full max-w-lg h-80" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent rounded-full blur-3xl"></div>
        <div 
            className="absolute top-10 left-10 w-48 h-48 bg-card rounded-2xl shadow-lg p-4 animate-float" 
            style={{ animationDelay: '0s' }}
        >
            <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-deep-focus"></div>
                <div className="w-2/3 h-3 rounded-full bg-muted"></div>
            </div>
            <div className="w-full h-3 rounded-full bg-muted mt-3"></div>
            <div className="w-1/2 h-3 rounded-full bg-muted mt-3"></div>
        </div>
        <div 
            className="absolute top-20 right-5 w-40 h-40 bg-card rounded-2xl shadow-lg p-4 animate-float" 
            style={{ animationDelay: '1s' }}
        >
             <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-creative"></div>
                <div className="w-2/3 h-3 rounded-full bg-muted"></div>
            </div>
            <div className="w-full h-3 rounded-full bg-muted mt-3"></div>
        </div>
        <div 
            className="absolute bottom-10 left-20 w-32 h-32 bg-card rounded-2xl shadow-lg p-3 animate-float" 
            style={{ animationDelay: '2s' }}
        >
             <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-shallow"></div>
                <div className="w-2/3 h-2.5 rounded-full bg-muted"></div>
            </div>
             <div className="w-full h-2.5 rounded-full bg-muted mt-2"></div>
        </div>
    </div>
);


const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({ icon, title, description }) => (
    <div className="bg-card/50 p-6 rounded-xl border border-border/50 text-center flex flex-col items-center group transition-all duration-300 hover:border-primary/20 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4 transition-all duration-300 group-hover:scale-110 group-hover:bg-primary/20">
            {icon}
        </div>
        <h3 className="text-xl font-bold text-foreground">{title}</h3>
        <p className="text-muted-foreground mt-2 flex-grow">{description}</p>
    </div>
);


export const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden">
        <header className="absolute top-0 left-0 right-0 z-10 py-4">
            <div className="container mx-auto px-4 flex justify-between items-center">
                 <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-deep-focus via-creative to-recovery">
                    EnergyFlow
                </h1>
                <button
                    onClick={onEnter}
                    className="hidden sm:inline-block px-5 py-2 text-sm font-semibold rounded-lg bg-primary text-primary-foreground shadow-md hover:bg-primary/90 transition-transform hover:scale-105"
                >
                    Launch App
                </button>
            </div>
        </header>

        <main>
            {/* Hero Section */}
            <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-28 text-center">
                <div className="container mx-auto px-4">
                     <AnimatedSection>
                        <h1 className="text-4xl lg:text-6xl font-extrabold text-foreground tracking-tight">
                            Find Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-deep-focus via-creative to-recovery">Flow</span>. Master Your Day.
                        </h1>
                        <p className="mt-6 max-w-2xl mx-auto text-lg lg:text-xl text-muted-foreground">
                            EnergyFlow is the mindful productivity app that aligns your tasks with your natural energy cycles, helping you achieve more with less stress.
                        </p>
                        <div className="mt-10">
                            <button
                                onClick={onEnter}
                                className="px-8 py-4 text-lg font-bold rounded-xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90 transition-transform hover:scale-105"
                            >
                                Get Started for Free
                            </button>
                        </div>
                    </AnimatedSection>
                    <AnimatedSection className="mt-16 flex justify-center">
                         <HeroIllustration />
                    </AnimatedSection>
                </div>
            </section>
            
            {/* Features Section */}
            <section className="py-20 lg:py-28 bg-muted/30">
                <div className="container mx-auto px-4">
                    <AnimatedSection className="text-center">
                        <h2 className="text-3xl lg:text-4xl font-bold text-foreground">A smarter way to be productive</h2>
                        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                            Stop fighting your energy. Start working with it.
                        </p>
                    </AnimatedSection>
                    <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        <AnimatedSection><FeatureCard icon={<Icons.FlameIcon className="w-7 h-7" />} title="Energy Matching" description="Categorize tasks by energy level—Deep Focus, Creative, Shallow, or Recovery—and tackle them when you're best equipped." /></AnimatedSection>
                        <AnimatedSection style={{ animationDelay: '200ms'}}><FeatureCard icon={<Icons.PieChartIcon className="w-7 h-7" />} title="Visual Dashboard" description="Get a clear overview of your progress, streaks, and energy distribution with our beautiful and insightful dashboard." /></AnimatedSection>
                        <AnimatedSection style={{ animationDelay: '400ms'}}><FeatureCard icon={<Icons.LayoutGridIcon className="w-7 h-7" />} title="Flexible Views" description="Organize your tasks your way. Seamlessly switch between a classic list, a kanban-style board, and your main dashboard." /></AnimatedSection>
                        <AnimatedSection style={{ animationDelay: '600ms'}}><FeatureCard icon={<Icons.CoffeeIcon className="w-7 h-7" />} title="Mindful Tools" description="Stay centered with a built-in Pomodoro timer, daily focus goals, and motivational quotes to inspire your day." /></AnimatedSection>
                    </div>
                </div>
            </section>
            
            {/* How It Works Section */}
            <section className="py-20 lg:py-28">
                <div className="container mx-auto px-4">
                    <AnimatedSection className="text-center">
                         <h2 className="text-3xl lg:text-4xl font-bold text-foreground">Three Steps to Effortless Flow</h2>
                    </AnimatedSection>
                    <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 text-center">
                        <AnimatedSection>
                            <div className="text-6xl font-bold text-primary/20 mb-4">01</div>
                            <h3 className="text-xl font-bold text-foreground">Plan & Categorize</h3>
                            <p className="text-muted-foreground mt-2">Add your tasks and assign an energy level. Set the stage for a productive day.</p>
                        </AnimatedSection>
                         <AnimatedSection style={{ animationDelay: '200ms'}}>
                            <div className="text-6xl font-bold text-primary/20 mb-4">02</div>
                            <h3 className="text-xl font-bold text-foreground">Match Your Moment</h3>
                            <p className="text-muted-foreground mt-2">Feeling sharp? Tackle a Deep Focus task. In a lull? Choose a Recovery item.</p>
                        </AnimatedSection>
                         <AnimatedSection style={{ animationDelay: '400ms'}}>
                            <div className="text-6xl font-bold text-primary/20 mb-4">03</div>
                            <h3 className="text-xl font-bold text-foreground">Achieve & Reflect</h3>
                            <p className="text-muted-foreground mt-2">Complete tasks with less friction and watch your productivity stats soar.</p>
                        </AnimatedSection>
                    </div>
                </div>
            </section>
            
            {/* Final CTA */}
            <section className="py-20 lg:py-28 bg-muted/30">
                <div className="container mx-auto px-4 text-center">
                    <AnimatedSection>
                        <h2 className="text-3xl lg:text-4xl font-bold text-foreground">Ready to unlock your most productive self?</h2>
                        <p className="mt-4 max-w-xl mx-auto text-lg text-muted-foreground">
                            No sign-up required. Your data is stored locally on your device.
                        </p>
                        <div className="mt-10">
                            <button
                                onClick={onEnter}
                                className="px-8 py-4 text-lg font-bold rounded-xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90 transition-transform hover:scale-105"
                            >
                                Launch EnergyFlow Now
                            </button>
                        </div>
                    </AnimatedSection>
                </div>
            </section>
        </main>
        
        <footer className="py-8 bg-background border-t border-border">
            <div className="container mx-auto px-4 text-center text-muted-foreground text-sm">
                &copy; {new Date().getFullYear()} EnergyFlow. All Rights Reserved.
            </div>
        </footer>
    </div>
  );
};