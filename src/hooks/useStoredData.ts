import { useCallback, useEffect, useState } from "react";
import { storage } from "../lib/storage";
import type { Booking, Trip, User } from "../types";

export function useStoredData() {
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  useEffect(() => {
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, [refresh]);
  return {
    revision,
    refresh,
    trips: storage.trips() as Trip[],
    bookings: storage.bookings() as Booking[],
    users: storage.users() as User[],
  };
}
