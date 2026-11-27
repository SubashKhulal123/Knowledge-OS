import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import Card from '../components/UI/Card';
import {
  DocumentTextIcon,
  HeartIcon,
  ArchiveBoxIcon,
  BookmarkIcon,
  TagIcon,
  ClockIcon,
  ChartBarIcon,
  SparklesIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';
import Breadcrumb from '../components/Layout/Breadcrumb';

const Analytics = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const [statsRes, recsRes] = await Promise.all([
        api.get('/analytics/stats'),
        api.get('/analytics/recommendations')
      ]);
      setStats(statsRes.data.data);
      setRecommendations(recsRes.data.data);
      console.log('📊 Analytics loaded:', statsRes.data.data);
      console.log('📚 Recommendations:', recsRes.data.data.length);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { title: 'Total Notes', value: stats?.counts.totalNotes || 0, icon: DocumentTextIcon, color: 'from-blue-500 to-cyan-500' },
    { title: 'Favorites', value: stats?.counts.favoriteNotes || 0, icon: HeartIcon, color: 'from-red-500 to-pink-500' },
    { title: 'Archived', value: stats?.counts.archivedNotes || 0, icon: ArchiveBoxIcon, color: 'from-gray-500 to-gray-600' },
    { title: 'Read Later', value: stats?.counts.readLater || 0, icon: BookmarkIcon, color: 'from-yellow-500 to-orange-500' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  // Calculate max count for activity chart
  const maxActivityCount = stats?.activity ? Math.max(...stats.activity.map(d => d.count), 1) : 1;

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <Breadcrumb />
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold gradient-text mb-2">Analytics Dashboard</h1>
          <p className="text-gray-400">Track your knowledge growth and reading habits</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {statCards.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">{stat.title}</p>
                    <p className="text-3xl font-bold mt-2">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center animate-float`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Reading Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-12"
        >
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                <ClockIcon className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-semibold">Reading Statistics</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-primary">
                  {stats?.readingStats.totalWords?.toLocaleString() || 0}
                </p>
                <p className="text-sm text-gray-400 mt-1">Total Words Written</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-accent">
                  {stats?.readingStats.totalReadingTime || 0}
                </p>
                <p className="text-sm text-gray-400 mt-1">Minutes of Reading</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-success">
                  {stats?.readingStats.averageNoteLength || 0}
                </p>
                <p className="text-sm text-gray-400 mt-1">Average Words/Note</p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Top Tags */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-12"
        >
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <TagIcon className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-semibold">Top Tags</h2>
            </div>
            {stats?.topTags && stats.topTags.length > 0 ? (
              <div className="flex flex-wrap gap-3">
                {stats.topTags.map((tag) => (
                  <div
                    key={tag.name}
                    onClick={() => navigate(`/items?tag=${encodeURIComponent(tag.name)}`)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary/20 border border-primary/30 rounded-full hover:scale-105 transition-transform cursor-pointer"
                  >
                    <TagIcon className="w-4 h-4 text-primary" />
                    <span className="font-medium">{tag.name}</span>
                    <span className="text-xs text-gray-400">({tag.count})</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <TagIcon className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">No tags yet</p>
                <p className="text-sm text-gray-500 mt-2">Start adding tags to your notes!</p>
              </div>
            )}
          </Card>
        </motion.div>

       {/* Activity Timeline */}
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: 0.6 }}
  className="mb-12"
>
  <Card className="p-6">
    <div className="flex items-center gap-3 mb-6">
      <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
        <ChartBarIcon className="w-5 h-5 text-white" />
      </div>
      <h2 className="text-xl font-semibold">Recent Activity</h2>
      <span className="text-xs text-gray-400">(Last 30 Days)</span>
    </div>
    
    {stats?.activity && stats.activity.some(day => day.count > 0) ? (
      <div className="space-y-3">
        {stats.activity.slice(-10).reverse().map((day) => {
          const maxCount = Math.max(...stats.activity.map(d => d.count), 1);
          const percentage = (day.count / maxCount) * 100;
          
          return (
            <div key={day.date} className="flex items-center gap-3">
              {/* Date */}
              <div className="w-24 text-sm text-gray-400">
                {day.date}
              </div>
              
              {/* Bar Container */}
              <div className="flex-1 h-8 bg-gray-700/30 rounded-full overflow-hidden">
                {/* Colored Bar - FIXED: Using inline styles for guaranteed visibility */}
                <div 
                  className="h-full rounded-full flex items-center justify-end px-3 text-xs text-white font-medium"
                  style={{
                    width: `${percentage}%`,
                    background: 'linear-gradient(90deg, #6C63FF, #FF6584)',
                    minWidth: day.count > 0 ? '24px' : '0px'
                  }}
                >
                  {percentage > 20 && (
                    <span className="text-white text-xs">
                      {day.count}
                    </span>
                  )}
                </div>
              </div>
              
              {/* Count */}
              <div className="w-12 text-right text-sm font-medium text-gray-300">
                {day.count}
              </div>
            </div>
          );
        })}
      </div>
    ) : (
      <div className="text-center py-12">
        <ChartBarIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
        <p className="text-gray-400">No activity in the last 30 days</p>
        <p className="text-sm text-gray-500 mt-2">Create your first note to see activity here!</p>
      </div>
    )}
  </Card>
</motion.div>

       {/* Recommendations Section */}
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: 0.7 }}
  className="mb-8"
>
  <Card className="p-6">
    <div className="flex items-center gap-3 mb-6">
      <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center">
        <SparklesIcon className="w-5 h-5 text-white" />
      </div>
      <h2 className="text-xl font-semibold">Recommended for You</h2>
      <span className="text-xs text-gray-400 ml-2">Based on your reading habits</span>
    </div>
    
    {recommendations && recommendations.length > 0 ? (
      <div className="grid grid-cols-1 gap-4">
        {recommendations.map((rec) => (
          <div
            key={rec._id}
            onClick={() => navigate(`/items/${rec._id}`)}
            className="p-4 bg-surface/50 rounded-xl hover:bg-surface transition-all cursor-pointer group border border-white/10 hover:border-primary/30"
          >
            <div className="flex items-start gap-4">
              {/* Image or Icon */}
              <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0 overflow-hidden">
                {rec.images && rec.images.length > 0 ? (
                  <img 
                    src={rec.images[0].data} 
                    alt={rec.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <DocumentTextIcon className="w-7 h-7 text-primary" />
                )}
              </div>
              
              {/* Content */}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-lg group-hover:text-primary transition-colors line-clamp-1">
                  {rec.title}
                </h3>
                <p className="text-sm text-gray-400 line-clamp-2 mt-1">
                  {rec.content}
                </p>
                {rec.tags && rec.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {rec.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="text-xs px-2 py-0.5 bg-primary/10 rounded-full text-primary">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              
              {/* Read icon */}
              <BookmarkIcon className="w-5 h-5 text-gray-500 group-hover:text-primary transition-colors flex-shrink-0 mt-1" />
            </div>
          </div>
        ))}
      </div>
    ) : (
      <div className="text-center py-12">
        <SparklesIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
        <p className="text-gray-400">No recommendations yet</p>
        <p className="text-sm text-gray-500 mt-2">
          Mark notes as <span className="text-primary">"Read Later"</span> to get personalized recommendations!
        </p>
      </div>
    )}
  </Card>
</motion.div>
      </div>
    </div>
  );
};

export default Analytics;