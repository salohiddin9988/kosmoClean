import React, { useMemo } from 'react';
import type { DebrisObject } from '../types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { OPERATORS } from '../constants';

interface ComplianceReportProps {
    debrisData: DebrisObject[];
}

interface OperatorStats {
    total: number;
    active: number;
    debris: number;
    complianceScore: number;
}

const ComplianceReport: React.FC<ComplianceReportProps> = ({ debrisData }) => {

    const operatorStats = useMemo(() => {
        const stats: Record<string, { total: number; active: number; debris: number }> = {};

        OPERATORS.forEach(op => {
            stats[op] = { total: 0, active: 0, debris: 0 };
        });

        debrisData.forEach(obj => {
            if (!stats[obj.operator]) {
                stats[obj.operator] = { total: 0, active: 0, debris: 0 };
            }
            stats[obj.operator].total++;
            if (obj.type === "Sun'iy yo'ldosh") {
                stats[obj.operator].active++;
            } else {
                stats[obj.operator].debris++;
            }
        });

        const report: Record<string, OperatorStats> = {};
        for (const operator in stats) {
            const { total, active, debris } = stats[operator];
            if (total > 0) {
                 report[operator] = {
                    total,
                    active,
                    debris,
                    complianceScore: total > 0 ? (active / total) * 100 : 0
                };
            }
        }

        return Object.entries(report).sort(([, a], [, b]) => b.complianceScore - a.complianceScore);

    }, [debrisData]);

    const getScoreColor = (score: number) => {
        if (score > 80) return 'text-green-400';
        if (score > 50) return 'text-yellow-400';
        return 'text-red-400';
    }


    return (
        <Card>
            <CardHeader>
                <CardTitle>Operatorlar bo'yicha Muvofiqlik Hisoboti</CardTitle>
                <CardDescription>Operatorlarning orbitadagi faol sun'iy yo'ldoshlari va ular tomonidan hosil qilingan chiqindilar nisbati tahlili.</CardDescription>
            </CardHeader>
            <CardContent>
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-400">
                        <thead className="text-xs text-slate-300 uppercase bg-slate-800">
                            <tr>
                                <th scope="col" className="px-6 py-3">Operator</th>
                                <th scope="col" className="px-6 py-3 text-center">Jami Obyektlar</th>
                                <th scope="col" className="px-6 py-3 text-center">Faol Sun'iy Yo'ldoshlar</th>
                                <th scope="col" className="px-6 py-3 text-center">Chiqindilar</th>
                                <th scope="col" className="px-6 py-3 text-center">Muvofiqlik Reytingi (%)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {operatorStats.map(([operator, stats]) => (
                                <tr key={operator} className="bg-slate-900 border-b border-slate-800 hover:bg-slate-800/50">
                                    <td className="px-6 py-4 font-medium text-slate-200">{operator}</td>
                                    <td className="px-6 py-4 text-center">{stats.total}</td>
                                    <td className="px-6 py-4 text-center text-green-400">{stats.active}</td>
                                    <td className="px-6 py-4 text-center text-red-400">{stats.debris}</td>
                                    <td className={`px-6 py-4 text-center font-bold ${getScoreColor(stats.complianceScore)}`}>
                                        {stats.complianceScore.toFixed(1)}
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

export default ComplianceReport;
