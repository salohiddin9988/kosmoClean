

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';

interface SimObject {
    id: number;
    x: number;
    y: number;
    r: number;
    type: 'original' | 'fragment';
    collided: number;
}

const workerScript = `
    let objects = [];
    let width = 800;
    let height = 400;
    let collisionCount = 0;
    let nextId = 0;
    const MAX_OBJECTS = 1500;
    let vxMultiplier = 2;
    let vyMultiplier = 2;

    function update() {
        const newFragments = [];
        
        objects.forEach(d => {
            d.x += d.vx;
            d.y += d.vy;
            if (d.x - d.r < 0) { d.x = d.r; d.vx *= -1; }
            if (d.x + d.r > width) { d.x = width - d.r; d.vx *= -1; }
            if (d.y - d.r < 0) { d.y = d.r; d.vy *= -1; }
            if (d.y + d.r > height) { d.y = height - d.r; d.vy *= -1; }
            if (d.collided > 0) d.collided--;
        });

        for (let i = 0; i < objects.length; i++) {
            for (let j = i + 1; j < objects.length; j++) {
                const a = objects[i];
                const b = objects[j];
                const dx = a.x - b.x;
                const dy = a.y - b.y;
                const distSq = dx * dx + dy * dy;
                const radiiSum = a.r + b.r;
                const radiiSumSq = radiiSum * radiiSum;

                if (distSq < radiiSumSq && a.collided === 0 && b.collided === 0) {
                    a.collided = 30; // 30 frames cooldown
                    b.collided = 30;
                    collisionCount++;

                    // Create 2 fragments if we are below the object limit
                    if (objects.length + newFragments.length < MAX_OBJECTS - 1) {
                        for (let k = 0; k < 2; k++) {
                            newFragments.push({
                                id: nextId++,
                                x: (a.x + b.x) / 2,
                                y: (a.y + b.y) / 2,
                                vx: (Math.random() - 0.5) * (vxMultiplier + 1),
                                vy: (Math.random() - 0.5) * (vyMultiplier + 1),
                                r: 1.5,
                                type: 'fragment',
                                collided: 0,
                            });
                        }
                    }
                }
            }
        }

        if (newFragments.length > 0) {
            objects.push(...newFragments);
        }
    }

    let intervalId = null;

    self.onmessage = function(e) {
        const { type, payload } = e.data;

        switch(type) {
            case 'RESET':
                if (intervalId) {
                    clearInterval(intervalId);
                    intervalId = null;
                }
                width = payload.width;
                height = payload.height;
                vxMultiplier = width / 400;
                vyMultiplier = height / 200;
                const objectCount = payload.objectCount;
                objects = [];
                nextId = 0;
                for (let i = 0; i < objectCount; i++) {
                    objects.push({
                        id: nextId++,
                        x: Math.random() * width,
                        y: Math.random() * height,
                        vx: (Math.random() - 0.5) * vxMultiplier,
                        vy: (Math.random() - 0.5) * vyMultiplier,
                        r: 3,
                        type: 'original',
                        collided: 0,
                    });
                }
                collisionCount = 0;
                self.postMessage({ type: 'INITIALIZED', payload: { objects, collisionCount } });
                break;
            case 'START':
                if (intervalId) return;
                intervalId = setInterval(() => {
                    update();
                    self.postMessage({ type: 'UPDATE', payload: { objects, collisionCount } });
                }, 16); // ~60 FPS
                break;
            case 'STOP':
                if (intervalId) {
                    clearInterval(intervalId);
                    intervalId = null;
                }
                break;
        }
    }
`;

interface KesslerSimulatorProps {
    isActive: boolean;
}

const KesslerSimulator: React.FC<KesslerSimulatorProps> = ({ isActive }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const workerRef = useRef<Worker | null>(null);
    const animationFrameRef = useRef<number | null>(null);
    
    const [isRunning, setIsRunning] = useState(false);
    const [objectCount, setObjectCount] = useState(50);
    const [collisionCount, setCollisionCount] = useState(0);
    const [renderedObjectCount, setRenderedObjectCount] = useState(0);

    const objectsToRenderRef = useRef<SimObject[]>([]);
    const objectCountRef = useRef(objectCount);
    objectCountRef.current = objectCount;

    const colorOriginal = '#0ea5e9'; // sky-500
    const colorFragment = '#94a3b8'; // slate-400
    const colorCollision = '#f43f5e'; // rose-500

    const resetSimulation = useCallback((currentObjectCount: number, width: number, height: number) => {
        if (!workerRef.current || width === 0 || height === 0) return;
        setIsRunning(false);
        workerRef.current.postMessage({ type: 'STOP' });
        workerRef.current.postMessage({
            type: 'RESET',
            payload: { objectCount: currentObjectCount, width, height }
        });
    }, []);

    useEffect(() => {
        if (!isActive && isRunning) {
            if (workerRef.current) {
                workerRef.current.postMessage({ type: 'STOP' });
            }
            setIsRunning(false);
        }
    }, [isActive, isRunning]);

    useEffect(() => {
        const blob = new Blob([workerScript], { type: 'application/javascript' });
        const workerUrl = URL.createObjectURL(blob);
        const worker = new Worker(workerUrl);
        workerRef.current = worker;

        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        const container = containerRef.current;
        if (!ctx || !canvas || !container) return;

        worker.onmessage = (e: MessageEvent<{type: string, payload: {objects: SimObject[], collisionCount: number}}>) => {
            const { type, payload } = e.data;
            if (type === 'UPDATE' || type === 'INITIALIZED') {
                objectsToRenderRef.current = payload.objects;
                setCollisionCount(payload.collisionCount);
                setRenderedObjectCount(payload.objects.length);
            }
        };
        
        const render = () => {
            if (canvas && ctx) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                for (const obj of objectsToRenderRef.current) {
                    ctx.beginPath();
                    ctx.arc(obj.x, obj.y, obj.r, 0, 2 * Math.PI, false);
                    ctx.fillStyle = obj.collided > 0 ? colorCollision : (obj.type === 'original' ? colorOriginal : colorFragment);
                    ctx.fill();
                }
            }
            animationFrameRef.current = requestAnimationFrame(render);
        };
        animationFrameRef.current = requestAnimationFrame(render);

        const resizeObserver = new ResizeObserver(entries => {
            if (!entries || entries.length === 0) return;
            const { width, height } = entries[0].contentRect;
            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
                resetSimulation(objectCountRef.current, width, height);
            }
        });
        resizeObserver.observe(container);
        
        const { width, height } = container.getBoundingClientRect();
        if(width > 0 && height > 0) {
            canvas.width = width;
            canvas.height = height;
            resetSimulation(objectCountRef.current, width, height);
        }

        return () => {
            worker.terminate();
            URL.revokeObjectURL(workerUrl);
            if (animationFrameRef.current !== null) {
                cancelAnimationFrame(animationFrameRef.current);
            }
            resizeObserver.disconnect();
        };
    }, [resetSimulation]);

    const handleToggleRunning = () => {
        if (!workerRef.current || (!isRunning && !isActive)) return;
        const newIsRunning = !isRunning;
        if (newIsRunning) {
            workerRef.current.postMessage({ type: 'START' });
        } else {
            workerRef.current.postMessage({ type: 'STOP' });
        }
        setIsRunning(newIsRunning);
    };
    
    const handleReset = () => {
        const canvas = canvasRef.current;
        if (canvas) {
            resetSimulation(objectCount, canvas.width, canvas.height);
        }
    };

    const handleObjectCountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const count = parseInt(e.target.value, 10);
        setObjectCount(count);
        if (!isRunning) {
             const canvas = canvasRef.current;
             if (canvas) {
                 resetSimulation(count, canvas.width, canvas.height);
             }
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Kessler Sindromi Simulyatori</CardTitle>
                <CardDescription>Kosmik chiqindilar soni ortishi bilan to'qnashuvlar zanjir reaksiyasi qanday yuzaga kelishini modellashtirish.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center mb-4 p-4 bg-slate-900/50 rounded-lg">
                    <div className="space-y-2">
                        <label htmlFor="objectCount" className="text-sm font-medium">Boshlang'ich Obyektlar Soni: <span className="font-bold text-cyan-400">{objectCount}</span></label>
                        <input
                            type="range"
                            id="objectCount"
                            min="10"
                            max="200"
                            step="10"
                            value={objectCount}
                            onChange={handleObjectCountChange}
                            disabled={isRunning}
                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer disabled:cursor-not-allowed [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer"
                        />
                    </div>
                    <div className="flex items-center justify-center gap-2">
                        <Button onClick={handleToggleRunning}>{isRunning ? 'Pauza' : "Boshlash"}</Button>
                        <Button onClick={handleReset} variant="secondary">Qayta O'rnatish</Button>
                    </div>
                    <div className="text-center space-y-1">
                        <div className="text-sm uppercase text-slate-400">Joriy Obyektlar</div>
                        <div className="text-2xl font-bold">{renderedObjectCount}</div>
                        <div className="text-sm uppercase text-slate-400">To'qnashuvlar</div>
                        <div className="text-2xl font-bold text-rose-500">{collisionCount}</div>
                    </div>
                </div>
                <div ref={containerRef} className="w-full aspect-video bg-slate-900 border border-slate-700 rounded-lg overflow-hidden">
                    <canvas ref={canvasRef} className="block w-full h-full"></canvas>
                </div>
            </CardContent>
        </Card>
    );
};

export default KesslerSimulator;