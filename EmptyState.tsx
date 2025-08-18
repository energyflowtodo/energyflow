
import React from 'react';
import { Theme } from '../App';

// Default Illustrations
const DefaultLightIllustration = () => (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="60" cy="60" r="56" fill="#F1F5F9"/>
        <path d="M40 90C40 75 80 75 80 90" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round"/>
        <circle cx="48" cy="65" r="4" fill="#475569"/>
        <circle cx="72" cy="65" r="4" fill="#475569"/>
        <path d="M30 45C40 30 80 30 90 45" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 8"/>
    </svg>
);
const DefaultDarkIllustration = () => (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="60" cy="60" r="56" fill="#1E293B"/>
        <path d="M40 90C40 75 80 75 80 90" stroke="#475569" strokeWidth="4" strokeLinecap="round"/>
        <circle cx="48" cy="65" r="4" fill="#E2E8F0"/>
        <circle cx="72" cy="65" r="4" fill="#E2E8F0"/>
        <path d="M30 45C40 30 80 30 90 45" stroke="#475569" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 8"/>
    </svg>
);
const DefaultDuskIllustration = () => (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="60" cy="60" r="56" fill="#2F2545"/>
        <path d="M40 90C40 75 80 75 80 90" stroke="#5C4D78" strokeWidth="4" strokeLinecap="round"/>
        <circle cx="48" cy="65" r="4" fill="#FBBF24"/>
        <circle cx="72" cy="65" r="4" fill="#FBBF24"/>
        <path d="M30 45C40 30 80 30 90 45" stroke="#5C4D78" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 8"/>
    </svg>
);
const DefaultForestIllustration = () => (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="60" cy="60" r="56" fill="#243528"/>
        <path d="M40 90C40 75 80 75 80 90" stroke="#4A5C4F" strokeWidth="4" strokeLinecap="round"/>
        <circle cx="48" cy="65" r="4" fill="#A7F3D0"/>
        <circle cx="72" cy="65" r="4" fill="#A7F3D0"/>
        <path d="M30 45C40 30 80 30 90 45" stroke="#4A5C4F" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 8"/>
    </svg>
);
const DefaultOceanIllustration = () => (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="60" cy="60" r="56" fill="#1e293b"/>
        <path d="M40 90C40 75 80 75 80 90" stroke="#475569" strokeWidth="4" strokeLinecap="round"/>
        <circle cx="48" cy="65" r="4" fill="#22d3ee"/>
        <circle cx="72" cy="65" r="4" fill="#22d3ee"/>
        <path d="M30 45C40 30 80 30 90 45" stroke="#475569" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 8"/>
    </svg>
);


// Today Illustrations
const TodayLightIllustration = () => (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M35 55H85C90.5228 55 95 59.4772 95 65V85C95 90.5228 90.5228 95 85 95H35C29.4772 95 25 90.5228 25 85V65C25 59.4772 29.4772 55 35 55Z" fill="#F1F5F9"/>
        <path d="M80 65H85C90.5228 65 95 69.4772 95 75V75C95 80.5228 90.5228 85 85 85H80V65Z" fill="#E2E8F0"/>
        <path className="steam" d="M40 30C40 20 45 20 45 30C45 40 50 40 50 30" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" style={{animationDelay: '0s'}}/>
        <path className="steam" d="M55 45C55 35 60 35 60 45C60 55 65 55 65 45" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" style={{animationDelay: '0.5s'}}/>
        <path className="steam" d="M70 35C70 25 75 25 75 35C75 45 80 45 80 35" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" style={{animationDelay: '1s'}}/>
    </svg>
);
const TodayDarkIllustration = () => (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M35 55H85C90.5228 55 95 59.4772 95 65V85C95 90.5228 90.5228 95 85 95H35C29.4772 95 25 90.5228 25 85V65C25 59.4772 29.4772 55 35 55Z" fill="#1E293B"/>
        <path d="M80 65H85C90.5228 65 95 69.4772 95 75V75C95 80.5228 90.5228 85 85 85H80V65Z" fill="#334155"/>
        <path className="steam" d="M40 30C40 20 45 20 45 30C45 40 50 40 50 30" stroke="#475569" strokeWidth="4" strokeLinecap="round" style={{animationDelay: '0s'}}/>
        <path className="steam" d="M55 45C55 35 60 35 60 45C60 55 65 55 65 45" stroke="#475569" strokeWidth="4" strokeLinecap="round" style={{animationDelay: '0.5s'}}/>
        <path className="steam" d="M70 35C70 25 75 25 75 35C75 45 80 45 80 35" stroke="#475569" strokeWidth="4" strokeLinecap="round" style={{animationDelay: '1s'}}/>
    </svg>
);
const TodayDuskIllustration = () => (
     <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M35 55H85C90.5228 55 95 59.4772 95 65V85C95 90.5228 90.5228 95 85 95H35C29.4772 95 25 90.5228 25 85V65C25 59.4772 29.4772 55 35 55Z" fill="#2F2545"/>
        <path d="M80 65H85C90.5228 65 95 69.4772 95 75V75C95 80.5228 90.5228 85 85 85H80V65Z" fill="#463964"/>
        <path className="steam" d="M40 30C40 20 45 20 45 30C45 40 50 40 50 30" stroke="#5C4D78" strokeWidth="4" strokeLinecap="round" style={{animationDelay: '0s'}}/>
        <path className="steam" d="M55 45C55 35 60 35 60 45C60 55 65 55 65 45" stroke="#5C4D78" strokeWidth="4" strokeLinecap="round" style={{animationDelay: '0.5s'}}/>
        <path className="steam" d="M70 35C70 25 75 25 75 35C75 45 80 45 80 35" stroke="#5C4D78" strokeWidth="4" strokeLinecap="round" style={{animationDelay: '1s'}}/>
    </svg>
);
const TodayForestIllustration = () => (
     <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M35 55H85C90.5228 55 95 59.4772 95 65V85C95 90.5228 90.5228 95 85 95H35C29.4772 95 25 90.5228 25 85V65C25 59.4772 29.4772 55 35 55Z" fill="#243528"/>
        <path d="M80 65H85C90.5228 65 95 69.4772 95 75V75C95 80.5228 90.5228 85 85 85H80V65Z" fill="#364D3A"/>
        <path className="steam" d="M40 30C40 20 45 20 45 30C45 40 50 40 50 30" stroke="#4A5C4F" strokeWidth="4" strokeLinecap="round" style={{animationDelay: '0s'}}/>
        <path className="steam" d="M55 45C55 35 60 35 60 45C60 55 65 55 65 45" stroke="#4A5C4F" strokeWidth="4" strokeLinecap="round" style={{animationDelay: '0.5s'}}/>
        <path className="steam" d="M70 35C70 25 75 25 75 35C75 45 80 45 80 35" stroke="#4A5C4F" strokeWidth="4" strokeLinecap="round" style={{animationDelay: '1s'}}/>
    </svg>
);
const TodayOceanIllustration = () => (
     <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M35 55H85C90.5228 55 95 59.4772 95 65V85C95 90.5228 90.5228 95 85 95H35C29.4772 95 25 90.5228 25 85V65C25 59.4772 29.4772 55 35 55Z" fill="#1e293b"/>
        <path d="M80 65H85C90.5228 65 95 69.4772 95 75V75C95 80.5228 90.5228 85 85 85H80V65Z" fill="#0f172a"/>
        <path className="steam" d="M40 30C40 20 45 20 45 30C45 40 50 40 50 30" stroke="#475569" strokeWidth="4" strokeLinecap="round" style={{animationDelay: '0s'}}/>
        <path className="steam" d="M55 45C55 35 60 35 60 45C60 55 65 55 65 45" stroke="#475569" strokeWidth="4" strokeLinecap="round" style={{animationDelay: '0.5s'}}/>
        <path className="steam" d="M70 35C70 25 75 25 75 35C75 45 80 45 80 35" stroke="#475569" strokeWidth="4" strokeLinecap="round" style={{animationDelay: '1s'}}/>
    </svg>
);


const illustrationsDefault: { [key in Theme]: React.FC } = {
    light: DefaultLightIllustration, dark: DefaultDarkIllustration, dusk: DefaultDuskIllustration, forest: DefaultForestIllustration, ocean: DefaultOceanIllustration
};
const illustrationsToday: { [key in Theme]: React.FC } = {
    light: TodayLightIllustration, dark: TodayDarkIllustration, dusk: TodayDuskIllustration, forest: TodayForestIllustration, ocean: TodayOceanIllustration
};

interface EmptyStateProps {
    theme: Theme;
    context: 'default' | 'today';
    onActionClick: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = React.memo(({ theme, context, onActionClick }) => {
    const Illustration = context === 'today' 
        ? illustrationsToday[theme] 
        : illustrationsDefault[theme];

    const title = context === 'today' 
        ? "All clear for today!"
        : "A clear space for a clear mind.";

    const message = context === 'today'
        ? "No tasks due. Time for a well-deserved break or to plan your next move."
        : "Ready to find your flow? Let's get started on your first task.";

    const buttonText = context === 'today'
        ? "Add a Task for Later"
        : "Add Your First Task";

    return (
        <div className="text-center py-16 px-4 flex flex-col items-center animate-slide-in-bottom">
            <div className="mb-6">
                <Illustration />
            </div>
            <h3 className="text-xl font-semibold text-foreground">{title}</h3>
            <p className="text-muted-foreground mt-2 max-w-sm mx-auto">
                {message}
            </p>
             <div className="text-center mt-6">
                <button
                    onClick={onActionClick}
                    className="px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 bg-primary text-primary-foreground shadow-md hover:bg-primary/90"
                >
                    {buttonText}
                </button>
            </div>
        </div>
    );
});
