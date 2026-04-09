const AGENT_COLORS: Record<string, string> = {
  support: "bg-emerald-100 text-emerald-700 border-emerald-200",
  order: "bg-amber-100 text-amber-700 border-amber-200",
  billing: "bg-violet-100 text-violet-700 border-violet-200",
  general: "bg-gray-100 text-gray-700 border-gray-200",
  router: "bg-blue-100 text-blue-700 border-blue-200",
};

const AGENT_LABELS: Record<string, string> = {
  support: "Support Agent",
  order: "Order Agent",
  billing: "Billing Agent",
  general: "General",
  router: "Router",
};

interface AgentIndicatorProps {
  agentType: string;
  size?: "sm" | "md";
}

export function AgentIndicator({ agentType, size = "sm" }: AgentIndicatorProps) {
  const colors = AGENT_COLORS[agentType] ?? AGENT_COLORS.general;
  const label = AGENT_LABELS[agentType] ?? agentType;

  return (
    <span
      className={`inline-flex items-center border rounded-full font-medium ${colors} ${
        size === "sm" ? "text-[10px] px-2 py-0.5" : "text-xs px-2.5 py-1"
      }`}
    >
      {label}
    </span>
  );
}
