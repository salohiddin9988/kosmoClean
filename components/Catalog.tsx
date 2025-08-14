
import React, { useState, useMemo } from 'react';
import { OPERATORS } from '../constants';
import type { DebrisObject, DebrisType } from '../types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { RISK_COLORS } from '../constants';

type SortKey = 'id' | 'type' | 'apogee' | 'perigee' | 'riskLevel' | 'operator';
type SortDirection = 'asc' | 'desc';

interface CatalogProps {
    debrisData: DebrisObject[];
}

const Catalog: React.FC<CatalogProps> = ({ debrisData }) => {
    const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection }>({ key: 'riskLevel', direction: 'desc' });
    const [filterType, setFilterType] = useState<DebrisType | 'All'>('All');
    const [filterOperator, setFilterOperator] = useState<string | 'All'>('All');
    
    const sortedAndFilteredData = useMemo(() => {
        let sortableItems = [...debrisData];
        if (filterType !== 'All') {
            sortableItems = sortableItems.filter(item => item.type === filterType);
        }
        if (filterOperator !== 'All') {
            sortableItems = sortableItems.filter(item => item.operator === filterOperator);
        }

        sortableItems.sort((a, b) => {
            const { key, direction } = sortConfig;
            
            if (key === 'riskLevel') {
                const riskOrder = { 'Critical': 4, 'High': 3, 'Medium': 2, 'Low': 1 };
                const riskA = riskOrder[a.riskLevel];
                const riskB = riskOrder[b.riskLevel];
                if (riskA < riskB) return direction === 'asc' ? -1 : 1;
                if (riskA > riskB) return direction === 'asc' ? 1 : -1;
                return 0;
            }
    
            const valA = a[key];
            const valB = b[key];
    
            if (valA < valB) {
                return direction === 'asc' ? -1 : 1;
            }
            if (valA > valB) {
                return direction === 'asc' ? 1 : -1;
            }
            return 0;
        });

        return sortableItems;
    }, [debrisData, sortConfig, filterType, filterOperator]);

    const requestSort = (key: SortKey) => {
        let direction: SortDirection = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const getSortIndicator = (key: SortKey) => {
        if (sortConfig.key !== key) return ' ';
        return sortConfig.direction === 'asc' ? '▲' : '▼';
    };

    const riskLevelTranslations: { [key: string]: string } = { 'Low': 'Past', 'Medium': "O'rta", 'High': 'Yuqori', 'Critical': 'Kritik' };
    const headerKeys: {key: SortKey, label: string}[] = [
        {key: 'id', label: 'ID'},
        {key: 'type', label: 'Turi'},
        {key: 'operator', label: 'Operator'},
        {key: 'apogee', label: 'Apogey'},
        {key: 'perigee', label: 'Perigey'},
        {key: 'riskLevel', label: 'Xavf'},
    ];


    return (
        <Card>
            <CardHeader>
                <CardTitle>Obyektlar Katalogi</CardTitle>
                <CardDescription>Orbitadagi barcha kuzatilgan obyektlarning to'liq ro'yxati. Saralash va filtrlash uchun sarlavhalarni bosing.</CardDescription>
                <div className="pt-4 flex items-center gap-4">
                    <div>
                        <label htmlFor="type-filter" className="text-sm font-medium text-slate-400 mr-2">Turi:</label>
                        <select
                            id="type-filter"
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value as DebrisType | 'All')}
                            className="bg-slate-700 text-white rounded-md p-2 text-sm focus:ring-[#00e5ff] focus:border-[#00e5ff]"
                        >
                            <option value="All">Barchasi</option>
                            <option value="Sun'iy yo'ldosh">Sun'iy yo'ldosh</option>
                            <option value="Raketa tanasi">Raketa tanasi</option>
                            <option value="Chiqindi">Chiqindi</option>
                        </select>
                    </div>
                     <div>
                        <label htmlFor="operator-filter" className="text-sm font-medium text-slate-400 mr-2">Operator:</label>
                        <select
                            id="operator-filter"
                            value={filterOperator}
                            onChange={(e) => setFilterOperator(e.target.value as string | 'All')}
                            className="bg-slate-700 text-white rounded-md p-2 text-sm focus:ring-[#00e5ff] focus:border-[#00e5ff]"
                        >
                            <option value="All">Barchasi</option>
                            {OPERATORS.map(op => <option key={op} value={op}>{op}</option>)}
                        </select>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-400">
                        <thead className="text-xs text-slate-300 uppercase bg-slate-800">
                            <tr>
                                {headerKeys.map(({key, label}) => (
                                    <th key={key} scope="col" className="px-6 py-3 cursor-pointer select-none" onClick={() => requestSort(key)}>
                                        {label} <span className="text-[#00e5ff]">{getSortIndicator(key)}</span>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {sortedAndFilteredData.map((item) => (
                                <tr key={item.id} className="bg-slate-900 border-b border-slate-800 hover:bg-slate-800/50">
                                    <td className="px-6 py-4 font-medium text-slate-200">{item.id}</td>
                                    <td className="px-6 py-4">{item.type}</td>
                                    <td className="px-6 py-4">{item.operator}</td>
                                    <td className="px-6 py-4">{item.apogee.toFixed(0)} km</td>
                                    <td className="px-6 py-4">{item.perigee.toFixed(0)} km</td>
                                    <td className="px-6 py-4">
                                        <span className="flex items-center">
                                            <span className="h-2.5 w-2.5 rounded-full mr-2" style={{backgroundColor: RISK_COLORS[item.riskLevel]}}></span>
                                            {riskLevelTranslations[item.riskLevel]}
                                        </span>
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

export default Catalog;