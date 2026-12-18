import type { Table0, Table3 } from "@/features/hireSpaceDashboard/models/HireSpaceDashboardModel";

interface Props {
  overViewData?: Table0[];
  openingsData?: Table3[];
}

export default function OverviewCards({ overViewData = [], openingsData = [] }: Props) {
  const data = overViewData[0];

  const activeOpenings = data?.ActiveOpenings ?? 0;
  const activeJobRolesCount = new Set(openingsData.map((o) => o.JobRole).filter(Boolean)).size;
  const rolesCount = activeJobRolesCount || activeOpenings;

  const cards = [
    {
      title: "TOTAL JOB ROLES",
      value: data?.TotalJobRoles ?? 0,
      subtitle: undefined,
      subtitleClass: "text-emerald-600 font-medium",
    },
    {
      title: "ACTIVE OPENINGS",
      value: activeOpenings,
      subtitle: rolesCount > 0 ? `Across ${rolesCount} job roles` : undefined,
      subtitleClass: "text-gray-400 font-normal",
    },
    {
      title: "TOTAL POSITIONS TO FILL",
      value: data?.TotalPositions ?? 0,
      subtitle: `${data?.FilledPositions ?? 0} filled · ${data?.RemainingPositions ?? 0} remaining`,
      subtitleClass: "text-blue-600 font-medium",
    },
    {
      title: "ACTIVE CANDIDATES",
      value: data?.TotalActiveCandidates ?? 0,
      subtitle: "Across all active openings",
      subtitleClass: "text-emerald-600 font-medium",
    },
    {
      title: "TOTAL INACTIVE OPENINGS",
      value: data?.TotalInactiveOpenings ?? 0,
      subtitle: "In role master, currently not hiring",
      subtitleClass: "text-gray-400 font-normal",
    },
  ];

  return (
    <div className="space-y-3 pt-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {cards.map((c, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 flex flex-col justify-between h-full"
            style={{ boxShadow: "0px 1px 3px rgba(0,0,0,0.05)" }}
          >
            <div>
              <div className="h-9 flex items-start">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 leading-tight">
                  {c.title}
                </p>
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">
                {typeof c.value === "number" ? c.value.toLocaleString() : c.value}
              </p>
            </div>
            {c.subtitle && (
              <div className="mt-3 min-h-[32px] flex items-start">
                <p className={`text-xs leading-tight ${c.subtitleClass}`}>
                  {c.subtitle}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}