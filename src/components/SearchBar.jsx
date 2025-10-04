import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, MapPin, X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import weatherService from '../services/weatherService';

const SearchBar = ({ onSearch, onUseCurrentLocation, loading }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [searchLoading, setSearchLoading] = useState(false);
  const searchRef = useRef(null);
  const debounceTimer = useRef(null);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search for autocomplete
  const searchCities = useCallback(async (searchQuery) => {
    if (!searchQuery || searchQuery.length < 2) {
      setSuggestions([]);
      return;
    }

    setSearchLoading(true);
    try {
      const results = await weatherService.searchCities(searchQuery);
      setSuggestions(results);
      setShowSuggestions(true);
    } catch (error) {
      console.error('Error searching cities:', error);
      setSuggestions([]);
    } finally {
      setSearchLoading(false);
    }
  }, []);

  // Handle input change with debounce
  const handleInputChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    setSelectedIndex(-1);

    // Clear previous timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    // Set new timer for debounced search
    debounceTimer.current = setTimeout(() => {
      searchCities(value);
    }, 300);
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      if (selectedIndex >= 0 && suggestions[selectedIndex]) {
        selectSuggestion(suggestions[selectedIndex]);
      } else {
        onSearch(query);
        setQuery('');
        setShowSuggestions(false);
      }
    }
  };

  // Select a suggestion
  const selectSuggestion = (suggestion) => {
    onSearch(suggestion.lat, suggestion.lon, suggestion.displayName);
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
    setSelectedIndex(-1);
  };

  // Handle keyboard navigation
  const handleKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Escape':
        setShowSuggestions(false);
        setSelectedIndex(-1);
        break;
      case 'Enter':
        if (selectedIndex >= 0) {
          e.preventDefault();
          selectSuggestion(suggestions[selectedIndex]);
        }
        break;
      default:
        break;
    }
  };

  // Clear search
  const clearSearch = () => {
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
    setSelectedIndex(-1);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-2xl mx-auto mb-8 relative"
      ref={searchRef}
    >
      <div className="flex gap-2">
        <form onSubmit={handleSubmit} className="flex-1 relative">
          <input
            type="text"
            value={query}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => query.length >= 2 && setShowSuggestions(true)}
            placeholder="Search for a city..."
            className="w-full px-6 py-4 pr-24 rounded-2xl bg-white/20 backdrop-blur-md text-white placeholder-white/70 border-2 border-white/30 focus:outline-none focus:border-white/50 transition-all duration-300 text-lg"
            aria-label="Search for a city"
            aria-autocomplete="list"
            aria-controls="search-suggestions"
            aria-expanded={showSuggestions}
          />
          
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
            {searchLoading && (
              <div className="p-2">
                <Loader2 className="w-5 h-5 text-white animate-spin" />
              </div>
            )}
            
            {query && !searchLoading && (
              <button
                type="button"
                onClick={clearSearch}
                className="p-2 hover:bg-white/20 rounded-xl transition-all duration-300"
                aria-label="Clear search"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            )}
            
            <button
              type="submit"
              className="p-2 hover:bg-white/20 rounded-xl transition-all duration-300"
              disabled={loading || !query.trim()}
              aria-label="Search"
            >
              <Search className="w-6 h-6 text-white" />
            </button>
          </div>

          {/* Autocomplete Suggestions */}
          <AnimatePresence>
            {showSuggestions && suggestions.length > 0 && (
              <motion.ul
                id="search-suggestions"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="absolute top-full mt-2 w-full bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-2xl shadow-2xl overflow-hidden z-50 border-2 border-white/30"
                role="listbox"
              >
                {suggestions.map((suggestion, index) => (
                  <motion.li
                    key={`${suggestion.lat}-${suggestion.lon}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className={`px-6 py-3 cursor-pointer transition-colors duration-200 ${
                      index === selectedIndex
                        ? 'bg-blue-500/20 dark:bg-blue-600/30'
                        : 'hover:bg-white/50 dark:hover:bg-gray-700/50'
                    }`}
                    onClick={() => selectSuggestion(suggestion)}
                    role="option"
                    aria-selected={index === selectedIndex}
                  >
                    <div className="flex items-center gap-3">
                      <MapPin className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {suggestion.name}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {suggestion.state && `${suggestion.state}, `}{suggestion.country}
                        </div>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </form>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onUseCurrentLocation}
          disabled={loading}
          className="px-6 py-4 bg-white/20 backdrop-blur-md rounded-2xl border-2 border-white/30 hover:bg-white/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          title="Use current location"
          aria-label="Use current location"
        >
          <MapPin className="w-6 h-6 text-white" />
        </motion.button>
      </div>
    </motion.div>
  );
};

export default SearchBar;
