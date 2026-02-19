import React from 'react';
import GlassCard from './GlassCard';
import { Map as MapIcon } from 'lucide-react';

const WeatherMap = ({ location }) => {
    if (!location) return null;

    const { lat, lon, name } = location;

    // Using Google Maps Embed with direct coordinates for pinpoint accuracy
    const mapUrl = `https://maps.google.com/maps?q=${lat},${lon}&t=&z=10&ie=UTF8&iwloc=&output=embed`;

    return (
        <div className="mt-12">
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <MapIcon className="text-accent" /> Weather Radar & Map
            </h3>
            <GlassCard className="p-0 overflow-hidden border-none" delay={0.2}>
                <div className="relative w-full h-[450px] rounded-[24px] overflow-hidden">
                    <iframe
                        title={`Weather map for ${name}`}
                        width="100%"
                        height="100%"
                        src={mapUrl}
                        frameBorder="0"
                        className="rounded-[24px]"
                        style={{ filter: 'contrast(1.1) brightness(0.9)' }}
                    ></iframe>

                    {/* Overlay to maintain glassmorphism feel at edges */}
                    <div className="absolute inset-0 pointer-events-none border-[12px] border-transparent rounded-[24px] shadow-[inset_0_0_40px_rgba(0,0,0,0.3)]"></div>
                </div>
                <div className="p-4 bg-white/5 backdrop-blur-md">
                    <p className="text-xs text-center text-text-secondary">
                        Live satellite radar for <span className="text-white font-semibold">{name}</span>. Drag to explore surrounding areas.
                    </p>
                </div>
            </GlassCard>
        </div>
    );
};

export default WeatherMap;
