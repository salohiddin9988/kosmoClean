
import React, { useState, useMemo } from 'react';
import DebrisMap from './DebrisMap';
import type { DebrisObject, ConjunctionEvent } from '../types';
import StatCard from './StatCard';
import { Card } from './ui/Card';
import { UsersIcon, ShieldCheckIcon, ExclamationTriangleIcon, DownloadIcon, ChevronDownIcon, ChevronUpIcon } from './ui/Icons';
import { Button } from './ui/Button';

interface MissionControlProps {
    debrisData: DebrisObject[];
    conjunctions: ConjunctionEvent[];
}

const MissionControl: React.FC<MissionControlProps> = ({ debrisData, conjunctions }) => {
    const [isStatsVisible, setIsStatsVisible] = useState(true);

    const stats = useMemo(() => {
        const highRiskCount = debrisData.filter(d => d.riskLevel === 'High' || d.riskLevel === 'Critical').length;
        const reentriesCount = debrisData.filter(d => d.reentering).length;
        return {
            total: debrisData.length,
            highRisk: highRiskCount,
            conjunctions: conjunctions.length,
            reentries: reentriesCount
        };
    }, [debrisData, conjunctions]);

    return (
        <div className="h-full w-full relative">
            <DebrisMap debrisData={debrisData} />

            <div className="absolute top-4 left-4 z-10 w-full max-w-sm">
                <Card className="bg-slate-900/60 backdrop-blur-lg border-slate-700/50">
                     <div className="flex justify-between items-center p-2">
                        <h3 className="text-sm font-semibold pl-2">Tezkor Ma'lumotlar</h3>
                        <Button variant="secondary" size="sm" onClick={() => setIsStatsVisible(!isStatsVisible)}>
                            {isStatsVisible ? <ChevronUpIcon/> : <ChevronDownIcon/>}
                        </Button>
                     </div>
                    {isStatsVisible && (
                        <div className="grid grid-cols-2 gap-2 p-2 pt-0">
                            <StatCard title="Umumiy Obyektlar" value={stats.total.toString()} icon={<UsersIcon />} />
                            <StatCard title="Yuqori Xavfli" value={stats.highRisk.toString()} icon={<ShieldCheckIcon />} />
                            <StatCard title="To'qnashuvlar" value={stats.conjunctions.toString()} icon={<ExclamationTriangleIcon />} />
                            <StatCard title="Yerga Qaytishlar" value={stats.reentries.toString()} icon={<DownloadIcon />} />
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
};

export default MissionControl;
