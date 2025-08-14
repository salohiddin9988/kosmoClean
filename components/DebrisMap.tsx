

import React, { useRef, useEffect, useState } from 'react';
import * as Cesium from 'cesium';
import type { DebrisObject } from '../types';
import { RISK_COLORS, EARTH_RADIUS_KM } from '../constants';
import { SpinnerIcon } from './ui/Icons';

interface DebrisMapProps {
    debrisData: DebrisObject[];
}

const riskLevelTranslations: { [key: string]: string } = {
    'Low': 'Past',
    'Medium': "O'rta",
    'High': 'Yuqori',
    'Critical': 'Kritik'
};

const debrisCalculatorWorkerScript = `
    const EARTH_RADIUS_KM = 6371;
    const GM = 398600.4418; // km^3/s^2

    self.onmessage = function(e) {
        const { debrisData, propagationStartTimeISO } = e.data;
        if (!debrisData || debrisData.length === 0) {
            self.postMessage({ type: 'CALCULATION_COMPLETE', payload: [] });
            return;
        }

        const results = debrisData.map(debris => {
            const semiMajorAxis_km = (debris.perigee + debris.apogee) / 2 + EARTH_RADIUS_KM;
            const period_s = 2 * Math.PI * Math.sqrt(Math.pow(semiMajorAxis_km, 3) / GM);
            const timeStep = period_s / 360; // 360 samples for a smooth orbit
            
            const samples = [];
            
            // Propagate for two full orbits
            for (let i = 0; i <= period_s * 2; i += timeStep) {
                const M = (debris.initialMeanAnomaly * Math.PI / 180) + (i / (period_s || 1)) * 2 * Math.PI;
                let E = M;
                for (let j = 0; j < 6; j++) { // Newton's method for eccentric anomaly
                    E = E - (E - debris.eccentricity * Math.sin(E) - M) / (1 - debris.eccentricity * Math.cos(E));
                }
                const trueAnomaly = 2 * Math.atan2(Math.sqrt(1 + debris.eccentricity) * Math.sin(E / 2), Math.sqrt(1 - debris.eccentricity) * Math.cos(E / 2));
                
                const r_km = semiMajorAxis_km * (1 - debris.eccentricity * Math.cos(E));
                
                const p_orb_x = r_km * Math.cos(trueAnomaly);
                const p_orb_y = r_km * Math.sin(trueAnomaly);

                const argP = debris.argumentOfPerigee * Math.PI / 180;
                const inc = debris.inclination * Math.PI / 180;
                const raan = debris.longitudeOfAscendingNode * Math.PI / 180;

                const cos_argP = Math.cos(argP); const sin_argP = Math.sin(argP);
                const cos_raan = Math.cos(raan); const sin_raan = Math.sin(raan);
                const cos_inc = Math.cos(inc); const sin_inc_val = Math.sin(inc);

                const x = (p_orb_x * (cos_argP * cos_raan - sin_argP * cos_inc * sin_raan) - p_orb_y * (sin_argP * cos_raan + cos_argP * cos_inc * sin_raan)) * 1000;
                const y = (p_orb_x * (cos_argP * sin_raan + sin_argP * cos_inc * cos_raan) + p_orb_y * (-sin_argP * sin_raan + cos_argP * cos_inc * cos_raan)) * 1000;
                const z = (p_orb_x * (sin_argP * sin_inc_val) + p_orb_y * (cos_argP * sin_inc_val)) * 1000;

                samples.push({ timeOffset: i, x, y, z });
            }

            return { id: debris.id, samples };
        });

        self.postMessage({ type: 'CALCULATION_COMPLETE', payload: results });
    };
`;

const DebrisMap: React.FC<DebrisMapProps> = ({ debrisData }) => {
    const cesiumContainer = useRef<HTMLDivElement>(null);
    const viewerRef = useRef<Cesium.Viewer | null>(null);
    const workerRef = useRef<Worker | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const container = cesiumContainer.current;
        if (!container || debrisData.length === 0) return;

        let localWorker: Worker | null = null;
        let workerUrl: string | null = null;
        let resizeObserver: ResizeObserver | null = null;
        
        const initializeCesium = async () => {
            if (!container || viewerRef.current || container.clientWidth === 0 || container.clientHeight === 0) {
                return;
            }
            
            setIsLoading(true);
            
            const viewer = new Cesium.Viewer(container, {
                animation: true,
                timeline: true,
                homeButton: true,
                sceneModePicker: true,
                selectionIndicator: true,
                infoBox: true,
                geocoder: false,
                navigationHelpButton: false,
                shouldAnimate: true,
                requestRenderMode: false,
            });
            viewerRef.current = viewer;
            
            // This is the critical fix to prevent shader compilation errors on some hardware.
            viewer.scene.highDynamicRange = false;

            const blob = new Blob([debrisCalculatorWorkerScript], { type: 'application/javascript' });
            workerUrl = URL.createObjectURL(blob);
            localWorker = new Worker(workerUrl);
            workerRef.current = localWorker;

            localWorker.onmessage = (e: MessageEvent<{type: string, payload: any[]}>) => {
                const { type, payload } = e.data;
                if (type === 'CALCULATION_COMPLETE' && viewerRef.current && !viewerRef.current.isDestroyed()) {
                    const currentViewer = viewerRef.current;
                    const propagationStartTime = Cesium.JulianDate.now();
                    
                    // Suspend events to improve performance while adding entities
                    currentViewer.entities.suspendEvents();
                    currentViewer.entities.removeAll();

                    const createDescription = (debris: DebrisObject) => `
                        <div class="p-2 bg-transparent text-slate-200 rounded-lg">
                            <table class="w-full text-sm text-left">
                                <tbody>
                                    <tr class="border-b border-slate-700"><td class="py-1 pr-2 text-slate-400">Turi:</td><td class="font-medium">${debris.type}</td></tr>
                                    <tr class="border-b border-slate-700"><td class="py-1 pr-2 text-slate-400">Operator:</td><td class="font-medium">${debris.operator}</td></tr>
                                    <tr class="border-b border-slate-700"><td class="py-1 pr-2 text-slate-400">Xavf darajasi:</td><td class="font-medium" style="color: ${RISK_COLORS[debris.riskLevel]}">${riskLevelTranslations[debris.riskLevel]}</td></tr>
                                    <tr class="border-b border-slate-700"><td class="py-1 pr-2 text-slate-400">Hajmi:</td><td class="font-medium">${debris.size.toFixed(2)} m</td></tr>
                                    <tr class="border-b border-slate-700"><td class="py-1 pr-2 text-slate-400">Apogey:</td><td class="font-medium">${debris.apogee.toFixed(0)} km</td></tr>
                                    <tr class="border-b border-slate-700"><td class="py-1 pr-2 text-slate-400">Perigey:</td><td class="font-medium">${debris.perigee.toFixed(0)} km</td></tr>
                                    <tr><td class="pt-1 pr-2 text-slate-400">Qaytish:</td><td class="font-medium">${debris.reentering ? `Ha, ~${debris.timeToReentry?.toFixed(1)} soatda` : "Yo'q"}</td></tr>
                                </tbody>
                            </table>
                        </div>
                    `;

                    payload.forEach(result => {
                        const originalDebris = debrisData.find(d => d.id === result.id);
                        if (!originalDebris) return;

                        const semiMajorAxis_km = (originalDebris.perigee + originalDebris.apogee) / 2 + EARTH_RADIUS_KM;
                        const period_s = 2 * Math.PI * Math.sqrt(Math.pow(semiMajorAxis_km, 3) / 398600.4418);

                        const sampledPositions = new Cesium.SampledPositionProperty();
                        result.samples.forEach((sample: any) => {
                            const time = Cesium.JulianDate.addSeconds(propagationStartTime, sample.timeOffset, new Cesium.JulianDate());
                            const position = new Cesium.Cartesian3(sample.x, sample.y, sample.z);
                            sampledPositions.addSample(time, position);
                        });
                        
                        let pointSize = 4;
                        if (originalDebris.riskLevel === 'Critical') pointSize = 7;
                        else if (originalDebris.riskLevel === 'High') pointSize = 5;
                        
                        const entity = currentViewer.entities.add({
                            name: `Obyekt: ${originalDebris.name} (${originalDebris.id})`,
                            description: new Cesium.CallbackProperty(() => createDescription(originalDebris), false) as any,
                            position: sampledPositions,
                            point: {
                                pixelSize: pointSize,
                                color: Cesium.Color.fromCssColorString(RISK_COLORS[originalDebris.riskLevel]),
                                outlineColor: Cesium.Color.BLACK.withAlpha(0.5),
                                outlineWidth: 1,
                            },
                            path: {
                                resolution: 1200,
                                material: Cesium.Color.fromCssColorString(RISK_COLORS[originalDebris.riskLevel]).withAlpha(0.2),
                                trailTime: period_s,
                                leadTime: 0,
                                width: 1,
                            },
                        });
                        (entity as any).debrisData = originalDebris;
                    });
                    
                    // Resume events after adding all entities
                    currentViewer.entities.resumeEvents();

                    currentViewer.clock.startTime = propagationStartTime.clone();
                    currentViewer.clock.stopTime = Cesium.JulianDate.addDays(propagationStartTime, 7, new Cesium.JulianDate());
                    currentViewer.clock.currentTime = propagationStartTime.clone();
                    currentViewer.clock.clockRange = Cesium.ClockRange.UNBOUNDED;
                    currentViewer.clock.shouldAnimate = true;
                    
                    setIsLoading(false);
                }
            };

            localWorker.postMessage({ debrisData, propagationStartTimeISO: Cesium.JulianDate.now().toString() });
            
            viewer.scene.backgroundColor = Cesium.Color.BLACK;
            viewer.scene.skyAtmosphere.show = false;
            viewer.scene.globe.showGroundAtmosphere = false;
            viewer.scene.globe.enableLighting = true;

            try {
                const terrainProvider = await Cesium.createWorldTerrainAsync();
                 if (!viewer.isDestroyed()) {
                    viewer.terrainProvider = terrainProvider;
                    // @ts-ignore - This is a valid property but may be missing in some type definitions.
                    viewer.scene.terrainExaggeration = 30.0;
                }
            } catch (error) {
                console.error("Failed to load terrain provider:", error);
            }
        };

        resizeObserver = new ResizeObserver(() => {
            if (container && container.clientWidth > 0 && container.clientHeight > 0 && !viewerRef.current) {
                initializeCesium();
                if(resizeObserver) {
                   resizeObserver.disconnect();
                   resizeObserver = null;
                }
            }
        });
        resizeObserver.observe(container);

        return () => {
            if (resizeObserver) {
                resizeObserver.disconnect();
            }
            if (workerRef.current) {
                workerRef.current.terminate();
                workerRef.current = null;
            }
            if (workerUrl) {
                URL.revokeObjectURL(workerUrl);
            }
            if (viewerRef.current && !viewerRef.current.isDestroyed()) {
                 viewerRef.current.destroy();
                 viewerRef.current = null;
            }
        };
    }, [debrisData]);


    return (
        <div className="w-full h-full relative">
            {isLoading && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm space-y-4">
                    <SpinnerIcon className="w-16 h-16" />
                    <span className="text-xl text-slate-300 font-semibold">Orbital traektoriyalar hisoblanmoqda...</span>
                </div>
            )}
            <div
                ref={cesiumContainer}
                className="w-full h-full"
            />
            <div className="absolute bottom-24 right-4 flex flex-wrap gap-x-4 gap-y-2 text-xs bg-slate-900/50 backdrop-blur-sm p-2 rounded-md z-10">
                {Object.entries(RISK_COLORS).map(([level, color]) => (
                    <div key={level} className="flex items-center space-x-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: color }}></span>
                        <span>{riskLevelTranslations[level as keyof typeof riskLevelTranslations]}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DebrisMap;