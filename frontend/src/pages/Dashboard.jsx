

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { itemsAPI } from '../services/api';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import {
  DocumentTextIcon,
  HeartIcon,
  ArchiveBoxIcon,
  BookmarkIcon,
  ClockIcon,
  TagIcon,
  SparklesIcon,
  ChartBarIcon,
  PlusIcon,
  PhotoIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';
import Breadcrumb from '../components/Layout/Breadcrumb';

const Dashboard = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    favorites: 0,
    archived: 0,
    readLater: 0,
    totalImages: 0
  });

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
        // Fetch ALL items including archived for stats
        const allItemsResponse = await itemsAPI.getAll({ limit: 1000 });
        const allItems = allItemsResponse.data.data || [];
        
        // Calculate stats from ALL items
        const totalActive = allItems.filter(i => !i.archived).length;
        const favorites = allItems.filter(i => i.favorite === true && !i.archived).length;
        const archived = allItems.filter(i => i.archived === true).length;
        const readLater = allItems.filter(i => i.readLater === true && !i.archived).length;
        const totalImages = allItems.reduce((sum, i) => sum + (i.images?.length || 0), 0);
        
        setStats({
            total: totalActive,
            favorites: favorites,
            archived: archived,
            readLater: readLater,
            totalImages: totalImages
        });
        
        // Fetch recent active items for display
        const recentResponse = await itemsAPI.getAll({ limit: 6 });
        setItems(recentResponse.data.data || []);
        
        console.log('Dashboard Stats:', { totalActive, favorites, archived, readLater, totalImages });
    } catch (error) {
        console.error('Failed to load items:', error);
        toast.error('Failed to load items');
    } finally {
        setLoading(false);
    }
  };

  const statCards = [
    { title: 'Total Notes', value: stats.total, icon: DocumentTextIcon, color: 'from-blue-500 to-cyan-500' },
    { title: 'Favorites', value: stats.favorites, icon: HeartIcon, color: 'from-red-500 to-pink-500' },
    { title: 'Archived', value: stats.archived, icon: ArchiveBoxIcon, color: 'from-gray-500 to-gray-600' },
    { title: 'Read Later', value: stats.readLater, icon: BookmarkIcon, color: 'from-yellow-500 to-orange-500' },
  ];

  const quickAccessItems = [
    { title: 'AI Search', icon: SparklesIcon, path: '/search', color: 'from-purple-500 to-pink-500', description: 'Smart semantic search' },
    { title: 'All Notes', icon: DocumentTextIcon, path: '/items', color: 'from-blue-500 to-cyan-500', description: 'Browse your collection' },
    { title: 'Analytics', icon: ChartBarIcon, path: '/analytics', color: 'from-orange-500 to-red-500', description: 'View insights' },
    { title: 'New Note', icon: PlusIcon, path: '/items/new', color: 'from-green-500 to-emerald-500', description: 'Create content' },
  ];

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    const intervals = {
      year: 31536000,
      month: 2592000,
      week: 604800,
      day: 86400,
      hour: 3600,
      minute: 60
    };
    
    for (const [unit, secondsInUnit] of Object.entries(intervals)) {
      const interval = Math.floor(seconds / secondsInUnit);
      if (interval >= 1) {
        return `${interval} ${unit}${interval === 1 ? '' : 's'} ago`;
      }
    }
    return 'Just now';
  };

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
       <Breadcrumb />
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4">
            Welcome back! 👋
          </h1>
          <p className="text-gray-400 text-lg">
            Here's what's happening with your knowledge base
          </p>
          {stats.totalImages > 0 && (
            <div className="mt-2 flex items-center gap-2 text-sm text-primary">
              <PhotoIcon className="w-4 h-4" />
              <span>{stats.totalImages} image{stats.totalImages !== 1 ? 's' : ''} in your collection</span>
            </div>
          )}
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

        {/* Quick Access */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold mb-6">Quick Access</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickAccessItems.map((item) => (
              <motion.div
                key={item.path}
                whileHover={{ scale: 1.02, y: -5 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(item.path)}
                className="glass-card p-4 cursor-pointer group"
              >
                <div className={`w-12 h-12 bg-gradient-to-r ${item.color} rounded-xl flex items-center justify-center mb-3 group-hover:animate-float`}>
                  <item.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold mb-1">{item.title}</h3>
                <p className="text-xs text-gray-400">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Recent Notes */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Recent Notes</h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/items')}>
              View All →
            </Button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <div className="h-32 bg-white/10 rounded-t-lg mb-3" />
                  <div className="p-4">
                    <div className="h-4 bg-white/10 rounded w-3/4 mb-4" />
                    <div className="h-3 bg-white/10 rounded w-full mb-2" />
                    <div className="h-3 bg-white/10 rounded w-2/3" />
                  </div>
                </Card>
              ))}
            </div>
          ) : items.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card p-12 text-center"
            >
              <DocumentTextIcon className="w-20 h-20 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No notes yet</h3>
              <p className="text-gray-400 mb-6">
                Start capturing your knowledge by creating your first note
              </p>
              <Button onClick={() => navigate('/items/new')}>
                Create Your First Note
              </Button>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {items.map((item, index) => (
                  <motion.div
                    key={item._id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="hover:bg-surface/90 transition-all cursor-pointer overflow-hidden" onClick={() => navigate(`/items/${item._id}`)}>
                      {/* Image Thumbnail */}
                      {item.images && item.images.length > 0 && (
                        <div className="relative h-36 w-full overflow-hidden">
                          <img
                            src={item.images[0].data}
                            alt={item.title}
                            className="w-full h-full object-cover transition-transform group-hover:scale-105"
                          />
                          {item.images.length > 1 && (
                            <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-sm rounded-full px-2 py-0.5 text-xs flex items-center gap-1">
                              <PhotoIcon className="w-3 h-3" />
                              {item.images.length}
                            </div>
                          )}
                          {item.favorite && (
                            <div className="absolute top-2 right-2">
                              <HeartSolid className="w-5 h-5 text-red-500 drop-shadow-md" />
                            </div>
                          )}
                        </div>
                      )}
                      
                      <div className="p-4">
                        {/* Title */}
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="text-lg font-semibold text-white line-clamp-2 flex-1">
                            {item.title}
                          </h3>
                          {!item.images && item.favorite && (
                            <HeartSolid className="w-5 h-5 text-red-500 flex-shrink-0 ml-2" />
                          )}
                        </div>
                        
                        {/* Content Preview */}
                        <p className="text-gray-400 text-sm line-clamp-2 mb-3">
                          {item.content}
                        </p>
                        
                        {/* Metadata */}
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <div className="flex items-center space-x-2">
                            <ClockIcon className="w-3 h-3" />
                            <span>{getTimeAgo(item.createdAt)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {item.metadata?.estimatedReadTime && (
                              <span>{item.metadata.estimatedReadTime} min read</span>
                            )}
                            {item.tags?.length > 0 && (
                              <div className="flex items-center space-x-1">
                                <TagIcon className="w-3 h-3" />
                                <span>{item.tags[0]}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;