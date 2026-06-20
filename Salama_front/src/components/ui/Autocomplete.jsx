import { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function Autocomplete({ 
  value, 
  onChange, 
  onSearch, 
  placeholder = 'Rechercher...', 
  disabled = false,
  className = '',
  displayField = 'nom',
  valueField = 'id',
  floatingTop = false,
  renderSuggestion = null
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  // Initialize with the provided value
  useEffect(() => {
    if (value && typeof value === 'object') {
      setSearchQuery(value[displayField] || '');
    } else if (value && typeof value === 'string') {
      setSearchQuery(value);
    } else {
      setSearchQuery('');
    }
  }, [value, displayField]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = async (inputValue) => {
    setSearchQuery(inputValue);
    setSelectedIndex(-1);

    if (onChange) {
      onChange(inputValue);
    }
    
    if (!inputValue.trim()) {
      setSuggestions([]);
      setIsOpen(false);
      onChange(null);
      return;
    }

    setLoading(true);
    try {
      const response = await onSearch(inputValue);
      let results = [];

      if (Array.isArray(response)) {
        results = response;
      } else if (response && response.success !== undefined) {
        results = Array.isArray(response.data) ? response.data : [];
      } else if (response && Array.isArray(response.data)) {
        results = response.data;
      }

      if (results.length > 0) {
        setSuggestions(results);
        setIsOpen(true);
      } else {
        setSuggestions([]);
        setIsOpen(false);
      }
    } catch (error) {
      console.error('Error searching:', error);
      setSuggestions([]);
      setIsOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSuggestion = (suggestion) => {
    setSearchQuery(suggestion[displayField]);
    onChange(suggestion);
    setIsOpen(false);
    setSelectedIndex(-1);
  };

  const handleKeyDown = (e) => {
    if (!isOpen || suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : suggestions.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          handleSelectSuggestion(suggestions[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const handleClear = () => {
    setSearchQuery('');
    onChange(null);
    setSuggestions([]);
    setIsOpen(false);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (suggestions.length > 0) {
              setIsOpen(true);
            }
          }}
          placeholder={placeholder}
          disabled={disabled}
          className={cn(
            'w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed',
            className
          )}
        />
        
        <div className="absolute inset-y-0 right-0 flex items-center">
          {loading ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-teal-500 mr-3"></div>
          ) : searchQuery ? (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 text-gray-400 hover:text-gray-600 mr-2"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <Search className="h-4 w-4 text-gray-400 mr-3" />
          )}
        </div>
      </div>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => {
              setIsOpen(false);
              setSelectedIndex(-1);
            }}
          />
          <div className={cn(
            // If floatingTop is true, render a large fixed panel near the top
            floatingTop
              ? 'fixed top-4 left-0 right-0 mx-auto z-50 max-w-5xl p-4'
              : 'absolute top-full left-0 right-0 mt-1'
          )}>
            <div className={cn(
              'bg-white border border-gray-200 rounded-md shadow-lg',
              floatingTop ? 'max-h-[70vh] overflow-auto' : 'max-h-60 overflow-auto'
            )}>
              <div className="p-2">
                {suggestions.length > 0 ? (
                  suggestions.map((suggestion, index) => (
                    <div
                      key={suggestion[valueField] || index}
                      onClick={() => handleSelectSuggestion(suggestion)}
                      className={cn(
                        'px-3 py-2 cursor-pointer hover:bg-gray-100 border-b border-gray-100 last:border-b-0',
                        selectedIndex === index && 'bg-teal-50 text-teal-600'
                      )}
                    >
                      {renderSuggestion ? (
                        renderSuggestion(suggestion)
                      ) : (
                        <div className="flex flex-col">
                          <span className="font-medium">{suggestion[displayField]}</span>
                          {(suggestion.role || suggestion.specialization) && (
                            <span className="text-sm text-gray-500">
                              {suggestion.role && `${suggestion.role}`}
                              {suggestion.role && suggestion.specialization && ' • '}
                              {suggestion.specialization && `${suggestion.specialization}`}
                            </span>
                          )}
                          {suggestion.email && (
                            <span className="text-xs text-gray-400">{suggestion.email}</span>
                          )}
                          {/* Stock info when available */}
                          {(suggestion.quantite !== undefined || suggestion.stock_quantity !== undefined) && (
                            <div className="flex items-center gap-2 mt-1">
                              <span className={cn(
                                'text-xs font-medium px-1.5 py-0.5 rounded',
                                (suggestion.quantite ?? suggestion.stock_quantity) <= 0
                                  ? 'bg-red-100 text-red-700'
                                  : (suggestion.quantite ?? suggestion.stock_quantity) <= (suggestion.seuil_alerte ?? suggestion.min_stock_level ?? 0)
                                    ? 'bg-yellow-100 text-yellow-700'
                                    : 'bg-green-100 text-green-700'
                              )}>
                                Stock: {suggestion.quantite ?? suggestion.stock_quantity}
                              </span>
                              {(suggestion.prix !== undefined || suggestion.price !== undefined) && (
                                <span className="text-xs text-gray-400">
                                  {(suggestion.prix ?? suggestion.price)?.toLocaleString()} F
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="px-3 py-2 text-gray-500 text-sm">
                    Aucun résultat
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
