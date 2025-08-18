import React from 'react';

const SkeletonBar: React.FC<{ width?: string; height?: string; className?: string }> = ({ width = '100%', height = '1rem', className = '' }) => (
    <div
        style={{ width, height }}
        className={`bg-muted/80 rounded-md animate-skeleton-pulse ${className}`}
    ></div>
);

export const SkeletonLoader: React.FC = () => {
    return (
        <div className="min-h-screen p-4 sm:p-6 lg:p-8 flex flex-col">
            <div className="container mx-auto max-w-4xl flex-grow">
                {/* Header Skeleton */}
                <header className="space-y-4">
                    <div className="flex justify-between items-center">
                        <div className="w-1/3 space-y-2">
                            <SkeletonBar width="70%" height="2rem" />
                            <SkeletonBar width="90%" height="1rem" />
                        </div>
                        <div className="flex items-center gap-2">
                            <SkeletonBar width="2.5rem" height="2.5rem" className="rounded-full" />
                            <SkeletonBar width="2.5rem" height="2.5rem" className="rounded-full" />
                            <SkeletonBar width="2.5rem" height="2.5rem" className="rounded-full" />
                        </div>
                    </div>
                    <SkeletonBar height="2.5rem" />
                </header>

                <main className="mt-8">
                    {/* Add Task Skeleton */}
                    <div className="bg-muted/50 p-4 rounded-lg space-y-4">
                        <div className="flex items-center gap-3">
                            <SkeletonBar height="1.75rem" />
                        </div>
                        <div className="flex justify-between">
                            <SkeletonBar width="40%" height="1.5rem" />
                            <SkeletonBar width="20%" height="1.5rem" />
                        </div>
                    </div>

                    {/* Search & Filters Skeleton */}
                    <div className="mt-6">
                        <SkeletonBar height="2.5rem" />
                    </div>
                    <div className="my-4 flex justify-end">
                        <SkeletonBar width="30%" height="2.25rem" />
                    </div>

                    {/* Progress Skeleton */}
                    <div className="my-6 p-4 bg-muted/50 rounded-lg">
                        <SkeletonBar height="1rem" width="40%" />
                        <SkeletonBar height="0.5rem" className="mt-2" />
                    </div>

                    {/* Task List Skeleton */}
                    <div className="mt-4 space-y-3">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                                <SkeletonBar width="1.5rem" height="1.5rem" className="rounded-full mt-1" />
                                <div className="flex-1 space-y-2">
                                    <SkeletonBar height="1.25rem" width="80%" />
                                    <SkeletonBar height="0.75rem" width="50%" />
                                </div>
                            </div>
                        ))}
                    </div>
                </main>
            </div>
        </div>
    );
};
