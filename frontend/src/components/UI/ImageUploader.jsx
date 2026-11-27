import React, { useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PhotoIcon, 
  XMarkIcon, 
  ArrowUpTrayIcon, 
  ClipboardDocumentIcon,
  EyeIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const ImageUploader = ({ images = [], onImagesChange }) => {
    const [uploading, setUploading] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);
    const fileInputRef = useRef(null);

    const handleFileUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        setUploading(true);
        
        for (const file of files) {
            if (file.size > 5 * 1024 * 1024) {
                toast.error(`❌ Image too large: ${file.name} (max 5MB)`);
                continue;
            }
            
            if (!file.type.startsWith('image/')) {
                toast.error(`❌ Not an image: ${file.name}`);
                continue;
            }
            
            const reader = new FileReader();
            reader.onloadend = async () => {
                const base64String = reader.result;
                const newImage = {
                    data: base64String,
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    _id: Date.now() + Math.random()
                };
                onImagesChange([...images, newImage]);
                toast.success(`✅ Uploaded: ${file.name}`);
            };
            reader.readAsDataURL(file);
        }
        
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handlePaste = useCallback(async (e) => {
        const items = e.clipboardData?.items;
        if (!items) return;

        for (const item of items) {
            if (item.type.startsWith('image/')) {
                e.preventDefault();
                const file = item.getAsFile();
                const reader = new FileReader();
                reader.onloadend = () => {
                    const newImage = {
                        data: reader.result,
                        name: `pasted-${Date.now()}.png`,
                        size: file.size,
                        type: file.type,
                        _id: Date.now() + Math.random()
                    };
                    onImagesChange([...images, newImage]);
                    toast.success('📋 Image pasted from clipboard!');
                };
                reader.readAsDataURL(file);
            }
        }
    }, [images, onImagesChange]);

    React.useEffect(() => {
        document.addEventListener('paste', handlePaste);
        return () => document.removeEventListener('paste', handlePaste);
    }, [handlePaste]);

    const removeImage = (index) => {
        const newImages = [...images];
        newImages.splice(index, 1);
        onImagesChange(newImages);
        toast.success('🗑️ Image removed');
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="flex items-center gap-2 px-4 py-2 bg-primary/20 hover:bg-primary/30 rounded-xl transition-all disabled:opacity-50"
                >
                    <ArrowUpTrayIcon className="w-4 h-4" />
                    {uploading ? 'Uploading...' : 'Upload Image'}
                </button>
                <button
                    type="button"
                    className="flex items-center gap-2 px-4 py-2 bg-primary/20 hover:bg-primary/30 rounded-xl transition-all"
                    title="Press Ctrl+V to paste images"
                >
                    <ClipboardDocumentIcon className="w-4 h-4" />
                    Paste Image
                </button>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                />
            </div>

            {images.length > 0 && (
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                        Images ({images.length})
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                        <AnimatePresence>
                            {images.map((img, idx) => (
                                <motion.div
                                    key={img._id || idx}
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.8 }}
                                    className="relative group"
                                >
                                    <div 
                                        className="relative aspect-square rounded-lg overflow-hidden bg-surface cursor-pointer"
                                        onClick={() => setPreviewImage(img)}
                                    >
                                        <img
                                            src={img.data}
                                            alt={img.name}
                                            className="w-full h-full object-cover"
                                        />
                                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setPreviewImage(img);
                                                }}
                                                className="p-1.5 bg-white/20 rounded-lg hover:bg-white/30 transition"
                                            >
                                                <EyeIcon className="w-4 h-4 text-white" />
                                            </button>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    removeImage(idx);
                                                }}
                                                className="p-1.5 bg-red-500/50 rounded-lg hover:bg-red-500 transition"
                                            >
                                                <TrashIcon className="w-4 h-4 text-white" />
                                            </button>
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1 truncate">{img.name}</p>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>
            )}

            <div className="text-xs text-gray-500 space-y-1">
                <p>💡 <strong>Tips:</strong></p>
                <p>• Click or drag & drop images to upload</p>
                <p>• Press <kbd className="px-1.5 py-0.5 bg-surface rounded text-xs">Ctrl+V</kbd> to paste images</p>
                <p>• Supported: JPEG, PNG, GIF, WebP, SVG (max 5MB each)</p>
            </div>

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

export default ImageUploader;