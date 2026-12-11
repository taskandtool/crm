// The Reports page: the reports skill's lead report in this app's frame. To change the report, lay
// out its components here instead (.claude/skills/reports/SKILL.md).
import { LeadReportBody, ReportPeriods, type LeadReport, type ReportAsk } from "../reports/leads";
import { Layout } from "./layout";

export function ReportsPage(p: { user: string; report: LeadReport; ask: ReportAsk; zone: string }) {
  return (
    <Layout title="Reports" user={p.user} section="reports" wide actions={<ReportPeriods base="/reports" ask={p.ask} zone={p.zone} />}>
      <LeadReportBody report={p.report} base="/reports" scripts="/reports.js" when={p.ask.when} by={p.ask.by} />
    </Layout>
  );
}
