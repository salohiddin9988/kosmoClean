
import React from 'react';
import type { ConjunctionEvent } from '../types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { ExclamationTriangleIcon } from './ui/Icons';

interface EventsProps {
    events: ConjunctionEvent[];
}

const Events: React.FC<EventsProps> = ({ events }) => {
    
    const formatTCA = (date: Date) => {
        return date.toLocaleString('uz-UZ', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZone: 'UTC',
            timeZoneName: 'short'
        });
    }

    const formatPc = (pc: number) => {
        return pc.toExponential(2);
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Potensial Yaqinlashuv Hodisalari (Conjunctions)</CardTitle>
                <CardDescription>Keyingi 24 soat ichida kutilayotgan yuqori xavfli yaqinlashuvlar monitoringi.</CardDescription>
            </CardHeader>
            <CardContent>
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-400">
                        <thead className="text-xs text-slate-300 uppercase bg-slate-800">
                            <tr>
                                <th scope="col" className="px-6 py-3">Xavf</th>
                                <th scope="col" className="px-6 py-3">Obyekt A (ID)</th>
                                <th scope="col" className="px-6 py-3">Obyekt B (ID)</th>
                                <th scope="col" className="px-6 py-3">Yaqinlashuv Vaqti (TCA)</th>
                                <th scope="col" className="px-6 py-3">Minimal Masofa</th>
                                <th scope="col" className="px-6 py-3">To'qnashuv Ehtimoli (Pc)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {events.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="text-center py-8 text-slate-500">
                                        Keyingi 24 soat ichida yuqori xavfli yaqinlashuvlar kutilmayapti.
                                    </td>
                                </tr>
                            )}
                            {events.map((event) => (
                                <tr key={event.id} className={`border-b border-slate-800 ${event.probabilityOfCollision > 1e-4 ? 'bg-red-900/20' : 'bg-slate-900'} hover:bg-slate-800/50`}>
                                    <td className="px-6 py-4 flex justify-center">
                                        {event.probabilityOfCollision > 1e-4 && <ExclamationTriangleIcon className="text-[#ff3366] w-5 h-5"/>}
                                        {event.probabilityOfCollision <= 1e-4 && event.probabilityOfCollision > 1e-5 && <ExclamationTriangleIcon className="text-amber-500 w-5 h-5"/>}
                                    </td>
                                    <td className="px-6 py-4 font-medium text-slate-200">{event.objectA}</td>
                                    <td className="px-6 py-4 font-medium text-slate-200">{event.objectB}</td>
                                    <td className="px-6 py-4">{formatTCA(event.timeOfClosestApproach)}</td>
                                    <td className="px-6 py-4">{event.missDistance.toFixed(2)} km</td>
                                    <td className={`px-6 py-4 font-mono ${event.probabilityOfCollision > 1e-4 ? 'text-[#ff3366]' : 'text-amber-400'}`}>
                                        {formatPc(event.probabilityOfCollision)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </CardContent>
        </Card>
    );
};

export default Events;