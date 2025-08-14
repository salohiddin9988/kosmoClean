
import React, { useState, useCallback } from 'react';
import { analyzeProposal } from '../services/geminiService';
import type { AnalysisResult } from '../types';
import { LoadingState } from '../types';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from './ui/Card';
import { Button } from './ui/Button';
import { Textarea } from './ui/Textarea';
import { BeakerIcon, CheckCircleIcon, ExclamationCircleIcon, LightBulbIcon, ExclamationTriangleIcon } from './ui/Icons';


const ProposalAnalysis: React.FC = () => {
    const [proposalText, setProposalText] = useState('');
    const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
    const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        if (!proposalText.trim()) return;
        
        setLoadingState(LoadingState.LOADING);
        setError(null);
        setAnalysis(null);

        try {
            const result = await analyzeProposal(proposalText);
            setAnalysis(result);
            setLoadingState(LoadingState.SUCCESS);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
            setLoadingState(LoadingState.ERROR);
        }
    }, [proposalText]);

    return (
        <div className="max-w-4xl mx-auto">
            <Card>
                <CardHeader>
                    <CardTitle>SI Taklif Tahlili</CardTitle>
                    <CardDescription>Kosmik chiqindilarni tozalash bo'yicha texnologik yoki siyosiy g'oyangizni taqdim eting. Bizning sun'iy intellektimiz uning salohiyatini, xavflarini va amalga oshirish imkoniyatlarini tahlil qiladi.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Textarea 
                            placeholder="Masalan, 'Chiqindilarni ushlab olish va ularni qabriston orbitasiga ko'chirish uchun robot qo'llar bilan jihozlangan kichik sun'iy yo'ldoshlar guruhini joylashtiring...'"
                            value={proposalText}
                            onChange={(e) => setProposalText(e.target.value)}
                            rows={5}
                            disabled={loadingState === LoadingState.LOADING}
                            aria-label="Taklif matni"
                        />
                        <Button type="submit" disabled={loadingState === LoadingState.LOADING || !proposalText.trim()}>
                            {loadingState === LoadingState.LOADING ? 'Tahlil qilinmoqda...' : 'Taklifni Tahlil Qilish'}
                        </Button>
                    </form>

                    {loadingState === LoadingState.LOADING && (
                        <div className="flex items-center justify-center p-8 space-x-3 text-slate-400">
                            <svg className="animate-spin h-6 w-6 text-[#00e5ff]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <span>Orbital mexanika va siyosat mutaxassislari jalb qilinmoqda...</span>
                        </div>
                    )}
                    {loadingState === LoadingState.ERROR && error && (
                        <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg flex items-center space-x-3">
                            <ExclamationCircleIcon />
                            <p><strong>Tahlil Amalga Oshmadi:</strong> {error}</p>
                        </div>
                    )}
                    {loadingState === LoadingState.SUCCESS && analysis && (
                        <div className="space-y-4 pt-4 border-t border-slate-700 animate-fade-in">
                            <h3 className="text-lg font-semibold text-[#00e5ff]">Tahlil Natijalari</h3>
                            <div className="p-4 bg-slate-800 rounded-lg">
                                <h4 className="font-bold text-slate-300">Umumiy Xulosa</h4>
                                <p className="text-slate-400 mt-1">{analysis.summary}</p>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-4 bg-slate-800 rounded-lg space-y-2">
                                    <h4 className="font-bold flex items-center space-x-2 text-slate-300"><BeakerIcon/><span>Amalga Oshirish Imkoniyati</span></h4>
                                    <div className="text-3xl font-bold text-green-400">{analysis.feasibilityScore} / 100</div>
                                    <p className="text-sm text-slate-400">{analysis.potentialImpact}</p>
                                </div>
                                <div className="p-4 bg-slate-800 rounded-lg space-y-2">
                                    <h4 className="font-bold flex items-center space-x-2 text-slate-300"><ExclamationTriangleIcon/><span>Potensial Xavflar</span></h4>
                                    <ul className="list-disc list-inside text-[#ff3366] space-y-1">
                                        {analysis.risks.map((risk, i) => <li key={i}>{risk}</li>)}
                                    </ul>
                                </div>
                            </div>
                            <div className="p-4 bg-slate-800 rounded-lg space-y-2">
                                <h4 className="font-bold flex items-center space-x-2 text-slate-300"><LightBulbIcon/><span>Takomillashtirish bo'yicha Tavsiyalar</span></h4>
                                <ul className="list-disc list-inside text-amber-400 space-y-1">
                                    {analysis.recommendations.map((rec, i) => <li key={i}>{rec}</li>)}
                                </ul>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default ProposalAnalysis;