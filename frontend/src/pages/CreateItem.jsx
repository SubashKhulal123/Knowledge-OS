import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { itemsAPI } from '../services/api';
import toast from 'react-hot-toast';

const CreateItem = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        tags: []
    });
    const [tagInput, setTagInput] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.title.trim()) {
            toast.error('Please enter a title');
            return;
        }
        
        if (!formData.content.trim()) {
            toast.error('Please enter content');
            return;
        }

        setLoading(true);
        try {
            await itemsAPI.create(formData);
            toast.success('Note created successfully!');
            navigate('/items');
        } catch (error) {
            toast.error('Failed to create note');
        } finally {
            setLoading(false);
        }
    };

    const handleAddTag = () => {
        if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
            setFormData({
                ...formData,
                tags: [...formData.tags, tagInput.trim()]
            });
            setTagInput('');
        }
    };

    const handleRemoveTag = (tagToRemove) => {
        setFormData({
            ...formData,
            tags: formData.tags.filter(tag => tag !== tagToRemove)
        });
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddTag();
        }
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#0F0E17', padding: '80px 20px 20px' }}>
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                <div className="glass-card" style={{ padding: '32px' }}>
                    <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '8px' }} className="gradient-text">
                        Create New Note
                    </h1>
                    <p style={{ color: '#A0A0B0', marginBottom: '32px' }}>
                        Capture your thoughts and ideas
                    </p>

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', color: '#A0A0B0' }}>Title *</label>
                            <input
                                type="text"
                                className="input-field"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                placeholder="Enter a descriptive title"
                                required
                            />
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', color: '#A0A0B0' }}>Content *</label>
                            <textarea
                                className="input-field"
                                rows="10"
                                value={formData.content}
                                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                placeholder="Write your thoughts here..."
                                required
                                style={{ resize: 'vertical' }}
                            />
                        </div>

                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', color: '#A0A0B0' }}>Tags</label>
                            <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                                <input
                                    type="text"
                                    className="input-field"
                                    value={tagInput}
                                    onChange={(e) => setTagInput(e.target.value)}
                                    onKeyPress={handleKeyPress}
                                    placeholder="Add tags (press Enter)"
                                    style={{ flex: 1 }}
                                />
                                <button type="button" className="btn-secondary" onClick={handleAddTag}>
                                    Add
                                </button>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                {formData.tags.map((tag) => (
                                    <span key={tag} style={{ background: 'rgba(108,99,255,0.2)', padding: '4px 12px', borderRadius: '20px', fontSize: '14px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                        #{tag}
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveTag(tag)}
                                            style={{ background: 'none', border: 'none', color: '#FF6584', cursor: 'pointer', fontSize: '16px' }}
                                        >
                                            ×
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button type="submit" className="btn-primary" disabled={loading}>
                                {loading ? 'Creating...' : 'Create Note'}
                            </button>
                            <button type="button" className="btn-secondary" onClick={() => navigate('/items')}>
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CreateItem;