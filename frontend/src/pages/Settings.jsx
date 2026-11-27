import React, { useState } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import Breadcrumb from '../components/Layout/Breadcrumb';
import { ArrowDownTrayIcon, ArrowUpTrayIcon, DocumentDuplicateIcon, TrashIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const Settings = () => {
    const navigate = useNavigate();
    const [importing, setImporting] = useState(false);
    const [exporting, setExporting] = useState(false);

    const handleExport = async () => {
        setExporting(true);
        try {
            const response = await api.get('/data/export', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `knowledge-os-backup-${Date.now()}.json`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            toast.success('Data exported successfully!');
        } catch (error) {
            toast.error('Export failed');
        } finally {
            setExporting(false);
        }
    };

    const handleImport = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        setImporting(true);
        try {
            const text = await file.text();
            const data = JSON.parse(text);
            
            const response = await api.post('/data/import', data);
            toast.success(response.data.message || 'Import successful!');
            setTimeout(() => window.location.reload(), 1500);
        } catch (error) {
            console.error('Import error:', error);
            toast.error('Import failed: Invalid file format');
        } finally {
            setImporting(false);
            e.target.value = '';
        }
    };

    return (
        <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <Breadcrumb />
                
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <h1 className="text-4xl font-bold gradient-text mb-2">Settings</h1>
                    <p className="text-gray-400">Manage your data and preferences</p>
                </motion.div>

                {/* Data Management */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mb-8"
                >
                    <Card className="p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <DocumentDuplicateIcon className="w-6 h-6 text-primary" />
                            <h2 className="text-xl font-semibold">Data Management</h2>
                        </div>
                        <p className="text-gray-400 text-sm mb-6">
                            Export all your notes as a JSON backup file, or import previously exported data.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            {/* Export Button */}
                            <Button onClick={handleExport} isLoading={exporting}>
                                <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
                                Export Data
                            </Button>
                            
                            {/* Import Button - Fixed Version */}
                            <label className="cursor-pointer inline-block">
                                <div className={`btn-secondary flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                                    importing ? 'opacity-50 cursor-not-allowed' : ''
                                }`}>
                                    <ArrowUpTrayIcon className="w-5 h-5" />
                                    {importing ? 'Importing...' : 'Import Data'}
                                </div>
                                <input
                                    type="file"
                                    accept=".json"
                                    onChange={handleImport}
                                    className="hidden"
                                    disabled={importing}
                                />
                            </label>
                        </div>
                    </Card>
                </motion.div>

                {/* Trash */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <Card className="p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <TrashIcon className="w-6 h-6 text-red-500" />
                            <h2 className="text-xl font-semibold">Trash</h2>
                        </div>
                        <p className="text-gray-400 text-sm mb-6">
                            View and restore deleted notes. Notes are automatically deleted after 30 days.
                        </p>
                        <Button variant="secondary" onClick={() => navigate('/trash')}>
                            Go to Trash
                        </Button>
                    </Card>
                </motion.div>
            </div>
        </div>
    );
};

export default Settings;