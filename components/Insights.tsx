import React from 'react';
import HistoricalData from './HistoricalData';
import PolicyBriefing from './PolicyBriefing';
import ProposalAnalysis from './ProposalAnalysis';
import Technologies from './Technologies';
import ComplianceReport from './ComplianceReport';
import type { DebrisObject } from '../types';

interface InsightsProps {
    debrisData: DebrisObject[];
}

const Insights: React.FC<InsightsProps> = ({ debrisData }) => {
    return (
        <div className="space-y-16">
            <section id="technologies">
                <Technologies />
            </section>

            <section id="compliance-policy" className="space-y-8">
                 <div className="text-center max-w-2xl mx-auto">
                    <h2 className="text-3xl font-bold text-slate-50">Siyosat va Muvofiqlik</h2>
                    <p className="mt-4 text-lg text-slate-400">
                       Xalqaro kosmik qoidalarga rioya qilish bo'yicha operatorlar faoliyatining tahlili va reytingi.
                    </p>
                </div>
                <ComplianceReport debrisData={debrisData} />
            </section>
            
            <section id="historical-data" className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
                 <div className="lg:col-span-1">
                    <h2 className="text-3xl font-bold text-slate-50 mb-2">Tarixiy Kontekst</h2>
                    <p className="text-lg text-slate-400">
                        Kosmik chiqindilar muammosi vaqt o'tishi bilan qanday kuchayganini tushunish uchun tarixiy ma'lumotlarni o'rganing.
                    </p>
                 </div>
                 <div className="lg:col-span-2">
                    <HistoricalData />
                 </div>
            </section>
            
            <section id="ai-analysis" className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <ProposalAnalysis />
                <PolicyBriefing />
            </section>
        </div>
    );
};

export default Insights;