/* id | name | file in blocks/ | export | description */
export const BLOCKS: Record<string, string> = {
  Product: `
client-context|Client Context|product|ClientContext|Who a customer is, before you talk to them.
invoice-credit-note|Invoice & Credit Note|product|InvoiceCredit|An invoice that a credit note corrects, line by line.
logo-marquee|Logo Marquee|product|LogoMarquee|Names of customers that pass by.
metrics-dashboard|Metrics Dashboard|product|MetricsDashboard|Three figures, a trend and a share.
pricing-plans|Pricing Plans|product|PricingPlans|Three plans, each month or each year.
task-board|Task Board|product|TaskBoardBlock|The work of a week in four columns.
testimonial-wall|Testimonial Wall|product|TestimonialWall|What people say, in columns.
kpi-board|KPI Board|product|KpiBoard|Goals of a month, and what moved.
app-directory|App Directory|product|AppDirectory|Services to search and connect.
`,
  Sidebars: `
agent-ops-sidebar|Agent Ops Sidebar|agents|AgentOpsSidebar|Runs, queue and agents.
automation-sidebar|Automation Sidebar|agents|AutomationSidebar|What starts by itself, on or off.
platform-sidebar|Platform Sidebar|agents|PlatformSidebar|Models, tools, logs and limits.
research-sidebar|Research Sidebar|agents|ResearchSidebar|Questions, sources and notes as a tree.
support-sidebar|Support Sidebar|agents|SupportSidebar|Open conversations, and who answers them.
`,
  Agents: `
agent-overview|Agent Overview|agents|AgentOverview|One agent at a glance.
run-inspector|Run Inspector|agents|RunInspector|Steps on the left, what went in and out on the right.
workflow-monitor|Workflow Monitor|agents|WorkflowMonitor|A run on its way, beside the last ones.
revenue-chat|Revenue Chat|agents|RevenueChat|A question about money, answered with a chart.
agent-gallery|Agent Gallery|agents|AgentGallery|Choose who joins the team.
mission-control|Mission Control|agents|MissionControl|A control room for many agents.
mission-timeline|Mission Timeline|agents|MissionTimeline|Who worked when, and what they told each other.
live-session|Live Session|agents|LiveSession|Watch an agent work, and talk to it.
`,
};
