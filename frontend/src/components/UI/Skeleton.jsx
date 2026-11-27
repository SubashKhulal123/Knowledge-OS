import React from 'react';

export const SkeletonCard = () => (
    <div className="glass-card p-6 animate-pulse">
        <div className="h-32 bg-white/10 rounded-lg mb-3" />
        <div className="h-4 bg-white/10 rounded w-3/4 mb-3" />
        <div className="h-3 bg-white/10 rounded w-full mb-2" />
        <div className="h-3 bg-white/10 rounded w-2/3" />
    </div>
);

export const SkeletonStats = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => (
            <div key={i} className="glass-card p-6 animate-pulse">
                <div className="flex justify-between">
                    <div className="space-y-2">
                        <div className="h-3 bg-white/10 rounded w-16" />
                        <div className="h-8 bg-white/10 rounded w-12" />
                    </div>
                    <div className="w-12 h-12 bg-white/10 rounded-xl" />
                </div>
            </div>
        ))}
    </div>
);