import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2 } from 'lucide-react';
import { searchLocations } from '../api/weatherApi';

const WeatherSearch = ({ onSelectLocation }) => {
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (query.length > 2) {
                setLoading(true);
                try {
                    const response = await searchLocations(query);
                    setSuggestions(response.data);
                    setShowDropdown(true);
                } catch (error) {
                    console.error('Error searching locations:', error);
                } finally {
                    setLoading(false);
                }
            } else {
                setSuggestions([]);
                setShowDropdown(false);
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [query]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative w-full" ref={dropdownRef}>
            <div className="glass-dark flex items-center px-4 py-3 gap-3 w-full">
                <Search className="text-gray-400 w-5 h-5 flex-shrink-0" />
                <input
                    type="text"
                    className="bg-transparent text-white w-full text-lg placeholder:text-gray-500 border-none outline-none"
                    placeholder="Search city..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => query.length > 2 && setShowDropdown(true)}
                />
                {loading && <Loader2 className="animate-spin text-accent w-5 h-5 flex-shrink-0" />}
            </div>

            {showDropdown && suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 glass-dark z-50 overflow-hidden shadow-2xl animate-fadeIn">
                    {suggestions.map((loc) => (
                        <div
                            key={loc.id}
                            className="px-4 py-3 hover:bg-white/10 cursor-pointer flex items-center gap-3 border-b border-white/5 last:border-none"
                            onClick={() => {
                                // Pass lat,lon for 100% accuracy, but display the full name
                                onSelectLocation(`${loc.lat},${loc.lon}`, loc.fullName);
                                setQuery(loc.name);
                                setShowDropdown(false);
                            }}
                        >
                            <MapPin className="text-accent w-4 h-4" />
                            <div className="flex-1">
                                <p className="text-sm font-medium">{loc.name}</p>
                                <p className="text-xs text-gray-400">
                                    {loc.region ? `${loc.region}, ` : ''}{loc.country}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default WeatherSearch;
