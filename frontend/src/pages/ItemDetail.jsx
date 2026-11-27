

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { itemsAPI } from '../services/api';
import Button from '../components/UI/Button';
import Card from '../components/UI/Card';
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  HeartIcon,
  ArchiveBoxIcon,
  BookmarkIcon,
  LinkIcon,
  TagIcon,
  ClockIcon,
  CalendarIcon,
  PhotoIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Breadcrumb from '../components/Layout/Breadcrumb';

const ItemDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    fetchItem();
  }, [id]);

  const fetchItem = async () => {
    try {
      const response = await itemsAPI.getOne(id);
      setItem(response.data.data);
    } catch (error) {
      toast.error('Failed to load note');
      navigate('/items');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (updates) => {
    setUpdating(true);
    try {
      await itemsAPI.update(id, updates);
      setItem({ ...item, ...updates });
      toast.success('Updated successfully');
    } catch (error) {
      toast.error('Failed to update');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await itemsAPI.delete(id);
        toast.success('Note deleted');
        navigate('/items');
      } catch (error) {
        toast.error('Failed to delete');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!item) return null;

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <Breadcrumb/>
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate('/items')}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Back to Notes
        </motion.button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="p-6 md:p-8">
            {/* Header */}
            <div className="mb-6">
              <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
                <h1 className="text-3xl md:text-4xl font-bold gradient-text flex-1">
                  {item.title}
                </h1>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleUpdate({ favorite: !item.favorite })}
                    disabled={updating}
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    {item.favorite ? (
                      <HeartSolid className="w-6 h-6 text-red-500" />
                    ) : (
                      <HeartIcon className="w-6 h-6 text-gray-400" />
                    )}
                  </button>
                  <button
                    onClick={() => handleUpdate({ readLater: !item.readLater })}
                    disabled={updating}
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <BookmarkIcon className={`w-6 h-6 ${item.readLater ? 'text-yellow-500 fill-yellow-500' : 'text-gray-400'}`} />
                  </button>
                  <button
                    onClick={() => handleUpdate({ archived: !item.archived })}
                    disabled={updating}
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <ArchiveBoxIcon className={`w-6 h-6 ${item.archived ? 'text-gray-300' : 'text-gray-400'}`} />
                  </button>
                  <button
                    onClick={() => navigate(`/items/${id}/edit`)}
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <PencilIcon className="w-6 h-6 text-gray-400 hover:text-primary" />
                  </button>
                  <button
                    onClick={handleDelete}
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <TrashIcon className="w-6 h-6 text-gray-400 hover:text-accent" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-gray-400 mb-4">
                <div className="flex items-center gap-1">
                  <CalendarIcon className="w-4 h-4" />
                  <span>Created: {new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
                {item.updatedAt !== item.createdAt && (
                  <div className="flex items-center gap-1">
                    <ClockIcon className="w-4 h-4" />
                    <span>Updated: {new Date(item.updatedAt).toLocaleDateString()}</span>
                  </div>
                )}
                {item.metadata?.estimatedReadTime && (
                  <div className="flex items-center gap-1">
                    <ClockIcon className="w-4 h-4" />
                    <span>{item.metadata.estimatedReadTime} min read</span>
                  </div>
                )}
              </div>

              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-primary hover:text-accent transition-colors mb-4"
                >
                  <LinkIcon className="w-4 h-4" />
                  <span className="text-sm truncate">{item.url}</span>
                </a>
              )}

              {item.tags && item.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-primary/20 border border-primary/30 rounded-full text-sm"
                    >
                      <TagIcon className="w-3 h-3" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Images Gallery */}
            {item.images && item.images.length > 0 && (
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <PhotoIcon className="w-5 h-5 text-primary" />
                  <h3 className="text-sm font-semibold text-gray-400">
                    Images ({item.images.length})
                  </h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {item.images.map((img, idx) => (
                    <div
                      key={idx}
                      className="relative group cursor-pointer"
                      onClick={() => setPreviewImage(img)}
                    >
                      <img
                        src={img.data}
                        alt={img.name}
                        className="w-full h-32 object-cover rounded-lg hover:opacity-90 transition"
                      />
                      <span className="absolute bottom-2 left-2 text-xs text-white bg-black/50 px-2 py-0.5 rounded">
                        {img.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Content */}
            <div className="prose prose-invert max-w-none">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  h1: ({ children }) => <h1 className="text-3xl font-bold mt-6 mb-4 text-white">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-2xl font-bold mt-5 mb-3 text-white">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-xl font-semibold mt-4 mb-2 text-white">{children}</h3>,
                  p: ({ children }) => <p className="text-gray-300 mb-4 leading-relaxed">{children}</p>,
                  code: ({ children, className }) => {
                    const isInline = !className;
                    if (isInline) {
                      return <code className="bg-primary/20 text-primary px-1.5 py-0.5 rounded text-sm">{children}</code>;
                    }
                    return (
                      <code className="block bg-surface p-4 rounded-lg overflow-x-auto text-sm font-mono">
                        {children}
                      </code>
                    );
                  },
                  pre: ({ children }) => <pre className="bg-surface rounded-lg overflow-x-auto my-4">{children}</pre>,
                  ul: ({ children }) => <ul className="list-disc list-inside mb-4 space-y-2 text-gray-300">{children}</ul>,
                  ol: ({ children }) => <ol className="list-decimal list-inside mb-4 space-y-2 text-gray-300">{children}</ol>,
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-4 border-primary pl-4 my-4 text-gray-400 italic">
                      {children}
                    </blockquote>
                  ),
                  a: ({ href, children }) => (
                    <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:text-accent transition-colors">
                      {children}
                    </a>
                  ),
                  img: ({ src, alt }) => (
                    <img src={src} alt={alt} className="max-w-full h-auto rounded-lg my-4" />
                  ),
                }}
              >
                {item.content}
              </ReactMarkdown>
            </div>

            {/* Footer */}
            <div className="mt-8 pt-6 border-t border-white/10">
              <p className="text-xs text-gray-500">
                Source: {item.source} • 
                {item.metadata?.wordCount && ` ${item.metadata.wordCount} words`}
              </p>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Image Preview Modal */}
      {previewImage && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={() => setPreviewImage(null)}
        >
          <div className="max-w-4xl max-h-[90vh] p-4" onClick={(e) => e.stopPropagation()}>
            <img 
              src={previewImage.data} 
              alt={previewImage.name}
              className="max-w-full max-h-[80vh] object-contain rounded-lg"
            />
            <div className="mt-4 flex justify-between items-center">
              <span className="text-white">{previewImage.name}</span>
              <button
                onClick={() => setPreviewImage(null)}
                className="px-4 py-2 bg-red-500 rounded-lg hover:bg-red-600 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItemDetail;