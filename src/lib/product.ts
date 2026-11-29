export type ProductModule = {
  name: string;
  description: string;
  href: string;
  status: "foundation" | "planned";
};

export const productModules: ProductModule[] = [
  {
    name: "Company overview",
    description: "A clear view of company health, priorities and operating rhythm.",
    href: "/",
    status: "foundation",
  },
  {
    name: "Strategy & objectives",
    description: "Company objectives, measurable key results and strategic initiatives.",
    href: "/objectives",
    status: "planned",
  },
  {
    name: "Execution",
    description: "Tasks, ownership, due dates and dependencies.",
    href: "/execution",
    status: "planned",
  },
  {
    name: "Decisions & approvals",
    description: "Decision records, independent approvals and accountable outcomes.",
    href: "/decisions",
    status: "planned",
  },
  {
    name: "Risks & issues",
    description: "Risk exposure, active issues and corrective actions.",
    href: "/risks",
    status: "planned",
  },
  {
    name: "Operating reviews",
    description: "Daily, weekly, monthly and quarterly review cycles.",
    href: "/reviews",
    status: "planned",
  },
  {
    name: "Company scorecard",
    description: "Metric definitions, KPI snapshots, trends and reporting.",
    href: "/scorecard",
    status: "planned",
  },
  {
    name: "People & access",
    description: "Organization structure, memberships, roles and access grants.",
    href: "/settings/access",
    status: "planned",
  },
  {
    name: "Audit history",
    description: "Traceable history of material actions and governance events.",
    href: "/audit",
    status: "planned",
  },
];

export const productIdentity = {
  name: "Founder OS",
  tagline: "Build like a machine. Live like a human.",
  description: "Your company's operating system — useful on its own, connected when you choose.",
} as const;
