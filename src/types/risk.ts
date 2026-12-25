export type RiskSeverity = 'low' | 'medium' | 'high';
export type RiskCategory = 'budget' | 'timeline' | 'vendor' | 'guest' | 'venue' | 'weather';

export interface ContingencyAction {
  id: string;
  task: string;
  isResolved: boolean;
  priority: 'low' | 'medium' | 'high';
}

export interface RiskFactor {
  id: string;
  title: string;
  category: RiskCategory;
  severity: RiskSeverity;
  scoreImpact: number; // 5 to 30
  description: string;
  rootCause: string;
  mitigationAdvice: string;
  contingencyTasks: ContingencyAction[];
  isMitigated: boolean;
}

export interface EventRiskAssessment {
  eventId: string;
  overallScore: number; // 0 - 100
  readinessLevel: 'Event Ready' | 'Moderate Risk' | 'High Risk';
  lastCalculated: string;
  risks: RiskFactor[];
  summary: string;
  contingencyChecklistSummary: {
    total: number;
    resolved: number;
  };
}
