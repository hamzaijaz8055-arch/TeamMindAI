import type { OBTheoryName } from '../types/analysis';

export interface OBTheoryGuideItem {
  name: OBTheoryName;
  theorist: string;
  corePremise: string;
  whenRelevant: string;
  diagnosticIndicators: string[];
  managementLevers: string[];
}

export const OB_THEORY_GUIDES: OBTheoryGuideItem[] = [
  {
    name: "Maslow's Hierarchy of Needs",
    theorist: 'Abraham Maslow',
    corePremise:
      'Employee motivation progresses from foundational security and belonging to esteem and self-actualization; unmet lower-level workplace needs undermine higher-order engagement.',
    whenRelevant:
      'Workload burnout, job insecurity, psychological unsafety, role instability, or lack of team belonging.',
    diagnosticIndicators: [
      'Employees hesitating to speak up in meetings due to fear of blame',
      'Uncertainty around job stability, compensation fairness, or physical/schedule boundaries',
      'Isolation or exclusion from peer collaboration and team recognition',
    ],
    managementLevers: [
      'Stabilize expectations, predictable schedules, and safe feedback norms',
      'Foster peer inclusion and structured team rituals before pushing stretch goals',
      'Create clear growth pathways once foundational clarity and trust are established',
    ],
  },
  {
    name: "Herzberg's Two-Factor Theory",
    theorist: 'Frederick Herzberg',
    corePremise:
      'Hygiene factors (clarity of policies, supervision quality, workload, pay) prevent dissatisfaction, while motivators (autonomy, recognition, meaningful achievement, growth) actively drive engagement.',
    whenRelevant:
      'Chronic disengagement, complaints about unclear processes or micromanagement, or low initiative despite competitive pay.',
    diagnosticIndicators: [
      'Friction over ambiguous policies, overlapping duties, or inconsistent supervision',
      'Compliance-only effort with minimal discretionary initiative',
      'Employees feeling work lacks ownership, recognition, or skill progression',
    ],
    managementLevers: [
      'Fix broken hygiene factors first: clarify RACI ownership and remove workflow bottlenecks',
      'Introduce genuine motivators: delegated decision ownership and visible recognition',
      'Separate administrative policy cleanup from intrinsic career-enrichment conversations',
    ],
  },
  {
    name: 'Equity Theory',
    theorist: 'J. Stacy Adams',
    corePremise:
      'Employees evaluate fairness by comparing their effort-to-reward ratio against peers; perceived inequity in workload, credit, or accountability triggers conflict, withdrawal, or reduced effort.',
    whenRelevant:
      'Responsibility disputes, perceived favoritism, uneven workload distribution, credit hoarding, or bystander disengagement.',
    diagnosticIndicators: [
      'Frequent arguments over who owns demanding vs. visible tasks',
      'High performers reducing discretionary output because peers are not held accountable',
      'Perceptions of unequal recognition, promotion access, or manager attention',
    ],
    managementLevers: [
      'Publish transparent role boundaries and objective workload allocation criteria',
      'Audit credit attribution and performance evaluation standards across peers',
      'Address underperformance or boundary violations promptly so reliable teammates do not burn out',
    ],
  },
  {
    name: 'Emotional Intelligence',
    theorist: 'Daniel Goleman / Salovey & Mayer',
    corePremise:
      'Self-awareness, self-regulation, empathy, and social skill govern how colleagues handle tension, interpret feedback, and collaborate under deadline pressure.',
    whenRelevant:
      'Interpersonal friction, defensive reactions, heated disagreements, communication breakdowns, or strained manager-report dynamics.',
    diagnosticIndicators: [
      'Disagreements escalating quickly from task issues to personal defensiveness',
      'Public friction in meetings or passive-aggressive written communication',
      'Difficulty reading team emotional climate and bystander withdrawal',
    ],
    managementLevers: [
      'Coach individuals on separating intent from impact during structured 1:1s',
      'Model calm, curiosity-first inquiry in conflict mediation sessions',
      'Establish shared team communication norms for escalating disagreements privately and constructively',
    ],
  },
  {
    name: 'Transformational Leadership',
    theorist: 'James MacGregor Burns / Bernard Bass',
    corePremise:
      'Leaders elevate team performance by articulating a compelling shared purpose, modeling integrity, stimulating collaborative problem-solving, and tailoring coaching to individual strengths.',
    whenRelevant:
      'Siloed teams, leadership vacuum during conflict, change fatigue, or teams losing sight of shared objectives.',
    diagnosticIndicators: [
      'Team members optimizing for individual turf rather than shared departmental outcomes',
      'Manager avoiding difficult accountability conversations or relying solely on directives',
      'Lack of compelling team direction causing drift and cynicism',
    ],
    managementLevers: [
      'Re-anchor conflicting parties around a shared customer or business outcome',
      'Replace hands-off avoidance or reactive micromanagement with proactive coaching',
      'Invite team members to co-design improved handoffs and collaboration agreements',
    ],
  },
  {
    name: 'Organizational Commitment',
    theorist: 'John Meyer & Natalie Allen',
    corePremise:
      'Commitment comprises affective attachment (wanting to stay), continuance factors (cost of leaving), and normative obligation; unresolved team dysfunction erodes affective commitment first.',
    whenRelevant:
      'Rising disengagement, silent quitting, bystander withdrawal, turnover risk, or cultural erosion spreading beyond the primary conflict.',
    diagnosticIndicators: [
      'Previously engaged team members pulling back from cross-functional initiatives',
      'Increased cynicism, absenteeism, or quiet withdrawal from discretionary collaboration',
      'Rising retention risk among observers tired of chronic workplace tension',
    ],
    managementLevers: [
      'Demonstrate visible leadership responsiveness so bystanders see issues are taken seriously',
      'Rebuild psychological ownership through inclusive team resets and restored fairness',
      'Reconnect daily team contributions to visible organizational impact',
    ],
  },
];
