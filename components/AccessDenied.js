import Link from "next/link";

// Shown when someone without the right role opens a staff page
export default function AccessDenied({ roleNeeded })
{
  return (
    <div className="card">
      <h2>Access Denied</h2>
      <p>You must be logged in as {roleNeeded} to view this page.</p>
      <Link href="/login">Go to Login</Link>
    </div>
  );
}