import AccessDenied from "@/components/AccessDenied";
import { openDB } from "@/lib/db";
import { getUserRole } from "@/lib/auth";
import { markPickedUp, markReturned } from "../actions";

export default async function DepotPage()
{
  // Guard: only Depot Staff can see this page
  const role = await getUserRole();
  if (role != "depot") return <AccessDenied roleNeeded="Depot Staff" />;

  const db = await openDB();

  // Approved requests waiting to be picked up
  const readyForPickup = await db.all(`
    SELECT LoanRequests.*, Equipment.name AS equipmentName
    FROM LoanRequests
    JOIN Equipment ON LoanRequests.equipmentId = Equipment.id
    WHERE status = 'approved'
    ORDER BY startDate
  `);

  // Items that are currently out
  const checkedOut = await db.all(`
    SELECT LoanRequests.*, Equipment.name AS equipmentName
    FROM LoanRequests
    JOIN Equipment ON LoanRequests.equipmentId = Equipment.id
    WHERE status = 'picked_up'
    ORDER BY endDate
  `);

  return (
    <div>
      <h2>Equipment Depot</h2>

      <h3>Ready for Pickup ({readyForPickup.length})</h3>
      {readyForPickup.length == 0
        ? <p>No approved requests are waiting for pickup.</p>
        : <table>
            <thead>
              <tr><th>Code</th><th>Equipment</th><th>Requester</th><th>Dates</th><th></th></tr>
            </thead>
            <tbody>
              {readyForPickup.map( request => (
                <tr key={request.id}>
                  <td>{request.trackingCode}</td>
                  <td>{request.equipmentName}</td>
                  <td>{request.requesterName} ({request.department})</td>
                  <td>{request.startDate} to {request.endDate}</td>
                  <td>
                    <form action={markPickedUp.bind(null, request.id)}>
                      <input type="submit" value="Mark Picked Up" />
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>}

      <h3>Currently Checked Out ({checkedOut.length})</h3>
      {checkedOut.length == 0
        ? <p>No items are currently checked out.</p>
        : <table>
            <thead>
              <tr><th>Code</th><th>Equipment</th><th>Requester</th><th>Due Back</th><th></th></tr>
            </thead>
            <tbody>
              {checkedOut.map( request => (
                <tr key={request.id}>
                  <td>{request.trackingCode}</td>
                  <td>{request.equipmentName}</td>
                  <td>{request.requesterName} ({request.department})</td>
                  <td>{request.endDate}</td>
                  <td>
                    <form action={markReturned.bind(null, request.id)}>
                      <input type="submit" value="Mark Returned" />
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>}
    </div>
  );
}