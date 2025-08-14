import React from 'react';
import type { ConjunctionEvent, DebrisObject } from '../types';
import Events from './Events';
import ReentryForecast from './ReentryForecast';

interface RiskCenterProps {
    debrisData: DebrisObject[];
    conjunctions: ConjunctionEvent[];
}

const RiskCenter: React.FC<RiskCenterProps> = ({ debrisData, conjunctions }) => {
    return (
        <div className="space-y-8">
            <div className="text-center">
                <h1 className="text-3xl font-bold text-slate-50">Xavf Markazi</h1>
                <p className="mt-2 text-lg text-slate-400">Potensial to'qnashuvlar va Yerga qaytish hodisalarining real vaqtdagi monitoringi.</p>
            </div>
            <section id="conjunction-events">
                <Events events={conjunctions} />
            </section>
            <section id="reentry-forecasts">
                <ReentryForecast debrisData={debrisData} />
            </section>
        </div>
    );
};

export default RiskCenter;