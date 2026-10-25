export type UserRole = "traveller" | "organizer";
export type AuthRole = UserRole | "admin";

export interface User {
  fullname: string;
  email: string;
  role: UserRole;
  timestamp: number;
  registeredDate: string;
  companyName?: string;
  contactPerson?: string;
  phone?: string;
  license?: string;
}

export interface Trip {
  id: string;
  organizerId: string;
  organizer: string;
  route: string;
  from: string;
  to: string;
  date: string;
  time: string;
  busType: string;
  seats: string;
  price: string;
  status: string;
}

export interface Booking {
  id: number;
  tripId: string | null;
  route: string;
  time: string;
  price: string;
  totalAmount: string;
  seatCount: number;
  seatPreference: string;
  passengerName: string;
  passengerEmail: string;
  passengerPhone: string;
  paymentMethod: string;
  bookingDate: string;
  timestamp: number;
  bookingStatus: string;
  bookingRef: string;
}

export type StoredUser = User & { password?: string };
