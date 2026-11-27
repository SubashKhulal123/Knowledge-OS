

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { itemsAPI } from '../../services/api';
import Button from '../UI/Button';
import Card from '../UI/Card';
import MarkdownEditor from '../UI/MarkdownEditor';
import ImageUploader from '../UI/ImageUploader';
import { XMarkIcon, TagIcon, LinkIcon, DocumentTextIcon, SparklesIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const ItemForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        url: '',
        tags: [],
        images: []
    });
    const [tagInput, setTagInput] = useState('');
    const [generatingTags, setGeneratingTags] = useState(false);

    const isEditMode = id && id !== 'new';

    useEffect(() => {
        if (isEditMode) {
            fetchItem();
        }
    }, [id]);

    const fetchItem = async () => {
        setFetching(true);
        try {
            const response = await itemsAPI.getOne(id);
            const item = response.data.data;
            setFormData({
                title: item.title || '',
                content: item.content || '',
                url: item.url || '',
                tags: item.tags || [],
                images: item.images || []
            });
        } catch (error) {
            toast.error('Failed to load item');
            navigate('/items');
        } finally {
            setFetching(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleContentChange = (newContent) => {
        setFormData({
            ...formData,
            content: newContent,
        });
    };

    const handleImagesChange = (images) => {
        setFormData({
            ...formData,
            images: images
        });
    };

    const handleAddTag = () => {
        if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
            setFormData({
                ...formData,
                tags: [...formData.tags, tagInput.trim()],
            });
            setTagInput('');
        }
    };

    const handleRemoveTag = (tagToRemove) => {
        setFormData({
            ...formData,
            tags: formData.tags.filter(tag => tag !== tagToRemove),
        });
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddTag();
        }
    };

    const handleGenerateAITags = async () => {
        if (!formData.content || formData.content.length < 50) {
            toast.error('Add more content first (at least 50 characters)');
            return;
        }
        
        setGeneratingTags(true);
        try {
            toast.success('AI tag generation coming soon!');
        } catch (error) {
            toast.error('Failed to generate tags');
        } finally {
            setGeneratingTags(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.title.trim()) {
            toast.error('✏️ Please enter a title for your note');
            document.querySelector('input[name="title"]')?.focus();
            return;
        }
        
        if (!formData.content.trim()) {
            toast.error('📝 Please enter some content for your note');
            return;
        }

        setLoading(true);
        try {
            if (isEditMode) {
                await itemsAPI.update(id, formData);
                toast.success('✨ Note updated successfully!');
            } else {
                await itemsAPI.create(formData);
                toast.success('🎉 Note created successfully!');
            }
            navigate('/items');
        } catch (error) {
            const message = error.response?.data?.message || 'Failed to save item';
            toast.error(`❌ ${message}`);
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-5xl mx-auto"
        >
            <Card className="p-6 md:p-8">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold gradient-text mb-2">
                        {isEditMode ? '📝 Edit Note' : '✨ Create New Note'}
                    </h1>
                    <p className="text-gray-400">
                        {isEditMode ? 'Update your knowledge' : 'Capture your thoughts and ideas'}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Title Input */}
                    <div>
                        <label className="block text-sm font-medium mb-2 text-gray-300">
                            Title <span className="text-accent">*</span>
                        </label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Give your note a compelling title"
                            className="input-field text-lg font-semibold"
                            maxLength={500}
                        />
                        <div className="text-xs text-gray-500 mt-1 flex justify-end">
                            {formData.title.length}/500 characters
                        </div>
                    </div>

                    {/* URL Input */}
                    <div>
                        <label className="block text-sm font-medium mb-2 text-gray-300">
                            🔗 Source URL (optional)
                        </label>
                        <div className="relative">
                            <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="url"
                                name="url"
                                value={formData.url}
                                onChange={handleChange}
                                placeholder="https://..."
                                className="input-field pl-10"
                            />
                        </div>
                    </div>

                    {/* Content */}
                    <div>
                        <label className="block text-sm font-medium mb-2 text-gray-300">
                            📄 Content <span className="text-accent">*</span>
                        </label>
                        <MarkdownEditor
                            value={formData.content}
                            onChange={handleContentChange}
                            placeholder="Write your thoughts here... Markdown supported! Use the toolbar or shortcuts (Ctrl+B for bold, Ctrl+I for italic, etc.)"
                        />
                    </div>

                    {/* Images */}
                    <div>
                        <label className="block text-sm font-medium mb-2 text-gray-300">
                            🖼️ Images
                        </label>
                        <ImageUploader 
                            images={formData.images}
                            onImagesChange={handleImagesChange}
                        />
                    </div>

                    {/* Tags Input */}
                    <div>
                        <label className="block text-sm font-medium mb-2 text-gray-300">
                            🏷️ Tags
                        </label>
                        <div className="flex gap-2 mb-3">
                            <div className="relative flex-1">
                                <TagIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    value={tagInput}
                                    onChange={(e) => setTagInput(e.target.value)}
                                    onKeyPress={handleKeyPress}
                                    placeholder="Add tags (press Enter)"
                                    className="input-field pl-10"
                                />
                            </div>
                            <Button type="button" variant="secondary" size="sm" onClick={handleAddTag}>
                                Add
                            </Button>
                            <Button 
                                type="button" 
                                variant="secondary" 
                                size="sm" 
                                onClick={handleGenerateAITags}
                                disabled={generatingTags}
                            >
                                <SparklesIcon className="w-4 h-4 mr-1" />
                                {generatingTags ? 'Generating...' : 'AI Tags'}
                            </Button>
                        </div>
                        
                        <div className="flex flex-wrap gap-2">
                            <AnimatePresence>
                                {formData.tags.map((tag) => (
                                    <motion.span
                                        key={tag}
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        exit={{ scale: 0 }}
                                        className="inline-flex items-center gap-2 px-3 py-1 bg-primary/20 border border-primary/30 rounded-full text-sm"
                                    >
                                        <TagIcon className="w-3 h-3" />
                                        {tag}
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveTag(tag)}
                                            className="hover:text-accent transition-colors"
                                        >
                                            <XMarkIcon className="w-4 h-4" />
                                        </button>
                                    </motion.span>
                                ))}
                            </AnimatePresence>
                            {formData.tags.length === 0 && (
                                <span className="text-gray-500 text-sm">No tags added yet. Press Enter after typing a tag.</span>
                            )}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-4 pt-4 border-t border-white/10">
                        <Button 
                            type="submit" 
                            variant="primary" 
                            isLoading={loading}
                            className="min-w-[120px]"
                        >
                            <DocumentTextIcon className="w-5 h-5 mr-2" />
                            {loading ? 'Saving...' : (isEditMode ? 'Update Note' : 'Create Note')}
                        </Button>
                        <Button type="button" variant="secondary" onClick={() => navigate('/items')}>
                            Cancel
                        </Button>
                    </div>
                </form>
            </Card>
        </motion.div>
    );
};

export default ItemForm;