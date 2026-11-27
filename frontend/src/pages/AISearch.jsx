import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import Button from '../components/UI/Button';
import Card from '../components/UI/Card';
import ItemCard from '../components/Items/ItemCard';
import {
  MagnifyingGlassIcon,
  SparklesIcon,
  ChatBubbleLeftRightIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { SparklesIcon as SparklesSolid } from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';
import Breadcrumb from '../components/Layout/Breadcrumb';

const AISearch = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('semantic');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [aiStatus, setAiStatus] = useState(null);

  useEffect(() => {
    const checkAIStatus = async () => {
      try {
        const response = await api.post('/search/semantic', { query: 'test', limit: 1 });
        setAiStatus(response.data.aiAvailable);
      } catch (error) {
        setAiStatus(false);
      }
    };
    checkAIStatus();
  }, []);

  useEffect(() => {
    if (query.length > 2) {
      const fetchSuggestions = async () => {
        try {
          const response = await api.get('/search/suggestions', { params: { q: query } });
          setSuggestions(response.data.suggestions);
        } catch (error) {
          console.error('Failed to fetch suggestions:', error);
        }
      };
      fetchSuggestions();
    } else {
      setSuggestions([]);
    }
  }, [query]);

  const handleSemanticSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setResults([]);
    setAnswer(null);
    
    try {
      const response = await api.post('/search/semantic', { query: query, limit: 20 });
      setResults(response.data.data);
      
      if (response.data.data.length === 0) {
        toast('No results found. Try different keywords!', { icon: '🔍' });
      }
    } catch (error) {
      toast.error('Search failed. Please try again.');
    } finally {
      setLoading(false);
      setShowSuggestions(false);
    }
  };

  const handleAskQuestion = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    setAnswer(null);
    setResults([]);
    
    try {
      const response = await api.post('/search/ask', { question: question });
      setAnswer(response.data);
      
      if (response.data.sources && response.data.sources.length > 0) {
        setResults(response.data.relevantItems || []);
      }
    } catch (error) {
      toast.error('Failed to get answer. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setQuery(suggestion);
    setShowSuggestions(false);
    handleSemanticSearch(new Event('submit'));
  };

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <Breadcrumb />
        {/* Mode Toggle */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center mb-8"
        >
          <div className="glass-card p-1 flex gap-1">
            <button
              onClick={() => setMode('semantic')}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg transition-all duration-300 ${
                mode === 'semantic'
                  ? 'bg-primary text-white shadow-lg'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <MagnifyingGlassIcon className="w-5 h-5" />
              Semantic Search
            </button>
            <button
              onClick={() => setMode('ask')}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg transition-all duration-300 ${
                mode === 'ask'
                  ? 'bg-primary text-white shadow-lg'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <ChatBubbleLeftRightIcon className="w-5 h-5" />
              Ask AI
            </button>
          </div>
        </motion.div>

        {/* Search Input */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-12"
        >
          {mode === 'semantic' ? (
            <form onSubmit={handleSemanticSearch} className="relative">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  placeholder="Search your notes... (e.g., 'JavaScript' or 'React hooks')"
                  className="input-field pl-12 pr-24 py-4 text-lg"
                  autoComplete="off"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={loading}
                  className="absolute right-2 top-1/2 -translate-y-1/2"
                >
                  <SparklesIcon className="w-5 h-5 mr-2" />
                  Search
                </Button>
              </div>

              <AnimatePresence>
                {showSuggestions && suggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute top-full left-0 right-0 mt-2 glass-card z-20 overflow-hidden"
                  >
                    {suggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="w-full text-left px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-2"
                      >
                        <MagnifyingGlassIcon className="w-4 h-4 text-gray-400" />
                        <span>{suggestion}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          ) : (
            <form onSubmit={handleAskQuestion} className="relative">
              <div className="relative">
                <ChatBubbleLeftRightIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask about your notes... (e.g., 'What JavaScript concepts do I have?')"
                  className="input-field pl-12 pr-24 py-4 text-lg"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={loading}
                  className="absolute right-2 top-1/2 -translate-y-1/2"
                >
                  <SparklesIcon className="w-5 h-5 mr-2" />
                  Ask
                </Button>
              </div>
            </form>
          )}
        </motion.div>

        {/* AI Answer Section */}
        {mode === 'ask' && answer && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <Card className="p-6 bg-gradient-to-r from-primary/10 to-accent/10 border-primary/30">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-primary to-accent rounded-xl flex items-center justify-center flex-shrink-0">
                  <SparklesSolid className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-2">AI Answer</h3>
                  <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{answer.answer}</p>
                  {answer.sources && answer.sources.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-white/10">
                      <p className="text-sm text-gray-400 mb-2">Sources:</p>
                      <div className="flex flex-wrap gap-2">
                        {answer.sources.map((source) => (
                          <span
                            key={source.id}
                            className="px-2 py-1 bg-primary/20 rounded text-xs"
                          >
                            {source.title}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Results Section */}
        {(results.length > 0 || loading) && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold gradient-text">
                {mode === 'semantic' ? 'Search Results' : 'Related Notes'}
                {!loading && results.length > 0 && (
                  <span className="text-sm text-gray-400 ml-2">({results.length} results)</span>
                )}
              </h2>
              {!loading && results.length > 0 && (
                <Button variant="ghost" size="sm" onClick={() => { setResults([]); setQuery(''); setAnswer(null); }}>
                  <XMarkIcon className="w-5 h-5 mr-1" />
                  Clear
                </Button>
              )}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="glass-card p-6 animate-pulse">
                    <div className="h-4 bg-white/10 rounded w-3/4 mb-4" />
                    <div className="h-3 bg-white/10 rounded w-full mb-2" />
                    <div className="h-3 bg-white/10 rounded w-2/3" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                  {results.map((result) => (
                    <div key={result._id} className="relative">
                      {result.relevance && (
                        <div className="absolute -top-2 -right-2 z-10">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            result.relevance === 'high' 
                              ? 'bg-green-500 text-white' 
                              : result.relevance === 'medium'
                              ? 'bg-yellow-500 text-black'
                              : 'bg-gray-500 text-white'
                          }`}>
                            {result.relevance} relevance
                          </span>
                        </div>
                      )}
                      <ItemCard item={result} onUpdate={() => window.location.reload()} onDelete={() => window.location.reload()} />
                    </div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {!loading && results.length === 0 && !answer && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
            <div className="w-32 h-32 bg-gradient-to-r from-primary/20 to-accent/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <SparklesIcon className="w-16 h-16 text-primary" />
            </div>
            <h3 className="text-2xl font-semibold mb-2">
              {mode === 'semantic' ? 'Search Your Knowledge' : 'Ask Questions About Your Notes'}
            </h3>
            <p className="text-gray-400 max-w-md mx-auto">
              {mode === 'semantic'
                ? 'Enter keywords to find relevant notes from your knowledge base.'
                : 'Ask questions and AI will find answers from your personal notes.'}
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default AISearch;