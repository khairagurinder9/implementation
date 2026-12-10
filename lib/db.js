import sqlite3 from "sqlite3";
import { open } from "sqlite";

// Opens the SQLite database (created by running: node setup.js)
export async function openDB()
{
  return open({
    filename: "./loans.db",
    driver: sqlite3.Database
  });
}
