// I, Gurinder Khaira, student number 000937465, certify that this material is my original work.
// No other person's work has been used without due acknowledgement and I have not made my work available to anyone else.

// The possible states of a loan request (union type)
export type RequestStatus = "pending" | "approved" | "denied" | "picked_up" | "returned";

// The fields that make up a loan request.
// Defined ONCE here and imported everywhere request data is passed around.
export interface LoanRequest {
  id: number;
  trackingCode: string;
  requesterName: string;
  requesterEmail: string;
  department: string;
  equipmentId: number;
  equipmentName?: string;   // filled in when we join with the Equipment table
  purpose: string;
  startDate: string;
  endDate: string;
  status: RequestStatus;
  decisionNote: string | null;
  depotNote: string | null;
  dateRequested: string;
  decidedAt: string | null;
  pickedUpAt: string | null;
  returnedAt: string | null;
}

// The fields a requester fills in on the form
// (taken from LoanRequest so the field names always match)
export type NewLoanRequest = Pick<LoanRequest,
  "requesterName" | "requesterEmail" | "department" |
  "equipmentId" | "purpose" | "startDate" | "endDate">;

export interface Equipment {
  id: number;
  name: string;
  description: string;
  category: string;
}