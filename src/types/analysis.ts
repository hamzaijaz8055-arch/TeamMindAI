export const PROBLEM_CATEGORIES = [
  'Employee Conflict',
  'Low Motivation',
  'Poor Communication',
  'Leadership Challenges',
  'Employee Disengagement',
  'Team Productivity',
] as const;

export type ProblemCategory = (typeof PROBLEM_CATEGORIES)[number];

export const DEPARTMENTS = [
  'Marketing',
  'Engineering',
  'Sales',
  'Human Resources',
  'Operations',
  'Finance',
  'Customer Success',
  'Product',
  'Executive & Leadership',
  'Other',
] as const;

export type Department = (typeof DEPARTMENTS)[number];

export const OB_THEORIES = [
  "Maslow's Hierarchy of Needs",
  "Herzberg's Two-Factor Theory",
  'Equity Theory',
  'Emotional Intelligence',
  'Transformational Leadership',
  'Organizational Commitment',
] as const;

export type OBTheoryName = (typeof OB_THEORIES)[number];

export interface RootCauseItem {
  cause: string;
  explanation: string;
  category: string;
}

export interface BehavioralFactorItem {
  factor: string;
  observablePattern: string;
  workplaceImpact: string;
}

export interface AppliedTheoryItem {
  theoryName: OBTheoryName;
  relevanceReason: string;
  caseApplication: string;
}

export interface OmittedTheoryItem {
  theoryName: OBTheoryName;
  reasonOmitted: string;
}

export interface ManagementRecommendation {
  title: string;
  recommendation: string;
  rationale: string;
  priority: 'Immediate' | 'Near-Term' | 'Ongoing';
}

export interface ActionPlanRow {
  actionRequired: string;
  responsiblePerson: string;
  suggestedTimeline: string;
  expectedOutcome: string;
  successMeasurement: string;
}

export interface ConversationCoachScript {
  objective: string;
  preparationChecklist: string[];
  openingStatement: string;
  explorationQuestions: string[];
  alignmentScript: string;
  closingAndNextSteps: string;
  phrasesToAvoid: string[];
}

export interface AnalysisReport {
  caseTitle: string;
  problemIdentification: {
    summary: string;
    severityLevel: 'Moderate' | 'High' | 'Critical';
    keySymptoms: string[];
  };
  rootCauses: RootCauseItem[];
  employeeBehavioralFactors: BehavioralFactorItem[];
  obTheoriesApplied: AppliedTheoryItem[];
  obTheoriesOmitted: OmittedTheoryItem[];
  potentialOrganizationalConsequences: {
    shortTermRisks: string[];
    longTermRisks: string[];
    scopeNote: string;
  };
  managementRecommendations: ManagementRecommendation[];
  actionPlan: ActionPlanRow[];
  conversationCoach: ConversationCoachScript;
}

export interface AnalyzedCaseRecord {
  id: string;
  createdAt: string;
  department: string;
  category: ProblemCategory;
  description: string;
  isSampleCase: boolean;
  report: AnalysisReport;
}

export interface AnalyzeRequestPayload {
  description: string;
  department: string;
  category: ProblemCategory;
  isSampleCase?: boolean;
}

export const SAMPLE_CASE_DATA: AnalyzeRequestPayload = {
  department: 'Marketing',
  category: 'Employee Conflict',
  isSampleCase: true,
  description:
    'Two employees in a marketing department constantly disagree about their responsibilities. Their arguments affect team morale, deadlines and productivity. Other team members are becoming disengaged.',
};
