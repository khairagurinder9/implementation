import { Equipment } from "@/lib/types";

interface EquipmentCardProps {
  equipment: Equipment;
  checkedOut: boolean;
}

export default function EquipmentCard({ equipment, checkedOut }: EquipmentCardProps)
{
  return (
    <div className="card">
      <h3>{equipment.name}</h3>
      <p>{equipment.description}</p>
      <p><em>Category: {equipment.category}</em></p>
      {checkedOut
        ? <span className="badge badge-denied">Currently checked out</span>
        : <span className="badge badge-approved">In the Depot</span>}
    </div>
  );
}