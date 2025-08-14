import React from 'react';
import type { DebrisObject } from '../types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { DownloadIcon } from './ui/Icons';

interface ReentryForecastProps {
    debrisData: DebrisObject[];
}

const ReentryForecast: React.FC<ReentryForecastProps> = ({ debrisData }) => {
    
    const reenteringObjects = debrisData
        .filter(d => d.reentering && d.timeToReentry)
        .sort((a, b) => a.timeToReentry! - b.timeToReentry!);

    const getReentryTime = (hours: number) => {
        const date = new Date(Date.now() + hours * 60 * 60 * 1000);
        return date.toLocaleString('uz-UZ', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'UTC'
        }) + ' (UTC)';
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <DownloadIcon />
                    Yerga Qaytish Prognozlari
                </CardTitle>
                <CardDescription>Atmosferaga yaqinlashayotgan va potentsial xavf tug'dirishi mumkin bo'lgan obyektlar ro'yxati.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-400">
                        <thead className="text-xs text-slate-300 uppercase bg-slate-800">
                            <tr>
                                <th scope="col" className="px-6 py-3">Obyekt ID</th>
                                <th scope="col" className="px-6 py-3">Turi</th>
                                <th scope="col" className="px-6 py-3">Operator</th>
                                <th scope="col" className="px-6 py-3">Hajmi (taxminan)</th>
                                <th scope="col" className="px-6 py-3">Prognoz qilinayotgan vaqt</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reenteringObjects.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="text-center py-8 text-slate-500">
                                        Yaqin vaqt ichida xavfli obyektlarning Yerga qaytishi kutilmayapti.
                                    </td>
                                </tr>
                            )}
                            {reenteringObjects.map(obj => (
                                <tr key={obj.id} className="bg-slate-900 border-b border-slate-800 hover:bg-slate-800/50">
                                    <td className="px-6 py-4 font-medium text-slate-200">{obj.id}</td>
                                    <td className="px-6 py-4">{obj.type}</td>
                                    <td className="px-6 py-4">{obj.operator}</td>
                                    <td className="px-6 py-4">{obj.size.toFixed(1)} m</td>
                                    <td className="px-6 py-4 text-amber-400">{getReentryTime(obj.timeToReentry!)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </CardContent>
        </Card>
    );
};

export default ReentryForecast;