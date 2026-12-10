import { RequestStatus } from "@/lib/types";

// Props are typed with an interface
interface StatusBadgeProps {
  status: RequestStatus;
}

// Friendly text for each status
const labels: Record<RequestStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  denied: "Denied",
  picked_up: "Picked Up",
  returned: "Returned"
};

export default function StatusBadge({ status }: StatusBadgeProps)
{
  return (
    <span className={`badge badge-${status}`}>
      {labels[status]}
    </span>
  );
}