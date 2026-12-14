"use client";

// I, Gurinder Khaira, student number 000937465, certify that this material is my original work.
// No other person's work has been used without due acknowledgement and I have not made my work available to anyone else.

import { useState, FormEvent } from "react";
import Link from "next/link";
import { submitRequest } from "@/app/actions";
import { Equipment, NewLoanRequest } from "@/lib/types";
import { todayString, daysBetween } from "@/lib/dates";

interface RequestFormProps {
  equipment: Equipment[];
}

const DEPARTMENTS = [
  "Athletics",
  "Business",
  "Engineering Technology",
  "Liberal Arts",
  "Media Studies",
  "Nursing",
  "Student Services",
  "Other",
];

const MAX_LOAN_DAYS = 14;

export default function RequestForm({ equipment }: RequestFormProps) {
  const [requesterName, setRequesterName] = useState("");
  const [requesterEmail, setRequesterEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [equipmentId, setEquipmentId] = useState("");
  const [purpose, setPurpose] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [trackingCode, setTrackingCode] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    let form_errors: string[] = [];

    // 1. Name is required
    if (requesterName.trim().length < 2) {
      form_errors.push("Please enter your full name.");
    }

    // 2. Email must be a valid format
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(requesterEmail)) {
      form_errors.push("Please enter a valid email address.");
    }

    // 3. A department must be selected
    if (department == "") {
      form_errors.push("Please select your department.");
    }

    // 4. An equipment item must be selected
    if (equipmentId == "") {
      form_errors.push("Please select an equipment item.");
    }

    // 5. Start date is required and can't be in the past
    if (startDate == "") {
      form_errors.push("Please choose a start date.");
    } else if (startDate < todayString()) {
      form_errors.push("The start date can't be in the past.");
    }

    // 6. End date is required and can't be before the start date
    if (endDate == "") {
      form_errors.push("Please choose an end date.");
    } else if (startDate != "" && endDate < startDate) {
      form_errors.push("The end date can't be before the start date.");
    }

    // 7. Loans can't be longer than the maximum
    if (
      startDate != "" &&
      endDate != "" &&
      daysBetween(startDate, endDate) + 1 > MAX_LOAN_DAYS
    ) {
      form_errors.push(`Loans can be at most ${MAX_LOAN_DAYS} days long.`);
    }

    // 8. Purpose must have some detail
    if (purpose.trim().length < 5) {
      form_errors.push("Please describe the purpose (at least 5 characters).");
    }

    if (form_errors.length == 0) {
      // Build the request using the shared type
      const newRequest: NewLoanRequest = {
        requesterName: requesterName.trim(),
        requesterEmail: requesterEmail.trim(),
        department: department,
        equipmentId: Number(equipmentId),
        purpose: purpose.trim(),
        startDate: startDate,
        endDate: endDate,
      };

      const result = await submitRequest(newRequest);

      if (result.error) {
        setErrors([result.error]);
      } else {
        setRequesterName("");
        setRequesterEmail("");
        setDepartment("");
        setEquipmentId("");
        setPurpose("");
        setStartDate("");
        setEndDate("");
        setErrors([]);
        setTrackingCode(result.trackingCode ?? "");
      }
    } else {
      setErrors(form_errors);
    }
  }

  // After a successful submit, show the tracking code
  if (trackingCode != "") {
    return (
      <div className="card">
        <h3 className="success">Request submitted!</h3>
        <p>
          Your tracking code is <strong>{trackingCode}</strong>. Save it to
          check your request later.
        </p>
        <p>
          <Link href={`/status/${trackingCode}`}>
            Check the status of this request
          </Link>
        </p>
        <button onClick={() => setTrackingCode("")}>
          Submit another request
        </button>
      </div>
    );
  }

  let validationErrors = null;
  if (errors.length > 0) {
    validationErrors = (
      <ul className="error">
        {errors.map((error) => (
          <li key={error}>{error}</li>
        ))}
      </ul>
    );
  }

  return (
    <div className="card">
      {validationErrors}
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="requesterName">Your name</label>
        <input
          id="requesterName"
          type="text"
          value={requesterName}
          onChange={(e) => setRequesterName(e.target.value)}
        />

        <label htmlFor="requesterEmail">Your email</label>
        <input
          id="requesterEmail"
          type="email"
          value={requesterEmail}
          onChange={(e) => setRequesterEmail(e.target.value)}
        />

        <label htmlFor="department">Department</label>
        <select
          id="department"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
        >
          <option value="">-- Select a department --</option>
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>

        <label htmlFor="equipmentId">Equipment</label>
        <select
          id="equipmentId"
          value={equipmentId}
          onChange={(e) => setEquipmentId(e.target.value)}
        >
          <option value="">-- Select an item --</option>
          {equipment.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>

        <label htmlFor="startDate">Needed from</label>
        <input
          id="startDate"
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />

        <label htmlFor="endDate">Needed until</label>
        <input
          id="endDate"
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />

        <label htmlFor="purpose">Purpose / event</label>
        <textarea
          id="purpose"
          rows={3}
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
        />

        <input type="submit" value="Submit Request" />
      </form>
    </div>
  );
}
