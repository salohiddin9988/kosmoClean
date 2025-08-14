
import React, { useState, useCallback, useEffect } from 'react';
import { getPolicyBriefing } from '../services/geminiService';
import type { PolicyBriefing as PolicyBriefingType } from '../types';
import { LoadingState } from '../types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { ExclamationCircleIcon, LinkIcon } from './ui/Icons';

const PolicyBriefing: React.FC = () => {
    const [briefing, setBriefing] = useState<PolicyBriefingType | null>(null);
    const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
    const [error, setError] = useState<string | null>(null);

    const fetchBriefing = useCallback(async (isInitialLoad = false) => {
        // Prevent refetching if data is already successfully loaded, unless forced
        if (loadingState === LoadingState.SUCCESS && !isInitialLoad) return;

        setLoadingState(LoadingState.LOADING);
        setError(null);
        try {
            const result = await getPolicyBriefing();
            setBriefing(result);
            setLoadingState(LoadingState.SUCCESS);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
            setLoadingState(LoadingState.ERROR);
        }
    }, [loadingState]);

    useEffect(() => {
        fetchBriefing(true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const renderContent = () => {
        switch (loadingState) {
            case LoadingState.LOADING:
                return (
                    <div className="flex items-center justify-center p-8 space-x-3 text-slate-400">
                         <svg className="animate-spin h-5 w-5 text-[#00e5ff]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Global siyosat yangilanishlari skanerlanmoqda...</span>
                    </div>
                );
            case LoadingState.ERROR:
                return (
                    <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg flex items-center space-x-3">
                        <ExclamationCircleIcon />
                        <div>
                           <p><strong>Sharh Yuklanmadi:</strong> {error}</p>
                           <Button onClick={() => fetchBriefing()} variant="secondary" size="sm" className="mt-2">Qayta urinish</Button>
                        </div>
                    </div>
                );
            case LoadingState.SUCCESS:
                if (!briefing) return null;
                return (
                    <div className="space-y-4 animate-fade-in">
                        <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">{briefing.summary}</p>
                        {briefing.sources && briefing.sources.length > 0 && (
                            <div className="space-y-3 pt-4 border-t border-slate-700">
                                <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Ma'lumot Manbalari</h4>
                                <ul className="space-y-2">
                                    {briefing.sources.map((source, i) => (
                                        <li key={i}>
                                            <a href={source.uri} target="_blank" rel="noopener noreferrer" className="flex items-start space-x-2 text-[#00e5ff] hover:text-[#00c5dd] hover:underline transition-colors group">
                                                <LinkIcon className="flex-shrink-0 mt-1 h-4 w-4 text-slate-500 group-hover:text-[#00e5ff]"/>
                                                <span className="text-sm">{source.title || source.uri}</span>
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                );
            default:
                return null;
        }
    }

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>So'nggi Yangiliklar va Global Sharh</CardTitle>
                <CardDescription>Google Qidiruv yordamida kosmik chiqindilar siyosati, yangi kelishuvlar va texnologik yutuqlar bo'yicha so'nggi global o'zgarishlarning SI tomonidan yaratilgan xulosasi.</CardDescription>
            </CardHeader>
            <CardContent>
                {renderContent()}
            </CardContent>
        </Card>
    );
};

export default PolicyBriefing;