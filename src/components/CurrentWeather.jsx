import React from 'react';
import { Wind, Droplets, Thermometer, Eye, Sunrise, Sunset, CloudRain } from 'lucide-react';
import GlassCard from './GlassCard';

const CurrentWeather = ({ weather }) => {
    if (!weather) return null;

    const { current, location } = weather;

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Main Stats */}
            <GlassCard className="md:col-span-2 flex flex-col justify-between min-h-[300px]" delay={0.1}>
                <div className="flex justify-between items-start">
                    <div>
                        <h2 className="text-4xl font-bold mb-1">{location.name}</h2>
                        <p className="text-text-secondary">{location.region}, {location.country}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-xl font-medium">{new Date(location.localtime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        <p className="text-text-secondary">{new Date(location.localtime).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'short' })}</p>
                    </div>
                </div>

                <div className="flex items-center gap-8 mt-4">
                    <div className="flex items-center">
                        <img src={current.condition.icon} alt={current.condition.text} className="w-24 h-24" />
                        <div className="ml-4">
                            <h1 className="text-7xl font-bold">{Math.round(current.temp_c)}°</h1>
                            <p className="text-xl text-text-secondary">{current.condition.text}</p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2">
                            <Thermometer className="w-4 h-4 text-accent" />
                            <span>Feels like: {Math.round(current.feelslike_c)}°</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Wind className="w-4 h-4 text-accent" />
                            <span>Wind: {current.wind_kph} km/h</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Droplets className="w-4 h-4 text-accent" />
                            <span>Humidity: {current.humidity}%</span>
                        </div>
                    </div>
                </div>
            </GlassCard>

            {/* Side Stats */}
            <div className="grid grid-cols-2 gap-4">
                <StatCard icon={<Droplets className="w-5 h-5" />} label="Precipitation" value={`${current.precip_mm} mm`} />
                <StatCard icon={<Wind className="w-5 h-5" />} label="Pressure" value={`${current.pressure_mb} mb`} />
                <StatCard icon={<Eye className="w-5 h-5" />} label="Visibility" value={`${current.vis_km} km`} />
                <StatCard icon={<Thermometer className="w-5 h-5" />} label="UV Index" value={current.uv} />
            </div>
        </div>
    );
};

const StatCard = ({ icon, label, value }) => (
    <GlassCard className="p-4 flex flex-col items-center justify-center text-center">
        <div className="text-accent mb-2">{icon}</div>
        <p className="text-xs text-text-secondary uppercase tracking-wider">{label}</p>
        <p className="text-lg font-semibold">{value}</p>
    </GlassCard>
);

export default CurrentWeather;
