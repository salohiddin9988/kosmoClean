
import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from './ui/Card';
import { TECHNOLOGIES_DATA } from '../constants';
import { CheckCircleIcon, ExclamationCircleIcon } from './ui/Icons';

const Technologies: React.FC = () => {
    return (
        <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto">
                <h2 className="text-3xl font-bold text-slate-50">Chiqindilarni Olib Tashlash Texnologiyalari</h2>
                <p className="mt-4 text-lg text-slate-400">
                    Yer orbitasini tozalash uchun ishlab chiqilayotgan va sinovdan o'tkazilayotgan ilg'or texnologiyalar bilan tanishing.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {TECHNOLOGIES_DATA.map((tech) => (
                    <Card key={tech.name} className="flex flex-col">
                        <CardHeader>
                            <div className="flex items-center space-x-3">
                                <div className="bg-cyan-900/50 p-2 rounded-lg text-[#00e5ff]">
                                   <tech.icon />
                                </div>
                                <CardTitle>{tech.name}</CardTitle>
                            </div>
                            <CardDescription className="pt-2">{tech.description}</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow space-y-4">
                            <div>
                                <h4 className="font-semibold text-slate-300">Afzalliklari</h4>
                                <ul className="mt-2 space-y-1">
                                    {tech.pros.map((pro, i) => (
                                        <li key={i} className="flex items-start space-x-2 text-sm text-slate-400">
                                            <CheckCircleIcon />
                                            <span>{pro}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div>
                                <h4 className="font-semibold text-slate-300">Kamchiliklari</h4>
                                <ul className="mt-2 space-y-1">
                                    {tech.cons.map((con, i) => (
                                        <li key={i} className="flex items-start space-x-2 text-sm text-slate-400">
                                            <ExclamationCircleIcon />
                                            <span>{con}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default Technologies;