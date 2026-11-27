

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { itemsAPI } from '../../services/api';
import Card from '../UI/Card';
import ConfirmModal from '../UI/ConfirmModal';
import {
  HeartIcon,
  ArchiveBoxIcon,
  PencilIcon,
  TrashIcon,
  BookmarkIcon,
  ClockIcon,
  TagIcon,
  DocumentDuplicateIcon,
  PhotoIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';

const ItemCard = ({ item, onUpdate, onDelete }) => {
  const navigate = useNavigate();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  
  const handleToggleFavorite = async () => {
    setIsUpdating(true);
    try {
      await itemsAPI.update(item._id, { favorite: !item.favorite });
      toast.success(item.favorite ? 'Removed from favorites' : 'Added to favorites');
      onUpdate?.();
    } catch (error) {
      toast.error('Failed to update');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleToggleArchive = async () => {
    setIsUpdating(true);
    try {
      await itemsAPI.update(item._id, { archived: !item.archived });
      toast.success(item.archived ? 'Unarchived' : 'Archived');
      onUpdate?.();
    } catch (error) {
      toast.error('Failed to update');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleToggleReadLater = async () => {
    setIsUpdating(true);
    try {
      await itemsAPI.update(item._id, { readLater: !item.readLater });
      toast.success(item.readLater ? 'Removed from read later' : 'Added to read later');
      onUpdate?.();
    } catch (error) {
      toast.error('Failed to update');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
        // Use soft delete API instead of hard delete
        await itemsAPI.softDelete(item._id);
        toast.success('Note moved to trash');
        onUpdate?.();
    } catch (error) {
        toast.error('Failed to move to trash');
    } finally {
        setIsDeleting(false);
        setShowConfirm(false);
    }
};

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
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        whileHover={{ y: -5 }}
        transition={{ duration: 0.2 }}
      >
        <Card className="h-full flex flex-col relative overflow-hidden group">
          {/* Image Thumbnail */}
          {item.images && item.images.length > 0 && (
            <div className="relative mb-3 -mt-6 -mx-6 overflow-hidden">
              <img
                src={item.images[0].data}
                alt={item.title}
                className="w-full h-36 object-cover"
              />
              {item.images.length > 1 && (
                <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-sm rounded-full px-2 py-0.5 text-xs flex items-center gap-1">
                  <PhotoIcon className="w-3 h-3" />
                  {item.images.length}
                </div>
              )}
            </div>
          )}

          {/* Status Badges */}
          <div className="absolute top-3 right-3 flex gap-1 z-10">
            {item.favorite && (
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            )}
            {item.archived && (
              <div className="w-2 h-2 bg-gray-500 rounded-full" />
            )}
            {item.readLater && (
              <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
            )}
          </div>

          {/* Content */}
          <div className={`flex-1 cursor-pointer ${item.images && item.images.length > 0 ? 'pt-2' : ''}`} onClick={() => navigate(`/items/${item._id}`)}>
            <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2 pr-6">
              {item.title}
            </h3>
            
            <p className="text-gray-400 text-sm line-clamp-3 mb-4">
              {item.content}
            </p>

            {/* Metadata */}
            <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-3">
              <div className="flex items-center gap-1">
                <ClockIcon className="w-3 h-3" />
                <span>{getTimeAgo(item.createdAt)}</span>
              </div>
              {item.metadata?.estimatedReadTime && (
                <div className="flex items-center gap-1">
                  <DocumentDuplicateIcon className="w-3 h-3" />
                  <span>{item.metadata.estimatedReadTime} min read</span>
                </div>
              )}
            </div>

            {/* Tags */}
            {item.tags && item.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {item.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary/10 border border-primary/20 rounded-full text-xs"
                  >
                    <TagIcon className="w-2 h-2" />
                    {tag}
                  </span>
                ))}
                {item.tags.length > 3 && (
                  <span className="text-xs text-gray-500">+{item.tags.length - 3}</span>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/10">
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleToggleFavorite}
                disabled={isUpdating}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors disabled:opacity-50"
              >
                {item.favorite ? (
                  <HeartSolid className="w-5 h-5 text-red-500" />
                ) : (
                  <HeartIcon className="w-5 h-5 text-gray-400 hover:text-red-500" />
                )}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleToggleReadLater}
                disabled={isUpdating}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <BookmarkIcon className={`w-5 h-5 ${item.readLater ? 'text-yellow-500 fill-yellow-500' : 'text-gray-400'}`} />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleToggleArchive}
                disabled={isUpdating}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <ArchiveBoxIcon className={`w-5 h-5 ${item.archived ? 'text-gray-300' : 'text-gray-400'}`} />
              </motion.button>
            </div>

            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => navigate(`/items/${item._id}/edit`)}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <PencilIcon className="w-5 h-5 text-gray-400 hover:text-primary" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowConfirm(true)}
                disabled={isDeleting}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors disabled:opacity-50"
              >
                {isDeleting ? (
                  <div className="w-5 h-5 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin" />
                ) : (
                  <TrashIcon className="w-5 h-5 text-gray-400 hover:text-accent" />
                )}
              </motion.button>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDelete}
        title="Delete Note"
        message={`Are you sure you want to delete "${item.title}"? This action cannot be undone.`}
        confirmText="Delete"
        type="danger"
      />
    </>
  );
};

export default ItemCard;