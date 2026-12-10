import { lookupRequest } from "../actions";

export default function StatusLookupPage()
{
  return (
    <div className="card">
      <h2>Check Request Status</h2>
      <p>Enter the tracking code you got when you submitted your request.</p>
      <form action={lookupRequest}>
        <label htmlFor="code">Tracking code</label>
        <input id="code" name="code" type="text" placeholder="EQ-123456" required />
        <input type="submit" value="Check Status" />
      </form>
    </div>
  );
}