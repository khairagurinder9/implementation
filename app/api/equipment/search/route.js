import { openDB } from "@/lib/db";
import { getSettings } from "@/lib/settings";

// Handles requests to /api/equipment/search
//
// http://localhost:3000/api/equipment/search?name=projector
//  -> returns equipment with "projector" in its name

export async function GET(request)
{
  const settings = await getSettings();

  // The Coordinator can turn the API off
  if (!settings.apiEnabled)
  {
    return Response.json({ error: "This endpoint is currently disabled" },
                         { status: 503 });
  }

  // Retrieve the query parameter name
  const searchParams = request.nextUrl.searchParams;
  const name = searchParams.get('name');

  // Return 400 bad request if no name was given
  if (name == null || name.trim() == "")
  {
    return Response.json({ error: "Please provide a name, e.g. /api/equipment/search?name=projector" },
                         { status: 400 });
  }

  const db = await openDB();
  const results = await db.all("SELECT * FROM Equipment WHERE name LIKE ? ORDER BY name",
                               [`%${name.trim()}%`]);

  return Response.json( results );
}