'use server'

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { openDB } from '@/lib/db';
import { NewLoanRequest } from '@/lib/types';
import { todayString } from '@/lib/dates';

// Makes a tracking code like "EQ-482913"
function makeTrackingCode(): string
{
  return "EQ-" + Math.floor(100000 + Math.random() * 900000);
}

// Requester submits a new loan request
export async function submitRequest(newRequest: NewLoanRequest)
{
  // Server side safety check, in case the browser validation is skipped
  if (!newRequest.requesterName || !newRequest.requesterEmail || !newRequest.department ||
      !newRequest.equipmentId || !newRequest.purpose ||
      !newRequest.startDate || !newRequest.endDate)
  {
    return { error: "Please fill in all fields." };
  }

  const db = await openDB();

  // Make sure the equipment actually exists
  const item = await db.get("SELECT id FROM Equipment WHERE id = ?", [newRequest.equipmentId]);

  if (!item)
  {
    return { error: "The selected equipment does not exist." };
  }

  const trackingCode = makeTrackingCode();

  await db.run(`INSERT INTO LoanRequests (trackingCode, requesterName, requesterEmail,
                  department, equipmentId, purpose, startDate, endDate, status, dateRequested)
                VALUES (?,?,?,?,?,?,?,?,?,?)`,
               [trackingCode, newRequest.requesterName, newRequest.requesterEmail,
                newRequest.department, newRequest.equipmentId, newRequest.purpose,
                newRequest.startDate, newRequest.endDate, "pending", todayString()]);

  revalidatePath('/coordinator');

  return { trackingCode: trackingCode };
}

// Requester types a tracking code on /status, send them to /status/[code]
export async function lookupRequest(formData: FormData)
{
  const code = String(formData.get('code') || '').trim().toUpperCase();

  redirect(`/status/${code}`);
}