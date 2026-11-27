import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BoldIcon,
  ItalicIcon,
  CodeBracketIcon,
  LinkIcon,
  ListBulletIcon,
  QueueListIcon,
  ChatBubbleLeftRightIcon,
  PhotoIcon,
  EyeIcon,
  PencilIcon,
  ClipboardDocumentIcon,
  CheckIcon,
} from '@heroicons/react/24/outline';

const MarkdownEditor = ({ value = '', onChange, placeholder = "Write your note here...", className = "" }) => {
  const [mode, setMode] = useState('edit');
  const [copied, setCopied] = useState(false);
  const [localValue, setLocalValue] = useState(value || '');
  const textareaRef = useRef(null);

  // Sync local value with prop value
  useEffect(() => {
    if (value !== undefined && value !== localValue) {
      setLocalValue(value || '');
    }
  }, [value]);

  // Handle text change - FIXED: Properly call onChange with the new value
  const handleChange = (e) => {
    const newValue = e.target.value;
    setLocalValue(newValue);
    // IMPORTANT: Call onChange with the new value directly
    if (onChange) {
      onChange(newValue);  // Pass the string directly, not an event object
    }
  };

  // Insert text at cursor position
  const insertText = (before, after = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = localValue.substring(start, end);
    const newText = localValue.substring(0, start) + before + selectedText + after + localValue.substring(end);
    
    setLocalValue(newText);
    if (onChange) {
      onChange(newText);  // Pass the string directly
    }
    
    setTimeout(() => {
      textarea.focus();
      const newCursorPos = start + before.length + selectedText.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 10);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(localValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toolbarButtons = [
    { icon: <BoldIcon className="w-4 h-4" />, action: () => insertText('**', '**'), label: 'Bold', shortcut: 'Ctrl+B' },
    { icon: <ItalicIcon className="w-4 h-4" />, action: () => insertText('*', '*'), label: 'Italic', shortcut: 'Ctrl+I' },
    { icon: <CodeBracketIcon className="w-4 h-4" />, action: () => insertText('`', '`'), label: 'Inline Code', shortcut: 'Ctrl+`' },
    { icon: <LinkIcon className="w-4 h-4" />, action: () => insertText('[', '](url)'), label: 'Link', shortcut: 'Ctrl+K' },
    { icon: <ListBulletIcon className="w-4 h-4" />, action: () => insertText('- '), label: 'Bullet List', shortcut: 'Ctrl+Shift+8' },
    { icon: <QueueListIcon className="w-4 h-4" />, action: () => insertText('1. '), label: 'Numbered List', shortcut: 'Ctrl+Shift+7' },
    { icon: <ChatBubbleLeftRightIcon className="w-4 h-4" />, action: () => insertText('> '), label: 'Quote', shortcut: 'Ctrl+Shift+9' },
    { icon: <PhotoIcon className="w-4 h-4" />, action: () => insertText('![alt text](image-url)', ''), label: 'Image', shortcut: 'Ctrl+Shift+I' },
    { icon: <CodeBracketIcon className="w-4 h-4" />, action: () => insertText('```\n', '\n```'), label: 'Code Block', shortcut: 'Ctrl+Shift+C' }
  ];

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!textareaRef.current || document.activeElement !== textareaRef.current) return;

      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'b':
            e.preventDefault();
            insertText('**', '**');
            break;
          case 'i':
            e.preventDefault();
            insertText('*', '*');
            break;
          case 'k':
            e.preventDefault();
            insertText('[', '](url)');
            break;
          case '`':
            e.preventDefault();
            insertText('`', '`');
            break;
          default:
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [localValue]);

  const wordCount = localValue.trim().split(/\s+/).filter(Boolean).length;
  const charCount = localValue.length;

  return (
    <div className={`glass-card overflow-hidden ${className}`}>
      {/* Toolbar */}
      <div className="flex items-center justify-between p-3 border-b border-white/10 bg-surface/30 flex-wrap gap-2">
        <div className="flex flex-wrap gap-1">
          {toolbarButtons.map((btn, idx) => (
            <motion.button
              key={idx}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={btn.action}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors group relative"
              title={`${btn.label} (${btn.shortcut})`}
              type="button"
            >
              {btn.icon}
              <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                {btn.label}
              </span>
            </motion.button>
          ))}
        </div>

        <div className="flex gap-2">
          <div className="flex rounded-lg bg-white/5 p-1">
            <button
              type="button"
              onClick={() => setMode('edit')}
              className={`p-1.5 rounded transition-all ${mode === 'edit' ? 'bg-primary text-white' : 'text-gray-400 hover:text-white'}`}
              title="Edit Mode"
            >
              <PencilIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setMode('preview')}
              className={`p-1.5 rounded transition-all ${mode === 'preview' ? 'bg-primary text-white' : 'text-gray-400 hover:text-white'}`}
              title="Preview Mode"
            >
              <EyeIcon className="w-4 h-4" />
            </button>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleCopy}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
            title="Copy Markdown"
            type="button"
          >
            {copied ? <CheckIcon className="w-4 h-4 text-green-500" /> : <ClipboardDocumentIcon className="w-4 h-4" />}
          </motion.button>
        </div>
      </div>

      {/* Editor/Preview Area */}
      <AnimatePresence mode="wait">
        {mode === 'edit' ? (
          <motion.div
            key="edit"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <textarea
              ref={textareaRef}
              value={localValue}
              onChange={handleChange}
              placeholder={placeholder}
              className="w-full h-96 p-4 bg-transparent text-gray-300 font-mono text-sm resize-none focus:outline-none focus:ring-0"
              style={{ lineHeight: '1.6' }}
            />
          </motion.div>
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="prose prose-invert max-w-none p-6 h-96 overflow-y-auto"
          >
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
                  return <code className="block bg-surface p-4 rounded-lg overflow-x-auto text-sm font-mono">{children}</code>;
                },
                pre: ({ children }) => <pre className="bg-surface rounded-lg overflow-x-auto my-4">{children}</pre>,
                ul: ({ children }) => <ul className="list-disc list-inside mb-4 space-y-2 text-gray-300">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal list-inside mb-4 space-y-2 text-gray-300">{children}</ol>,
                li: ({ children }) => <li className="text-gray-300">{children}</li>,
                blockquote: ({ children }) => (
                  <blockquote className="border-l-4 border-primary pl-4 my-4 text-gray-400 italic">{children}</blockquote>
                ),
                a: ({ href, children }) => (
                  <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:text-accent transition-colors">
                    {children}
                  </a>
                ),
                img: ({ src, alt }) => <img src={src} alt={alt} className="max-w-full h-auto rounded-lg my-4" />,
                table: ({ children }) => (
                  <div className="overflow-x-auto my-4">
                    <table className="min-w-full border-collapse border border-white/10">{children}</table>
                  </div>
                ),
                th: ({ children }) => <th className="border border-white/10 px-4 py-2 text-left text-white font-semibold">{children}</th>,
                td: ({ children }) => <td className="border border-white/10 px-4 py-2 text-gray-300">{children}</td>
              }}
            >
              {localValue || "*Empty note... start writing!*"}
            </ReactMarkdown>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Status Bar */}
      <div className="px-4 py-2 border-t border-white/10 bg-surface/30 text-xs text-gray-500 flex justify-between">
        <div className="flex gap-4">
          <span>📝 {wordCount} words</span>
          <span>🔤 {charCount} characters</span>
          {wordCount > 0 && <span>⏱️ ~{Math.ceil(wordCount / 200)} min read</span>}
        </div>
        <div className="flex gap-3">
          <span>{mode === 'edit' ? '✏️ Edit Mode' : '👁️ Preview Mode'}</span>
          <span>✨ Markdown supported</span>
        </div>
      </div>
    </div>
  );
};

export default MarkdownEditor;