export type MarketSizeCategory = 'Small' | 'Medium' | 'Large' | 'Massive';
export type RiskSeverity = 'Low' | 'Medium' | 'High';
export type WillingnessToPay = 'Low' | 'Medium' | 'High' | 'Very High';
export type CompetitorType = 'Direct' | 'Indirect' | 'Alternative/Legacy';

export interface UserPersona {
  name: string;
  role: string;
  demographics: string;
  painPoints: string[];
  willingnessToPay: WillingnessToPay;
  quote: string;
  avatarSeed?: string;
}

export interface Competitor {
  name: string;
  type: CompetitorType;
  strengths: string[];
  weaknesses: string[];
  ourOpportunity: string;
  marketShareEstimate: string;
}

export interface MonetizationModel {
  name: string;
  pricingTierExample: string;
  pros: string[];
  cons: string[];
  fitScore: number;
  isRecommended?: boolean;
}

export interface RiskItem {
  category: 'Market' | 'Technical' | 'Regulatory' | 'Competition' | 'Adoption' | 'Financial';
  severity: RiskSeverity;
  description: string;
  mitigationStrategy: string;
}

export interface RoadmapPhase {
  title: string;
  duration: string;
  focus: string;
  keyDeliverables: string[];
  successMetric: string;
}

export interface ViabilityBreakdown {
  problemStrength: number; // 0-100
  marketOpportunity: number; // 0-100
  competitionLandscape: number; // 0-100
  scalability: number; // 0-100
  monetizationPotential: number; // 0-100
  executionEase: number; // 0-100 (ease of execution)
}

export interface ValidationReport {
  id: string;
  createdAt: string;
  startupName: string;
  tagline: string;
  originalIdea: string;
  industry: string;

  // 1. Startup Idea Summary
  summary: {
    overview: string;
    coreProblem: string;
    targetSolution: string;
    keyInnovations: string[];
  };

  // 2. Problem Score
  problemAnalysis: {
    score: number; // 1-10
    severity: 'Low' | 'Moderate' | 'Critical' | 'Extreme';
    importanceReasoning: string;
    urgencyLevel: string;
  };

  // 3. Target Audience
  targetAudience: {
    primaryAudience: string;
    secondaryAudience: string;
    personas: UserPersona[];
  };

  // 4. Market Potential
  marketPotential: {
    category: MarketSizeCategory;
    tam: string;
    sam: string;
    som: string;
    cagr: string;
    reasoning: string;
    tailwinds: string[];
  };

  // 5. Competitor Analysis
  competitorAnalysis: {
    summary: string;
    competitors: Competitor[];
  };

  // 6. Unique Value Proposition
  uvp: {
    oneLineUVP: string;
    differentiationAngle: string;
    defensibilityMoat: string;
    keyDifferentiators: string[];
  };

  // 7. Monetization Strategy
  monetization: {
    recommendedModel: string;
    recommendedModelReasoning: string;
    models: MonetizationModel[];
  };

  // 8. Startup Viability Score
  viability: {
    overallScore: number; // 0-100
    verdict: string;
    executiveSummary: string;
    breakdown: ViabilityBreakdown;
  };

  // 9. Risk Analysis
  risks: RiskItem[];

  // 10. MVP Roadmap
  roadmap: {
    phase1: RoadmapPhase;
    phase2: RoadmapPhase;
    phase3: RoadmapPhase;
    phase4: RoadmapPhase;
  };

  // 11. AI Recommendations
  recommendations: {
    quickWins: string[];
    strategicPivots: string[];
    goToManyChannels: string[];
    keyRisksToValidateFirst: string[];
  };
}

export type ActiveNavTab = 'dashboard' | 'my-ideas' | 'saved-reports' | 'market-trends' | 'settings';

export interface MarketTrend {
  id: string;
  category: string;
  title: string;
  growth: string;
  description: string;
  hotness: 'Exploding' | 'High' | 'Rising';
  keyOpportunity: string;
  tags: string[];
}
