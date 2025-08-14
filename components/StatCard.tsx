import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';

interface StatCardProps {
    title: string;
    value: string;
    icon: React.ReactNode;
    description?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, description }) => {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">{title}</CardTitle>
                <div className="text-slate-500">
                    {icon}
                </div>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                {description && <p className="text-xs text-slate-500">{description}</p>}
            </CardContent>
        </Card>
    );
};

export default StatCard;
