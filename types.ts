
export type DebrisType = "Sun'iy yo'ldosh" | "Raketa tanasi" | "Chiqindi";

export interface DebrisObject {
  id: number;
  name: string;
  type: DebrisType;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  size: number; // in meters (diameter)
  operator: string;
  
  // Orbital parameters for more realistic simulation
  perigee: number; // km
  apogee: number; // km
  inclination: number; // degrees
  eccentricity: number;
  argumentOfPerigee: number; // degrees
  longitudeOfAscendingNode: number; // degrees
  initialMeanAnomaly: number; // degrees

  // Reentry parameters
  reentering: boolean;
  timeToReentry?: number; // in hours
}

export interface AnalysisResult {
  feasibilityScore: number;
  potentialImpact: string;
  risks: string[];
  recommendations: string[];
  summary: string;
}

export interface PolicyBriefing {
  summary: string;
  sources: { title: string; uri: string }[];
}

export enum LoadingState {
  IDLE,
  LOADING,
  SUCCESS,
  ERROR,
}

export interface Technology {
  name: string;
  description: string;
  principle: string;
  pros: string[];
  cons: string[];
  icon: React.ComponentType;
}

export interface HistoricalDataPoint {
  year: number;
  count: number;
}

export interface ConjunctionEvent {
    id: string;
    objectA: number;
    objectB: number;
    timeOfClosestApproach: Date;
    missDistance: number; // in km
    probabilityOfCollision: number;
}