import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { setApiEnabled } from "../../actions";

export default async function SettingsPage()
{
  const settings = await getSettings();

  return (
    <div>
      <p><Link href="/coordinator">&larr; Back to Coordinator</Link></p>

      <div className="card">
        <h2>API Settings</h2>
        <p>These read-only endpoints let other systems, like a lobby display, read the equipment list:</p>
        <ul>
          <li><a href="/api/equipment">/api/equipment</a>: all equipment</li>
          <li><a href="/api/equipment/search?name=projector">/api/equipment/search?name=projector</a>: search equipment by name</li>
        </ul>

        <p>
          The API is currently:{" "}
          {settings.apiEnabled
            ? <strong className="success">Enabled</strong>
            : <strong className="error">Disabled</strong>}
        </p>

        <form action={setApiEnabled.bind(null, !settings.apiEnabled)}>
          <input type="submit"
                 value={settings.apiEnabled ? "Disable API" : "Enable API"}
                 className={settings.apiEnabled ? "btn-danger" : ""} />
        </form>
      </div>
    </div>
  );
}