import { LoanRequest } from "@/lib/types";

// Props use the shared LoanRequest type
interface RequestDetailsProps {
  request: LoanRequest;
}

export default function RequestDetails({ request }: RequestDetailsProps)
{
  return (
    <table>
      <tbody>
        <tr><th>Equipment</th><td>{request.equipmentName}</td></tr>
        <tr><th>Requested by</th><td>{request.requesterName} ({request.department})</td></tr>
        <tr><th>Needed from</th><td>{request.startDate}</td></tr>
        <tr><th>Needed until</th><td>{request.endDate}</td></tr>
        <tr><th>Purpose</th><td>{request.purpose}</td></tr>
        <tr><th>Date requested</th><td>{request.dateRequested}</td></tr>
      </tbody>
    </table>
  );
}