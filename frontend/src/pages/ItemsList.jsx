import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import { itemsAPI } from '../services/api';
import ItemCard from '../components/Items/ItemCard';
import Button from '../components/UI/Button';
import Input from '../components/UI/Input';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  XMarkIcon,
  PlusIcon,
  HeartIcon,
  ArchiveBoxIcon,
  BookmarkIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';  
import { useDebounce } from '../hooks/useDebounce';
import Breadcrumb from '../components/Layout/Breadcrumb';
const ItemsList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    pages: 1
  });
 
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [filter, setFilter] = useState(searchParams.get('filter') || 'all');
  const [showFilters, setShowFilters] = useState(false);

  const filters = [
    { id: 'all', label: 'All Notes', icon: DocumentTextIcon },
    { id: 'favorite', label: 'Favorites', icon: HeartIcon },
    { id: 'archived', label: 'Archived', icon: ArchiveBoxIcon },
    { id: 'readLater', label: 'Read Later', icon: BookmarkIcon },
  ];

 // In ItemsList.jsx, make sure the fetchItems function looks like this:
const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
        const params = {
            page: pagination.page,
            limit: 12,
            ...(search && { search }),
            ...(filter !== 'all' && { [filter]: true })  // This sends favorite=true, archived=true, etc.
        };
        
        console.log('Fetching with params:', params); // Debug log
        
        const response = await itemsAPI.getAll(params);
        setItems(response.data.data);
        setPagination({
            page: response.data.pagination.page,
            total: response.data.pagination.total,
            pages: response.data.pagination.pages
        });
    } catch (error) {
        console.error('Failed to fetch items:', error);
        toast.error('Failed to load items');
    } finally {
        setLoading(false);
    }
}, [pagination.page, search, filter]);

 const debouncedSearch = useDebounce(search, 500);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  useEffect(() => {
    const params = {};
    if (search) params.search = search;
    if (filter !== 'all') params.filter = filter;
    setSearchParams(params);
  }, [search, filter, setSearchParams]);

  useEffect(() => {
    if (debouncedSearch !== undefined) {
        setPagination(prev => ({ ...prev, page: 1 }));
    }
}, [debouncedSearch]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchItems();
  };

  const clearSearch = () => {
    setSearch('');
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
      <Breadcrumb/>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold gradient-text mb-2">My Knowledge Base</h1>
              <p className="text-gray-400">
                {pagination.total} {pagination.total === 1 ? 'note' : 'notes'} in your collection
              </p>
            </div>
            
            <Button onClick={() => window.location.href = '/items/new'}>
              <PlusIcon className="w-5 h-5 mr-2" />
              New Note
            </Button>
          </div>
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex gap-4">
            <form onSubmit={handleSearch} className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search your notes..."
                className="input-field pl-10 pr-10"
              />
              {search && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  <XMarkIcon className="w-5 h-5 text-gray-400 hover:text-white" />
                </button>
              )}
            </form>
            
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowFilters(!showFilters)}
            >
              <FunnelIcon className="w-5 h-5" />
            </Button>
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 overflow-hidden"
              >
                <div className="flex flex-wrap gap-3 p-4 glass-card rounded-xl">
                  {filters.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => handleFilterChange(f.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 ${
                        filter === f.id
                          ? 'bg-primary text-white shadow-lg shadow-primary/30'
                          : 'bg-surface/50 text-gray-400 hover:bg-primary/20 hover:text-white'
                      }`}
                    >
                      <f.icon className="w-4 h-4" />
                      <span>{f.label}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Items Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="glass-card p-6 animate-pulse">
                <div className="h-4 bg-white/10 rounded w-3/4 mb-4" />
                <div className="h-3 bg-white/10 rounded w-full mb-2" />
                <div className="h-3 bg-white/10 rounded w-2/3 mb-4" />
                <div className="flex gap-2">
                  <div className="h-8 w-8 bg-white/10 rounded" />
                  <div className="h-8 w-8 bg-white/10 rounded" />
                  <div className="h-8 w-8 bg-white/10 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-12 text-center"
          >
            <DocumentTextIcon className="w-20 h-20 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No notes found</h3>
            <p className="text-gray-400 mb-6">
              {search || filter !== 'all'
                ? "Try adjusting your search or filters"
                : "Start capturing your knowledge by creating your first note"}
            </p>
            {(search || filter !== 'all') ? (
              <Button variant="secondary" onClick={clearSearch}>
                Clear Filters
              </Button>
            ) : (
              <Button onClick={() => window.location.href = '/items/new'}>
                Create Your First Note
              </Button>
            )}
          </motion.div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <AnimatePresence>
                {items.map((item) => (
                  <ItemCard
                    key={item._id}
                    item={item}
                    onUpdate={fetchItems}
                    onDelete={fetchItems}
                  />
                ))}
              </AnimatePresence>
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-center gap-2 mt-12"
              >
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                >
                  Previous
                </Button>
                
                <div className="flex gap-2">
                  {[...Array(Math.min(5, pagination.pages))].map((_, i) => {
                    let pageNum;
                    if (pagination.pages <= 5) {
                      pageNum = i + 1;
                    } else if (pagination.page <= 3) {
                      pageNum = i + 1;
                    } else if (pagination.page >= pagination.pages - 2) {
                      pageNum = pagination.pages - 4 + i;
                    } else {
                      pageNum = pagination.page - 2 + i;
                    }
                    
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-10 h-10 rounded-lg transition-all duration-300 ${
                          pagination.page === pageNum
                            ? 'bg-primary text-white shadow-lg shadow-primary/30'
                            : 'bg-surface/50 text-gray-400 hover:bg-primary/20 hover:text-white'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.pages}
                >
                  Next
                </Button>
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ItemsList;