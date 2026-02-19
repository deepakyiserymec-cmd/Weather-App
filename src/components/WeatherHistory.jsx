import React, { useState } from 'react';
import { Calendar, History, Search, Loader2 } from 'lucide-react';
import GlassCard from './GlassCard';
import { fetchHistory } from '../api/weatherApi';

const WeatherHistory = ({ location }) => {
    const [date, setDate] = useState('');
    const [historyData, setHistoryData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleFetchHistory = async () => {
        if (!date || !location) return;
        setLoading(true);
        setError('');
        try {
            const response = await fetchHistory(location, date);
            setHistoryData(response.data);
        } catch (err) {
            console.error(err);
            setError('Could not fetch history for this date. (Free API: only last 7 days supported)');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="mt-8">
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <History className="text-accent" /> Weather History
            </h3>

            <GlassCard className="mb-6">
                <div className="flex flex-col md:flex-row gap-4 items-end">
                    <div className="flex-1 w-full">
                        <label className="text-xs text-text-secondary uppercase mb-2 block tracking-widest">Select Date</label>
                        <div className="glass-dark flex items-center px-4 py-3 gap-3">
                            <Calendar className="text-gray-400 w-5 h-5" />
                            <input
                                type="date"
                                className="bg-transparent text-white w-full text-lg [color-scheme:dark]"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                max={new Date().toLocaleDateString('en-ca')}
                            />
                        </div>
                    </div>
                    <button
                        onClick={handleFetchHistory}
                        disabled={loading || !date}
                        className="glass-dark bg-accent/20 hover:bg-accent/40 px-8 py-3.5 flex items-center gap-2 font-semibold disabled:opacity-50 h-[54px] transition-all"
                    >
                        {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <Search className="w-5 h-5" />}
                        Get Data
                    </button>
                </div>
                {error && <p className="text-red-400 mt-4 text-sm">{error}</p>}
            </GlassCard>

            {historyData && (
                <div className="animate-fadeIn">
                    <GlassCard className="flex flex-col md:flex-row items-center gap-8 justify-between">
                        <div className="flex items-center gap-6">
                            <img
                                src={historyData.forecast.forecastday[0].day.condition.icon}
                                alt="history weather"
                                className="w-20 h-20"
                            />
                            <div>
                                <h4 className="text-3xl font-bold">{Math.round(historyData.forecast.forecastday[0].day.avgtemp_c)}°</h4>
                                <p className="text-text-secondary">{historyData.forecast.forecastday[0].day.condition.text}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                            <HistoryStat label="Max Temp" value={`${Math.round(historyData.forecast.forecastday[0].day.maxtemp_c)}°`} />
                            <HistoryStat label="Min Temp" value={`${Math.round(historyData.forecast.forecastday[0].day.mintemp_c)}°`} />
                            <HistoryStat label="Wind" value={`${historyData.forecast.forecastday[0].day.maxwind_kph} km/h`} />
                            <HistoryStat label="Rain" value={`${historyData.forecast.forecastday[0].day.totalprecip_mm} mm`} />
                        </div>
                    </GlassCard>
                </div>
            )}
        </div>
    );
};

const HistoryStat = ({ label, value }) => (
    <div className="text-center">
        <p className="text-[10px] text-text-secondary uppercase mb-1">{label}</p>
        <p className="text-lg font-semibold">{value}</p>
    </div>
);

export default WeatherHistory;
