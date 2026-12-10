import EquipmentCard from "@/components/EquipmentCard";
import { openDB } from "@/lib/db";

export const revalidate = 60 // regenerate this page at most once every minute

export default async function EquipmentPage()
{
  const db = await openDB();

  // All equipment, plus whether each item is currently out with someone
  const equipment = await db.all(`
    SELECT Equipment.*,
      (SELECT COUNT(*) FROM LoanRequests
       WHERE LoanRequests.equipmentId = Equipment.id
       AND LoanRequests.status = 'picked_up') AS checkedOut
    FROM Equipment
    ORDER BY name
  `);

  return (
    <div>
      <h2>Available Equipment</h2>
      <p>These items can be borrowed for classes, events and meetings.</p>

      <div className="card-grid">
        {equipment.map( item => (
          <EquipmentCard key={item.id} equipment={item} checkedOut={item.checkedOut > 0} />
        ))}
      </div>
    </div>
  );
}
