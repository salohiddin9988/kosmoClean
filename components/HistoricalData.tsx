
import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from './ui/Card';
import { HISTORICAL_DATA } from '../constants';
import type { HistoricalDataPoint } from '../types';

const HistoricalData: React.FC = () => {
    const d3Container = useRef<SVGSVGElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (HISTORICAL_DATA.length === 0 || !d3Container.current || !containerRef.current) return;

        const svg = d3.select(d3Container.current);
        const container = containerRef.current;

        const drawChart = (containerWidth: number, containerHeight: number) => {
            svg.selectAll("*").remove();

            const margin = { top: 20, right: 30, bottom: 40, left: 60 };
            const width = containerWidth - margin.left - margin.right;
            const height = containerHeight - margin.top - margin.bottom;

            if (width <= 0 || height <= 0) return;

            const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

            const x = d3.scaleTime()
                .domain(d3.extent(HISTORICAL_DATA, d => new Date(d.year, 0, 1)) as [Date, Date])
                .range([0, width]);
                
            const y = d3.scaleLinear()
                .domain([0, d3.max(HISTORICAL_DATA, d => d.count) as number]).nice()
                .range([height, 0]);

            // X Axis
            g.append("g")
                .attr("transform", `translate(0,${height})`)
                .call(d3.axisBottom(x).ticks(Math.max(Math.floor(width / 80), 2)).tickFormat(d3.timeFormat("%Y")))
                .call(g => g.select(".domain").remove())
                .selectAll(".tick line").remove();
            
            // Y Axis
            g.append("g")
                .call(d3.axisLeft(y).ticks(5).tickFormat(d => {
                    const format = d3.format(".2s")(d);
                    // Use uppercase K for thousands for consistency
                    return format.replace('k', 'K');
                }))
                .call(g => g.select(".domain").remove())
                .selectAll(".tick line")
                .attr("stroke", "#334155") // slate-700
                .attr("x2", width)
                .attr("stroke-dasharray", "2,2");

            g.selectAll(".tick text").attr("class", "text-xs text-slate-400 fill-current");

            // Define gradient and glow filter
            const defs = svg.append("defs");

            const gradient = defs.append("linearGradient")
                .attr("id", "area-gradient-historical")
                .attr("x1", "0%").attr("y1", "0%").attr("x2", "0%").attr("y2", "100%");
            gradient.append("stop").attr("offset", "0%").attr("stop-color", "#00e5ff").attr("stop-opacity", 0.4);
            gradient.append("stop").attr("offset", "100%").attr("stop-color", "#0a0f1f").attr("stop-opacity", 0.0);

            const filter = defs.append("filter")
                .attr("id", "line-glow-historical");
            filter.append("feGaussianBlur")
                .attr("stdDeviation", "3.5")
                .attr("result", "coloredBlur");
            const feMerge = filter.append("feMerge");
            feMerge.append("feMergeNode").attr("in", "coloredBlur");
            feMerge.append("feMergeNode").attr("in", "SourceGraphic");

            // Area
            const area = d3.area<HistoricalDataPoint>()
                .x(d => x(new Date(d.year, 0, 1)))
                .y0(height)
                .y1(d => y(d.count))
                .curve(d3.curveMonotoneX);

            g.append("path")
                .datum(HISTORICAL_DATA)
                .attr("fill", "url(#area-gradient-historical)")
                .attr("d", area);
            
            // Line
            const line = d3.line<HistoricalDataPoint>()
                .x(d => x(new Date(d.year, 0, 1)))
                .y(d => y(d.count))
                .curve(d3.curveMonotoneX);

            g.append("path")
                .datum(HISTORICAL_DATA)
                .attr("fill", "none")
                .attr("stroke", "#00e5ff")
                .attr("stroke-width", 2.5)
                .attr("d", line)
                .style("filter", "url(#line-glow-historical)");

        };

        const resizeObserver = new ResizeObserver(entries => {
            if (!entries || entries.length === 0) return;
            const { width, height } = entries[0].contentRect;
            svg.attr('width', width).attr('height', height);
            drawChart(width, height);
        });

        resizeObserver.observe(container);

        return () => {
            resizeObserver.disconnect();
        };
    }, []);

    return (
        <Card className="h-full flex flex-col">
            <CardHeader>
                <CardTitle>Chiqindilar Sonining O'sishi</CardTitle>
                <CardDescription>Yillar bo'yicha kuzatilgan obyektlar soni</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow" ref={containerRef}>
                 <svg
                    ref={d3Container}
                    className="w-full h-full min-h-[300px]"
                />
            </CardContent>
        </Card>
    );
};

export default HistoricalData;