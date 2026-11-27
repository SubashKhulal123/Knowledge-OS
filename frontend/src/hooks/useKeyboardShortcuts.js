import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export const useKeyboardShortcuts = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const handleKeyDown = (e) => {
            // Ctrl+N - New Note
            if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
                e.preventDefault();
                navigate('/items/new');
            }
            
            // Ctrl+K - Focus Search
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                const searchInput = document.querySelector('input[type="text"][placeholder*="Search"]');
                if (searchInput) searchInput.focus();
            }
            
            // Ctrl+S - Save (when in form)
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                const saveBtn = document.querySelector('button[type="submit"]');
                if (saveBtn) {
                    e.preventDefault();
                    saveBtn.click();
                }
            }
            
            // Esc - Close modal / Cancel
            if (e.key === 'Escape') {
                const modal = document.querySelector('.fixed.inset-0');
                if (modal) {
                    const closeBtn = modal.querySelector('button');
                    if (closeBtn) closeBtn.click();
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [navigate]);
};