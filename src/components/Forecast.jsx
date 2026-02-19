import React from 'react';
import GlassCard from './GlassCard';

const Forecast = ({ forecast }) => {
    if (!forecast) return null;

    return (
        <div className="mt-8">
            <h3 className="text-2xl font-bold mb-6">7-Day Forecast</h3>
            <div className="flex gap-4 overflow-x-auto pb-4 -mx-2 px-2 scroll-smooth">
                {forecast.forecastday.map((day, index) => (
                    <GlassCard
                        key={day.date}
                        className="min-w-[160px] flex flex-col items-center p-4 gap-2"
                        delay={0.1 + index * 0.05}
                    >
                        <p className="font-medium text-sm">
                            {new Date(day.date).toLocaleDateString([], { weekday: 'short' })}
                        </p>
                        <p className="text-xs text-text-secondary">
                            {new Date(day.date).toLocaleDateString([], { day: 'numeric', month: 'short' })}
                        </p>
                        <img src={day.day.condition.icon} alt={day.day.condition.text} className="w-12 h-12 my-2" />
                        <div className="flex gap-2 font-semibold">
                            <span className="text-white">{Math.round(day.day.maxtemp_c)}°</span>
                            <span className="text-text-secondary">{Math.round(day.day.mintemp_c)}°</span>
                        </div>
                        <p className="text-[10px] text-center text-text-secondary line-clamp-1">{day.day.condition.text}</p>
                    </GlassCard>
                ))}
            </div>
        </div>
    );
};

export default Forecast;
