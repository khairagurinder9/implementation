import RequestForm from "@/components/RequestForm";
import { openDB } from "@/lib/db";

export default async function RequestPage()
{
  const db = await openDB();
  const equipment = await db.all("SELECT * FROM Equipment ORDER BY name");

  return (
    <div>
      <h2>Request Equipment</h2>
      <p>No account needed. After you submit, you'll get a tracking code to check your request's status.</p>
      <RequestForm equipment={equipment} />
    </div>
  );
}