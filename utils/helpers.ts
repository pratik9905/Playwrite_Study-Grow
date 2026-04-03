import * as fs from "fs";
import * as path from "path";

/**
 * Load JSON test data from the test-data directory
 */
export function loadTestData<T>(fileName: string): T {
  const filePath = path.resolve(__dirname, "..", "test-data", fileName);
  const rawData = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(rawData) as T;
}

/**
 * Generate a random string for unique test data
 */
export function generateRandomString(length: number = 8): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Generate a unique email for test registration
 */
export function generateTestEmail(): string {
  return `testuser_${generateRandomString(6)}@test.com`;
}

/**
 * Get environment variable with a fallback default
 */
export function getEnvVar(key: string, defaultValue: string = ""): string {
  return process.env[key] || defaultValue;
}

/**
 * Wait utility — use ONLY for non-UI waits (e.g., waiting for external process)
 * NEVER use this for waiting on page elements — Playwright auto-waits for those
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Format date for test data
 */
export function formatDate(date: Date = new Date()): string {
  return date.toISOString().split("T")[0];
}

/**
 * Interface for user test data
 */
export interface UserData {
  username: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

/**
 * Interface for product test data
 */
export interface ProductData {
  id: number;
  name: string;
  price: string;
  category: string;
}
