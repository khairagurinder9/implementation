'use server'

// I, Gurinder Khaira, student number 000937465, certify that this material is my original work.
// No other person's work has been used without due acknowledgement and I have not made my work available to anyone else.

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { openDB } from '@/lib/db';
import { getUserRole } from '@/lib/auth';
import { NewLoanRequest } from '@/lib/types';
import { todayString } from '@/lib/dates';

// Makes a tracking code like "EQ-482913"
function makeTrackingCode(): string
{
  return "EQ-" + Math.floor(100000 + Math.random() * 900000);
}

// Refreshes every page that shows a request, so changes appear right away
function refreshPages(trackingCode: string)
{
  revalidatePath('/coordinator');
  revalidatePath('/depot');
  revalidatePath('/equipment');
  revalidatePath(`/status/${trackingCode}`);
}

// Requester submits a new loan request (no login needed)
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

// Coordinator approves a pending request
export async function approveRequest(id: number)
{
  // Only the Coordinator can do this
  if (await getUserRole() != "coordinator") return;

  const db = await openDB();
  const request = await db.get("SELECT trackingCode, status FROM LoanRequests WHERE id = ?", [id]);

  // Only pending requests can be approved
  if (!request || request.status != "pending") return;

  await db.run("UPDATE LoanRequests SET status = ?, decidedAt = ? WHERE id = ?",
               ["approved", todayString(), id]);

  refreshPages(request.trackingCode);
}

// Coordinator denies a pending request, with a reason
export async function denyRequest(id: number, formData: FormData)
{
  // Only the Coordinator can do this
  if (await getUserRole() != "coordinator") return;

  const reason = String(formData.get('reason') || '').trim();

  const db = await openDB();
  const request = await db.get("SELECT trackingCode, status FROM LoanRequests WHERE id = ?", [id]);

  // Only pending requests can be denied
  if (!request || request.status != "pending") return;

  await db.run("UPDATE LoanRequests SET status = ?, decisionNote = ?, decidedAt = ? WHERE id = ?",
               ["denied", reason, todayString(), id]);

  refreshPages(request.trackingCode);
}

// Depot Staff hand the item to the requester
export async function markPickedUp(id: number)
{
  // Only Depot Staff can do this
  if (await getUserRole() != "depot") return;

  const db = await openDB();
  const request = await db.get("SELECT trackingCode, status FROM LoanRequests WHERE id = ?", [id]);

  // Only approved requests can be picked up
  if (!request || request.status != "approved") return;

  await db.run("UPDATE LoanRequests SET status = ?, pickedUpAt = ? WHERE id = ?",
               ["picked_up", todayString(), id]);

  refreshPages(request.trackingCode);
}

// Depot Staff receive the item back
export async function markReturned(id: number)
{
  // Only Depot Staff can do this
  if (await getUserRole() != "depot") return;

  const db = await openDB();
  const request = await db.get("SELECT trackingCode, status FROM LoanRequests WHERE id = ?", [id]);

  // Only picked up requests can be returned
  if (!request || request.status != "picked_up") return;

  await db.run("UPDATE LoanRequests SET status = ?, returnedAt = ? WHERE id = ?",
               ["returned", todayString(), id]);

  refreshPages(request.trackingCode);
}

// Coordinator turns the API endpoints on or off
export async function setApiEnabled(enabled: boolean)
{
  // Only the Coordinator can do this
  if (await getUserRole() != "coordinator") return;

  const db = await openDB();

  await db.run("UPDATE Settings SET apiEnabled = ? WHERE id = 1", [enabled ? 1 : 0]);

  revalidatePath('/coordinator/settings');
}