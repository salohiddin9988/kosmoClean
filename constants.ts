
import type { DebrisObject, Technology, HistoricalDataPoint, DebrisType, ConjunctionEvent } from './types';
import { BeakerIcon, ShieldCheckIcon, GlobeAltIcon } from './components/ui/Icons';

const DEBRIS_COUNT = 250;
const EARTH_RADIUS_KM = 6371;
const LEO_MIN_ALTITUDE = 300;
const LEO_MAX_ALTITUDE = 2000;

const RISK_COLORS: { [key in DebrisObject['riskLevel']]: string } = {
  'Low': '#22c55e',      // green-500
  'Medium': '#eab308',   // yellow-500
  'High': '#f97316',     // orange-500
  'Critical': '#ff3366', // new vibrant red
};

const OBJECT_TYPES: DebrisType[] = ["Chiqindi", "Raketa tanasi", "Sun'iy yo'ldosh"];
const OPERATORS: string[] = ['USA', 'RUSSIA', 'CHINA', 'ESA', 'SpaceX', 'OneWeb', 'Iridium', 'Other'];

export const generateRealisticDebrisData = (): DebrisObject[] => {
    const debris: DebrisObject[] = [];
    for (let i = 0; i < DEBRIS_COUNT; i++) {
        const perigee = LEO_MIN_ALTITUDE + Math.random() * (LEO_MAX_ALTITUDE - LEO_MIN_ALTITUDE - 200);
        const apogee = perigee + Math.random() * 800;
        const semiMajorAxis = (perigee + apogee) / 2 + EARTH_RADIUS_KM;
        const eccentricity = (apogee - perigee) / (apogee + perigee + 2 * EARTH_RADIUS_KM);
        const size = 0.1 + Math.random() * 8; // 0.1m to 8.1m
        
        let riskLevel: DebrisObject['riskLevel'] = 'Low';
        if (size > 5) riskLevel = 'Critical';
        else if (size > 2) riskLevel = 'High';
        else if (size > 0.5) riskLevel = 'Medium';
        
        const type: DebrisType = size > 4 ? (Math.random() > 0.5 ? "Raketa tanasi" : "Sun'iy yo'ldosh") : "Chiqindi";
        
        const reentering = type === "Raketa tanasi" && riskLevel === 'Critical' && Math.random() < 0.2;

        debris.push({
            id: 25544 + i, // NORAD-like IDs
            name: `${type === "Sun'iy yo'ldosh" ? 'SAT' : type === "Raketa tanasi" ? 'R/B' : 'DEB'} #${i}`,
            type,
            riskLevel,
            size,
            operator: OPERATORS[Math.floor(Math.random() * OPERATORS.length)],
            perigee,
            apogee,
            inclination: Math.random() * 98, // LEO inclinations range up to ~98 deg
            eccentricity,
            argumentOfPerigee: Math.random() * 360,
            longitudeOfAscendingNode: Math.random() * 360,
            initialMeanAnomaly: Math.random() * 360,
            reentering,
            timeToReentry: reentering ? Math.random() * 72 : undefined,
        });
    }
    return debris;
};

export const generateConjunctionEvents = (debrisData: DebrisObject[]): ConjunctionEvent[] => {
    const events: ConjunctionEvent[] = [];
    const highRiskObjects = debrisData.filter(d => d.riskLevel === 'Critical' || d.riskLevel === 'High');
    if (highRiskObjects.length < 2) return [];

    const count = Math.floor(Math.random() * 5) + 3; // 3 to 7 events

    for (let i = 0; i < count; i++) {
        const objectAIndex = Math.floor(Math.random() * highRiskObjects.length);
        let objectBIndex = Math.floor(Math.random() * highRiskObjects.length);
        while(objectAIndex === objectBIndex) {
            objectBIndex = Math.floor(Math.random() * highRiskObjects.length);
        }

        events.push({
            id: `CJC-${Date.now()}-${i}`,
            objectA: highRiskObjects[objectAIndex].id,
            objectB: highRiskObjects[objectBIndex].id,
            timeOfClosestApproach: new Date(Date.now() + Math.random() * 24 * 60 * 60 * 1000), // Within next 24h
            missDistance: Math.random() * 5, // 0-5 km
            probabilityOfCollision: Math.pow(10, -3 - Math.random() * 3), // Pc from 1e-3 to 1e-6
        });
    }
    return events.sort((a,b) => a.timeOfClosestApproach.getTime() - b.timeOfClosestApproach.getTime());
}


export const TECHNOLOGIES_DATA: Technology[] = [
    {
        name: "Robotik Qo'llar",
        description: "Chiqindilarni to'g'ridan-to'g'ri ushlab olish va ularni orbitadan chiqarish yoki qayta ishlash uchun mo'ljallangan manipulyatorlar.",
        principle: "To'g'ridan-to'g'ri ushlash",
        pros: ["Yuqori aniqlik", "Katta hajmdagi obyektlarni ushlay oladi"],
        cons: ["Murakkab yaqinlashishni talab qiladi", "Aylanuvchi obyektlar uchun xavfli"],
        icon: BeakerIcon
    },
    {
        name: "To'rlar va Garpunlar",
        description: "Chiqindilarni masofadan turib ilintirib olish uchun to'r yoki garpun otuvchi tizimlar.",
        principle: "Ilinib olish",
        pros: ["Aylanuvchi obyektlar uchun xavfsizroq", "Oddiyroq mexanika"],
        cons: ["Kichikroq obyektlar uchun samarali", "To'rning o'zi chiqindiga aylanishi mumkin"],
        icon: GlobeAltIcon
    },
    {
        name: "Lazer Ablatsiyasi",
        description: "Yerdan yoki kosmosdan turib lazer nuri yordamida chiqindi yuzasini qizdirib, uning orbitasini sekin-asta o'zgartirish.",
        principle: "Impuls uzatish",
        pros: ["Yoqilg'i talab qilmaydi", "Bir nechta nishonga yo'naltirilishi mumkin"],
        cons: ["Juda ko'p energiya talab qiladi", "Obyektni parchalab yuborish xavfi bor"],
        icon: ShieldCheckIcon
    }
];

export const HISTORICAL_DATA: HistoricalDataPoint[] = [
    { year: 1960, count: 200 },
    { year: 1970, count: 2000 },
    { year: 1980, count: 4500 },
    { year: 1990, count: 7000 },
    { year: 2000, count: 9000 },
    { year: 2010, count: 15000 },
    { year: 2020, count: 25000 },
    { year: 2024, count: 35000 },
];

export { DEBRIS_COUNT, EARTH_RADIUS_KM, RISK_COLORS, OPERATORS };