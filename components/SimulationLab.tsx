import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import KesslerSimulator from './KesslerSimulator';
import { BeakerIcon } from './ui/Icons';

interface SimulationLabProps {
    isActive: boolean;
}

const SimulationLab: React.FC<SimulationLabProps> = ({ isActive }) => {

    return (
        <div className="space-y-8">
            <div className="text-center">
                <h1 className="text-3xl font-bold text-slate-50">Simulyatsiya Laboratoriyasi</h1>
                <p className="mt-2 text-lg text-slate-400">Orbital hodisalarni modellashtirish va kosmik muhitning kelajagini prognoz qilish.</p>
            </div>
            
            <section id="kessler-syndrome">
                 <KesslerSimulator isActive={isActive} />
            </section>

            <section id="incident-replay">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                           <BeakerIcon />
                           Tarixiy Hodisalarni Qayta Ko'rish (Replay)
                        </CardTitle>
                        <CardDescription>
                            Kosmik chiqindilar tarixidagi eng muhim to'qnashuv hodisalarining vizual rekonstruksiyasi. (Kelajakdagi versiyalarda qo'shiladi)
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                       <ul className="list-disc list-inside text-slate-400">
                            <li><strong>2009 Iridium-Cosmos To'qnashuvi:</strong> Ikki yirik sun'iy yo'ldoshning to'qnashib, minglab yangi parchalar hosil qilishi.</li>
                            <li><strong>2007 Fengyun-1C Sinovi:</strong> Xitoyning anti-sun'iy yo'ldosh quroli sinovi natijasida yuzaga kelgan eng yirik chiqindi buluti.</li>
                       </ul>
                    </CardContent>
                </Card>
            </section>
        </div>
    );
};

export default SimulationLab;