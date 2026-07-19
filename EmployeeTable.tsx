import Link from "next/link";
import { OrgNode } from "@/types";

const STATUS_DOT: Record<string, string> = {
  active: "bg-sage-400",
  inactive: "bg-rose-400",
};

const OrgNodeCard = ({ node }: { node: OrgNode }) => (
  <Link
    href={`/employees/${node._id}`}
    className="group flex items-center gap-3 rounded-lg border border-ink-100 bg-white px-3 py-2.5 shadow-card transition hover:border-brand-300 dark:border-ink-600 dark:bg-ink-800"
  >
    <span className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[node.status]}`} />
    <div className="min-w-0">
      <p className="truncate text-sm font-medium text-ink-900 group-hover:text-brand-600 dark:text-white">
        {node.name}
      </p>
      <p className="truncate font-mono text-[11px] text-ink-400">
        {node.employeeId} &middot; {node.designation}
      </p>
    </div>
  </Link>
);

const OrgBranch = ({ node, depth = 0 }: { node: OrgNode; depth?: number }) => {
  const hasChildren = node.directReports && node.directReports.length > 0;

  return (
    <li className="relative">
      <div className="flex items-start gap-3">
        {depth > 0 && (
          <div className="absolute -left-6 top-5 h-px w-6 bg-ink-200 dark:bg-ink-600" aria-hidden="true" />
        )}
        <div className="w-64">
          <OrgNodeCard node={node} />
        </div>
      </div>

      {hasChildren && (
        <ul className="relative ml-9 mt-3 space-y-3 border-l border-ink-200 pl-6 dark:border-ink-600">
          {node.directReports.map((child) => (
            <OrgBranch key={child._id} node={child} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
};

const OrgTree = ({ tree }: { tree: OrgNode[] }) => {
  if (tree.length === 0) {
    return (
      <div className="card flex flex-col items-center justify-center gap-2 p-12 text-center">
        <p className="font-display text-lg font-semibold text-ink-700 dark:text-ink-100">
          No hierarchy set up yet
        </p>
        <p className="text-sm text-ink-400">
          Assign reporting managers to employees to see the org chart take shape.
        </p>
      </div>
    );
  }

  return (
    <div className="card overflow-x-auto p-6">
      <ul className="space-y-3">
        {tree.map((root) => (
          <OrgBranch key={root._id} node={root} depth={0} />
        ))}
      </ul>
    </div>
  );
};

export default OrgTree;
