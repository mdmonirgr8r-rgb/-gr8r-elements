/* id | name | file in blocks/ | export | description */
export const BLOCKS: Record<string, string> = {
  'Agents at work': `
mission-control|Mission Control|agents|MissionControl|A control room for many agents.
live-session|Live Session|agents|LiveSession|Watch an agent work, and talk to it.
run-inspector|Run Inspector|agents|RunInspector|Steps on the left, what went in and out on the right.
workflow-monitor|Workflow Monitor|agents|WorkflowMonitor|A run on its way, beside the last ones.
mission-timeline|Mission Timeline|agents|MissionTimeline|Who worked when, and what they told each other.
agent-overview|Agent Overview|agents|AgentOverview|One agent at a glance.
agent-gallery|Agent Gallery|agents|AgentGallery|Choose who joins the team.
revenue-chat|Revenue Chat|agents|RevenueChat|A question about money, answered with a chart.
`,
  'Business': `
metrics-dashboard|Metrics Dashboard|product|MetricsDashboard|Three figures, a trend and a share.
kpi-board|KPI Board|product|KpiBoard|Goals of a month, and what moved.
client-context|Client Context|product|ClientContext|Who a customer is, before you talk to them.
invoice-credit-note|Invoice & Credit Note|product|InvoiceCredit|An invoice that a credit note corrects, line by line.
task-board|Task Board|product|TaskBoardBlock|The work of a week in four columns.
app-directory|App Directory|product|AppDirectory|Services to search and connect.
pricing-plans|Pricing Plans|product|PricingPlans|Three plans, each month or each year.
testimonial-wall|Testimonial Wall|product|TestimonialWall|What people say, in columns.
logo-marquee|Logo Marquee|product|LogoMarquee|Names of customers that pass by.
`,
  'Side navigation': `
agent-ops-sidebar|Agent Ops Sidebar|agents|AgentOpsSidebar|Runs, queue and agents.
automation-sidebar|Automation Sidebar|agents|AutomationSidebar|What starts by itself, on or off.
platform-sidebar|Platform Sidebar|agents|PlatformSidebar|Models, tools, logs and limits.
research-sidebar|Research Sidebar|agents|ResearchSidebar|Questions, sources and notes as a tree.
support-sidebar|Support Sidebar|agents|SupportSidebar|Open conversations, and who answers them.
`,
};
