import type { AnalyzedCaseRecord } from '../types/analysis';

const STORAGE_KEY = 'teammind_ai_case_history_v1';
const MAX_HISTORY_ITEMS = 30;

export function loadCaseHistory(): AnalyzedCaseRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is AnalyzedCaseRecord =>
        Boolean(item && typeof item.id === 'string' && item.report && item.description)
    );
  } catch {
    return [];
  }
}

export function saveCaseHistory(records: AnalyzedCaseRecord[]): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(records.slice(0, MAX_HISTORY_ITEMS))
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function formatShortDate(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}

export function formatReportAsMarkdown(record: AnalyzedCaseRecord): string {
  const { report } = record;
  const lines: string[] = [
    `# ${report.caseTitle}`,
    `Department: ${record.department} | Category: ${record.category} | Severity: ${report.problemIdentification.severityLevel}`,
    `Analyzed: ${formatShortDate(record.createdAt)}`,
    '',
    '## Scenario Description',
    record.description,
    '',
    '## 1. Problem Identification',
    report.problemIdentification.summary,
    '',
    'Observable Symptoms:',
    ...report.problemIdentification.keySymptoms.map((s) => `- ${s}`),
    '',
    '## 2. Root Causes',
    ...report.rootCauses.map((r, idx) => `${idx + 1}. **${r.cause}** (${r.category}): ${r.explanation}`),
    '',
    '## 3. Employee Behavioral Factors (Non-Clinical)',
    ...report.employeeBehavioralFactors.map(
      (b) => `- **${b.factor}**: ${b.observablePattern} Impact: ${b.workplaceImpact}`
    ),
    '',
    '## 4. Relevant Organizational Behavior Theories',
    ...report.obTheoriesApplied.map(
      (t) => `### ${t.theoryName}\n- Relevance: ${t.relevanceReason}\n- Application: ${t.caseApplication}`
    ),
    '',
    '## 5. Potential Organizational Consequences',
    'Short-Term Risks:',
    ...report.potentialOrganizationalConsequences.shortTermRisks.map((r) => `- ${r}`),
    'Long-Term Risks:',
    ...report.potentialOrganizationalConsequences.longTermRisks.map((r) => `- ${r}`),
    `Note: ${report.potentialOrganizationalConsequences.scopeNote}`,
    '',
    '## 6. Management Recommendations',
    ...report.managementRecommendations.map(
      (rec, i) => `${i + 1}. **${rec.title}** [${rec.priority}]\n   ${rec.recommendation}\n   Rationale: ${rec.rationale}`
    ),
    '',
    '## 7. Action Plan',
    '| Action Required | Responsible Person | Suggested Timeline | Expected Outcome | Success Measurement |',
    '|---|---|---|---|---|',
    ...report.actionPlan.map(
      (a) =>
        `| ${a.actionRequired} | ${a.responsiblePerson} | ${a.suggestedTimeline} | ${a.expectedOutcome} | ${a.successMeasurement} |`
    ),
    '',
    '## 8. Manager Conversation Coach Script',
    `Objective: ${report.conversationCoach.objective}`,
    '',
    `Opening Statement: "${report.conversationCoach.openingStatement}"`,
    '',
    'Exploration Questions:',
    ...report.conversationCoach.explorationQuestions.map((q) => `- "${q}"`),
    '',
    `Alignment Script: "${report.conversationCoach.alignmentScript}"`,
    '',
    `Closing & Next Steps: "${report.conversationCoach.closingAndNextSteps}"`,
  ];

  return lines.join('\n');
}
