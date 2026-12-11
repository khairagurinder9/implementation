import { openDB } from "./db";

// Returns the app wide settings (the single row in the Settings table).
// Used by the settings page and by both API routes.
export async function getSettings()
{
  const db = await openDB();
  const settings = await db.get("SELECT * FROM Settings WHERE id = 1");

  return { apiEnabled: settings.apiEnabled == 1 };
}