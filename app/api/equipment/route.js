import { openDB } from "@/lib/db";
import { getSettings } from "@/lib/settings";

// Handles requests to /api/equipment
// Returns all equipment

export async function GET()
{
  const settings = await getSettings();

  // The Coordinator can turn the API off
  if (!settings.apiEnabled)
  {
    return Response.json({ error: "This endpoint is currently disabled" },
                         { status: 503 });
  }

  const db = await openDB();

  // .all() retrieves all records
  const results = await db.all("SELECT * FROM Equipment ORDER BY name");

  return Response.json( results );
}