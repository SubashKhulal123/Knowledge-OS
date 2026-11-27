import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  DocumentTextIcon,
  ChartBarIcon,
  HeartIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const FloatingActionButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const actions = [
    { icon: DocumentTextIcon, label: 'All Notes', path: '/items', color: 'from-blue-500 to-cyan-500' },
    { icon: MagnifyingGlassIcon, label: 'AI Search', path: '/search', color: 'from-purple-500 to-pink-500' },
    { icon: ChartBarIcon, label: 'Analytics', path: '/analytics', color: 'from-orange-500 to-red-500' },
    { icon: HeartIcon, label: 'Favorites', path: '/favorites', color: 'from-red-500 to-pink-500' },
    { icon: PlusIcon, label: 'New Note', path: '/items/new', color: 'from-green-500 to-emerald-500' },
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 md:hidden">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-16 right-0 mb-2 space-y-2"
          >
            {actions.map((action, index) => (
              <motion.button
                key={action.path}
                initial={{ opacity: 0, x: 20, scale: 0 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 20, scale: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => {
                  navigate(action.path);
                  setIsOpen(false);
                }}
                className={`flex items-center gap-3 bg-gradient-to-r ${action.color} p-3 rounded-full shadow-lg hover:scale-105 transition-transform`}
              >
                <action.icon className="w-5 h-5 text-white" />
                <span className="text-white text-sm font-medium mr-2">{action.label}</span>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-gradient-to-r from-primary to-accent rounded-full shadow-lg flex items-center justify-center neon-glow"
      >
        {isOpen ? (
          <XMarkIcon className="w-6 h-6 text-white" />
        ) : (
          <PlusIcon className="w-6 h-6 text-white" />
        )}
      </motion.button>
    </div>
  );
};

export default FloatingActionButton;