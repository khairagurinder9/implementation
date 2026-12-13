import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import AccessDenied from "@/components/AccessDenied";
import { openDB } from "@/lib/db";
import { getUserRole } from "@/lib/auth";
import { approveRequest, denyRequest } from "../actions";

export default async function CoordinatorPage()
{
  // Guard: only the Coordinator can see this page
  const role = await getUserRole();
  if (role != "coordinator") return <AccessDenied roleNeeded="the Coordinator" />;

  const db = await openDB();

  // Requests waiting for a decision
  const pending = await db.all(`
    SELECT LoanRequests.*, Equipment.name AS equipmentName
    FROM LoanRequests
    JOIN Equipment ON LoanRequests.equipmentId = Equipment.id
    WHERE status = 'pending'
    ORDER BY startDate
  `);

  // For each pending request, find approved or picked up bookings
  // of the same item with overlapping dates (a scheduling conflict)
  for (const request of pending)
  {
    request.conflicts = await db.all(`
      SELECT trackingCode, startDate, endDate
      FROM LoanRequests
      WHERE equipmentId = ?
      AND status IN ('approved', 'picked_up')
      AND startDate <= ? AND endDate >= ?
    `, [request.equipmentId, request.endDate, request.startDate]);
  }

  // Every request, newest first
  const allRequests = await db.all(`
    SELECT LoanRequests.*, Equipment.name AS equipmentName
    FROM LoanRequests
    JOIN Equipment ON LoanRequests.equipmentId = Equipment.id
    ORDER BY LoanRequests.id DESC
  `);

  return (
    <div>
      <h2>Coordinator</h2>
      <p><Link href="/coordinator/settings">API Settings</Link></p>

      <h3>Pending Requests ({pending.length})</h3>

      {pending.length == 0 && <p>There are no requests waiting for review.</p>}

      {pending.map( request => (
        <div className="card" key={request.id}>
          <h4>{request.trackingCode}: {request.equipmentName}</h4>
          <p>
            <strong>Requested by:</strong> {request.requesterName} ({request.department}), {request.requesterEmail}<br />
            <strong>Dates:</strong> {request.startDate} to {request.endDate}<br />
            <strong>Purpose:</strong> {request.purpose}
          </p>

          {request.conflicts.length > 0 &&
            <div className="warning">
              <strong>Scheduling conflict:</strong> this item is already booked by
              <ul>
                {request.conflicts.map( conflict => (
                  <li key={conflict.trackingCode}>
                    {conflict.trackingCode} ({conflict.startDate} to {conflict.endDate})
                  </li>
                ))}
              </ul>
            </div>}

          <form action={approveRequest.bind(null, request.id)}>
            <input type="submit" value="Approve" />
          </form>
          <br />
          <form action={denyRequest.bind(null, request.id)}>
            <label htmlFor={`reason-${request.id}`}>Reason for denying</label>
            <input id={`reason-${request.id}`} name="reason" type="text" placeholder="e.g. Already booked" required />
            <input type="submit" value="Deny" className="btn-danger" />
          </form>
        </div>
      ))}

      <h3>All Requests</h3>
      <table>
        <thead>
          <tr><th>Code</th><th>Equipment</th><th>Requester</th><th>Dates</th><th>Status</th></tr>
        </thead>
        <tbody>
          {allRequests.map( request => (
            <tr key={request.id}>
              <td>{request.trackingCode}</td>
              <td>{request.equipmentName}</td>
              <td>{request.requesterName} ({request.department})</td>
              <td>{request.startDate} to {request.endDate}</td>
              <td><StatusBadge status={request.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}