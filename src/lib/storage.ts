import type { Booking, StoredUser, Trip, User } from "../types";

const KEYS = {
  user: "routelinkUser",
  users: "routelinkUsersRegistry",
  trips: "routelinkTrips",
  bookings: "routelinkBookings",
  selectedTrip: "selectedTrip",
  adminLoggedIn: "adminLoggedIn",
} as const;

function readJson<T>(key: string, fallback: T): T {
  const value = localStorage.getItem(key);
  if (value === null) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch (error) {
    console.error(`Stored data for "${key}" is invalid JSON.`, error);
    throw new Error(`Saved ${key} data is corrupted. Clear the invalid browser storage before continuing.`);
  }
}

function writeJson(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export const storage = {
  keys: KEYS,
  currentUser: (): User | null => readJson<User | null>(KEYS.user, null),
  setCurrentUser: (user: User): void => writeJson(KEYS.user, user),
  clearCurrentUser: (): void => localStorage.removeItem(KEYS.user),
  users: (): StoredUser[] => readJson<StoredUser[]>(KEYS.users, []),
  saveUser(user: StoredUser): void {
    const users = this.users();
    const existingIndex = users.findIndex((entry) => entry.email.toLowerCase() === user.email.toLowerCase());
    if (existingIndex === -1) users.push(user);
    else users[existingIndex] = { ...users[existingIndex], ...user };
    writeJson(KEYS.users, users);
  },
  trips: (): Trip[] => readJson<Trip[]>(KEYS.trips, []),
  setTrips: (trips: Trip[]): void => writeJson(KEYS.trips, trips),
  bookings: (): Booking[] => readJson<Booking[]>(KEYS.bookings, []),
  setBookings: (bookings: Booking[]): void => writeJson(KEYS.bookings, bookings),
  selectedTrip: (): Trip | null => {
    const value = sessionStorage.getItem(KEYS.selectedTrip);
    if (value === null) return null;
    try {
      return JSON.parse(value) as Trip;
    } catch (error) {
      console.error("Stored selected trip is invalid JSON.", error);
      throw new Error("Saved trip selection is corrupted. Start again from the trip list.");
    }
  },
  setSelectedTrip: (trip: Trip): void => sessionStorage.setItem(KEYS.selectedTrip, JSON.stringify(trip)),
  clearSelectedTrip: (): void => sessionStorage.removeItem(KEYS.selectedTrip),
};

export function formatNaira(value: number | string): string {
  const amount = typeof value === "number" ? value : Number(String(value).replace(/,/g, ""));
  return `₦${(Number.isFinite(amount) ? amount : 0).toLocaleString("en-NG")}`;
}
