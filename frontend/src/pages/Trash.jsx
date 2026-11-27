import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import Breadcrumb from '../components/Layout/Breadcrumb';
import { TrashIcon, ArrowPathIcon, DocumentTextIcon, XMarkIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { itemsAPI } from '../services/api';

const Trash = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTrashed();
    }, []);

    const fetchTrashed = async () => {
        try {
            const response = await itemsAPI.getTrashed();
            setItems(response.data.data || []);
        } catch (error) {
            toast.error('Failed to load trash');
        } finally {
            setLoading(false);
        }
    };

    const handleRestore = async (id) => {
        try {
            await itemsAPI.restore(id);
            toast.success('Note restored');
            fetchTrashed();
        } catch (error) {
            toast.error('Failed to restore');
        }
    };

    const handlePermanentDelete = async (id) => {
        if (window.confirm('Permanently delete this note? This cannot be undone.')) {
            try {
                await itemsAPI.permanentDelete(id);
                toast.success('Note permanently deleted');
                fetchTrashed();
            } catch (error) {
                toast.error('Failed to delete');
            }
        }
    };

    const handleEmptyTrash = async () => {
        if (window.confirm('Empty entire trash? All notes will be permanently deleted.')) {
            for (const item of items) {
                await itemsAPI.permanentDelete(item._id);
            }
            toast.success('Trash emptied');
            fetchTrashed();
        }
    };

    return (
        <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <Breadcrumb />
                
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-4xl font-bold gradient-text mb-2">Trash</h1>
                        <p className="text-gray-400">Notes you've deleted (30 days auto-delete)</p>
                    </div>
                    {items.length > 0 && (
                        <Button variant="secondary" onClick={handleEmptyTrash}>
                            Empty Trash
                        </Button>
                    )}
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1,2,3].map(i => <div key={i} className="glass-card p-6 animate-pulse" />)}
                    </div>
                ) : items.length === 0 ? (
                    <div className="glass-card p-12 text-center">
                        <TrashIcon className="w-20 h-20 text-gray-600 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold mb-2">Trash is empty</h3>
                        <p className="text-gray-400">Deleted notes will appear here for 30 days before auto-deletion.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {items.map(item => (
                            <Card key={item._id} className="p-4">
                                <h3 className="font-semibold mb-2 line-clamp-2">{item.title}</h3>
                                <p className="text-gray-400 text-sm line-clamp-2 mb-3">{item.content}</p>
                                <div className="flex gap-2">
                                    <Button size="sm" onClick={() => handleRestore(item._id)}>
                                        <ArrowPathIcon className="w-4 h-4 mr-1" />
                                        Restore
                                    </Button>
                                    <Button size="sm" variant="secondary" onClick={() => handlePermanentDelete(item._id)}>
                                        Delete Forever
                                    </Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Trash;