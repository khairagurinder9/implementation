import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { openDB } from "@/lib/db";

export default async function RequestStatusPage({ params })
{
  const { code } = await params;

  const db = await openDB();
  const request = await db.get(`
    SELECT LoanRequests.*, Equipment.name AS equipmentName
    FROM LoanRequests
    JOIN Equipment ON LoanRequests.equipmentId = Equipment.id
    WHERE trackingCode = ?
  `, [code.toUpperCase()]);

  // Edge case: no request with this code
  if (!request)
  {
    return (
      <div className="card">
        <h2>Request not found</h2>
        <p>No request with the tracking code <strong>{code}</strong> exists.
           Please check the code and <Link href="/status">try again</Link>.</p>
      </div>
    );
  }

  // A message for each status
  const messages = {
    pending: "Your request is waiting for the Equipment Coordinator to review it.",
    approved: "Your request was approved. Pick the item up at the Equipment Depot on your start date.",
    denied: "Sorry, your request was denied.",
    picked_up: `You have the item. Please return it to the Equipment Depot by ${request.endDate}.`,
    returned: "The item has been returned. Thank you!"
  };

  return (
    <div className="card">
      <h2>Request {request.trackingCode}</h2>
      <p><StatusBadge status={request.status} /></p>
      <p>{messages[request.status]}</p>

      {request.status == "denied" && request.decisionNote &&
        <p><strong>Reason:</strong> {request.decisionNote}</p>}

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
    </div>
  );
}

// Pre-build the status pages for the 10 most recent requests.
// Any other code is generated the first time someone looks it up.
export async function generateStaticParams()
{
  const db = await openDB();
  const requests = await db.all("SELECT trackingCode FROM LoanRequests ORDER BY id DESC LIMIT 10");

  return requests.map((request) => ({
    code: request.trackingCode,
  }));
}