import { Navigate, Route, Routes } from "react-router-dom";
import { AdminPage } from "./pages/AdminPage";
import { BookingPage } from "./pages/BookingPage";
import { HomePage } from "./pages/HomePage";
import { OrganizerPage } from "./pages/OrganizerPage";
import { TravellerPage } from "./pages/TravellerPage";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/traveller" element={<TravellerPage />} />
      <Route path="/traveller.html" element={<TravellerPage />} />
      <Route path="/organizer" element={<OrganizerPage />} />
      <Route path="/organizer.html" element={<OrganizerPage />} />
      <Route path="/booking" element={<BookingPage />} />
      <Route path="/booking.html" element={<BookingPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/admin.html" element={<AdminPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
