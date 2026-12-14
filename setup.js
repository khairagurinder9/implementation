// I, Gurinder Khaira, student number 000937465, certify that this material is my original work.
// No other person's work has been used without due acknowledgement and I have not made my work available to anyone else.


// Creates the database tables and adds starting data
const sqlite3 = require('sqlite3').verbose();
const sqlite = require('sqlite');
const bcrypt = require('bcrypt');

// Returns a date like "2026-12-10" that is n days from today
function daysFromToday(n)
{
  const d = new Date();
  d.setDate(d.getDate() + n);

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

async function create_db()
{
  const db = await sqlite.open({
    filename: 'loans.db',
    driver: sqlite3.Database
  });

  await db.exec("DROP TABLE IF EXISTS Users");
  await db.exec("DROP TABLE IF EXISTS Equipment");
  await db.exec("DROP TABLE IF EXISTS LoanRequests");
  await db.exec("DROP TABLE IF EXISTS Settings");

  // Coordinator and Depot Staff accounts (requesters don't need an account)
  await db.exec(`
    CREATE TABLE Users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      password TEXT,
      name TEXT,
      role TEXT
    )
  `);

  // Each row is one item that can be borrowed
  await db.exec(`
    CREATE TABLE Equipment (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      description TEXT,
      category TEXT
    )
  `);

  // One row per loan request
  await db.exec(`
    CREATE TABLE LoanRequests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      trackingCode TEXT UNIQUE,
      requesterName TEXT,
      requesterEmail TEXT,
      department TEXT,
      equipmentId INTEGER,
      purpose TEXT,
      startDate TEXT,
      endDate TEXT,
      status TEXT,
      decisionNote TEXT,
      depotNote TEXT,
      dateRequested TEXT,
      decidedAt TEXT,
      pickedUpAt TEXT,
      returnedAt TEXT
    )
  `);

  // App wide settings, always exactly one row
  await db.exec(`
    CREATE TABLE Settings (
      id INTEGER PRIMARY KEY,
      apiEnabled INTEGER
    )
  `);

  await db.run("INSERT INTO Settings (id, apiEnabled) VALUES (?,?)", [1, 1]);

  // Test accounts, both with the password: password123
  const hash = await bcrypt.hash("password123", 10);

  await db.run("INSERT INTO Users (email, password, name, role) VALUES (?,?,?,?)",
               ["coordinator@example.com", hash, "Coordinator", "coordinator"]);
  await db.run("INSERT INTO Users (email, password, name, role) VALUES (?,?,?,?)",
               ["depot@example.com", hash, "Depot Staff", "depot"]);

  // Starting equipment
  await db.run("INSERT INTO Equipment (name, description, category) VALUES (?,?,?)",
               ["Projector", "HDMI projector", "Video"]);
  await db.run("INSERT INTO Equipment (name, description, category) VALUES (?,?,?)",
               ["Microphone", "Wireless microphone", "Audio"]);
  await db.run("INSERT INTO Equipment (name, description, category) VALUES (?,?,?)",
               ["Camera", "DSLR camera with tripod", "Video"]);
  await db.run("INSERT INTO Equipment (name, description, category) VALUES (?,?,?)",
               ["Laptop Cart", "Cart with 10 laptops", "Computers"]);
  await db.run("INSERT INTO Equipment (name, description, category) VALUES (?,?,?)",
               ["Speaker", "Portable PA speaker", "Audio"]);
  await db.run("INSERT INTO Equipment (name, description, category) VALUES (?,?,?)",
               ["Whiteboard", "Whiteboard on wheels", "Furniture"]);

  // Sample requests
  const insertRequest = `INSERT INTO LoanRequests (trackingCode, requesterName,
                           requesterEmail, department, equipmentId, purpose, startDate,
                           endDate, status, decisionNote, dateRequested)
                         VALUES (?,?,?,?,?,?,?,?,?,?,?)`;

  // Approved request for the Projector
  await db.run(insertRequest, ["EQ-1001", "John Smith", "john@example.com", "Business",
               1, "Guest lecture", daysFromToday(7), daysFromToday(7), "approved",
               "Approved", daysFromToday(-3)]);

  // Pending request for the same Projector on the same day (shows a conflict)
  await db.run(insertRequest, ["EQ-1002", "Jane Doe", "jane@example.com", "Nursing",
               1, "Skills fair", daysFromToday(7), daysFromToday(8), "pending",
               null, daysFromToday(-1)]);

  // Picked up but past its end date (shows overdue)
  await db.run(insertRequest, ["EQ-1003", "Mike Brown", "mike@example.com", "Athletics",
               5, "Club fair", daysFromToday(-5), daysFromToday(-2), "picked_up",
               "Approved", daysFromToday(-9)]);

  // Returned
  await db.run(insertRequest, ["EQ-1004", "Sara Lee", "sara@example.com", "Liberal Arts",
               6, "Workshop", daysFromToday(-10), daysFromToday(-9), "returned",
               "Approved", daysFromToday(-14)]);

  console.log("Database created: loans.db");
  console.log("Coordinator login: coordinator@example.com / password123");
  console.log("Depot login: depot@example.com / password123");
}

create_db();
