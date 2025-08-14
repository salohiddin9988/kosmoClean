import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import MissionControl from './components/MissionControl';
import Catalog from './components/Catalog';
import Insights from './components/Insights';
import RiskCenter from './components/RiskCenter';
import SimulationLab from './components/SimulationLab';
import { MegaphoneIcon, TableCellsIcon, HomeIcon, LightBulbIcon, ShieldExclamationIcon, CubeTransparentIcon } from './components/ui/Icons';
import type { DebrisObject, ConjunctionEvent } from './types';
import { generateRealisticDebrisData, generateConjunctionEvents } from './constants';

type Tab = 'missionControl' | 'catalog' | 'riskCenter' | 'simulationLab' | 'insights';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('missionControl');
  const [debrisData, setDebrisData] = useState<DebrisObject[]>([]);
  const [conjunctions, setConjunctions] = useState<ConjunctionEvent[]>([]);

  useEffect(() => {
    const data = generateRealisticDebrisData();
    setDebrisData(data);
    setConjunctions(generateConjunctionEvents(data));
  }, []);

  const TabButton: React.FC<{ tabName: Tab; label: string; icon: React.ReactNode }> = ({ tabName, label, icon }) => (
    <button
      onClick={() => setActiveTab(tabName)}
      className={`flex items-center space-x-2 px-3 py-2 text-sm sm:px-4 sm:text-base font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-cyan-500 ${
        activeTab === tabName
          ? 'bg-cyan-400/10 text-cyan-300 ring-1 ring-inset ring-cyan-400/30 shadow-[0_0_15px_rgba(0,229,255,0.15)]'
          : 'text-slate-400 hover:text-cyan-300 hover:bg-slate-700/50'
      }`}
      aria-current={activeTab === tabName ? 'page' : undefined}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );

  const navButtons = (
    <>
      <TabButton tabName="missionControl" label="Boshqaruv Markazi" icon={<HomeIcon />} />
      <TabButton tabName="catalog" label="Katalog" icon={<TableCellsIcon />} />
      <TabButton tabName="riskCenter" label="Xavf Markazi" icon={<ShieldExclamationIcon />} />
      <TabButton tabName="simulationLab" label="Simulyatsiya Lab" icon={<CubeTransparentIcon />} />
      <TabButton tabName="insights" label="Tahlil va Ma'rifat" icon={<LightBulbIcon className="h-5 w-5"/>} />
    </>
  );

  return (
    <div className={`font-sans text-slate-100 flex flex-col ${activeTab === 'missionControl' ? 'h-screen w-screen bg-black' : 'min-h-screen bg-transparent'}`}>
      <Header>
          <div className="flex space-x-1 sm:space-x-2">
            {navButtons}
          </div>
      </Header>
      
      <main className={`flex-grow animate-fade-in ${activeTab !== 'missionControl' ? 'p-4 sm:p-6 lg:p-8' : 'h-full w-full'}`}>
        <div style={{ display: activeTab === 'missionControl' ? 'block' : 'none' }} className={'h-full w-full'}>
          <MissionControl debrisData={debrisData} conjunctions={conjunctions} />
        </div>
        <div style={{ display: activeTab === 'catalog' ? 'block' : 'none' }}>
          <Catalog debrisData={debrisData} />
        </div>
        <div style={{ display: activeTab === 'riskCenter' ? 'block' : 'none' }}>
          <RiskCenter debrisData={debrisData} conjunctions={conjunctions} />
        </div>
        <div style={{ display: activeTab === 'simulationLab' ? 'block' : 'none' }}>
          <SimulationLab isActive={activeTab === 'simulationLab'} />
        </div>
        <div style={{ display: activeTab === 'insights' ? 'block' : 'none' }}>
          <Insights debrisData={debrisData} />
        </div>
      </main>

      {activeTab !== 'missionControl' && (
        <footer className="text-center p-4 text-slate-500 text-sm">
          <p>Global Kosmik Chiqindilarni Boshqarish Platformasi © {new Date().getFullYear()}</p>
        </footer>
      )}
    </div>
  );
}

export default App;