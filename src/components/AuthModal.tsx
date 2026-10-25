import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { UserRole } from "../types";
import { Modal } from "./Modal";

export function AuthModal({ open, initialMode = "login", onClose }: { open: boolean; initialMode?: "login" | "register"; onClose: () => void }) {
  const [mode, setMode] = useState(initialMode);
  const [role, setRole] = useState<UserRole>("traveller");
  const [error, setError] = useState("");
  const { login, register } = useAuth();
  const navigate = useNavigate();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError("");
    try {
      if (mode === "login") {
        login({
          role,
          email: String(data.get("email") ?? ""),
          password: String(data.get("password") ?? ""),
          companyName: String(data.get("companyName") ?? ""),
          license: String(data.get("license") ?? ""),
        });
      } else {
        register({
          role,
          email: String(data.get("email") ?? ""),
          password: String(data.get("password") ?? ""),
          confirmPassword: String(data.get("confirmPassword") ?? ""),
          fullname: String(data.get(role === "traveller" ? "fullname" : "contactPerson") ?? ""),
          companyName: String(data.get("companyName") ?? ""),
          contactPerson: String(data.get("contactPerson") ?? ""),
          phone: String(data.get("phone") ?? ""),
          license: String(data.get("license") ?? ""),
        });
      }
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't complete that request.");
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={mode === "login" ? "Welcome back" : "Create your account"}>
      <p className="mb-5 text-sm text-muted">{mode === "login" ? "Sign in to your RouteLink account." : "Join RouteLink and travel with confidence."}</p>
      <div className="mb-6 grid grid-cols-2 rounded-xl bg-ink p-1">
        {(["traveller", "organizer"] as const).map((item) => (
          <button type="button" key={item} onClick={() => setRole(item)} className={`rounded-lg px-3 py-2 text-sm font-semibold capitalize transition ${role === item ? "bg-orange text-ink" : "text-muted hover:text-white"}`}>{item}</button>
        ))}
      </div>
      <form className="space-y-4" onSubmit={submit}>
        {mode === "register" && role === "traveller" && <Field label="Full name" name="fullname" placeholder="Your name" required minLength={3} />}
        {mode === "register" && role === "organizer" && <>
          <Field label="Company name" name="companyName" placeholder="Your transport company" required />
          <Field label="Contact person" name="contactPerson" placeholder="Full name" required />
          <Field label="Phone number" name="phone" placeholder="+234..." required />
        </>}
        <Field label={role === "organizer" ? "Company email" : "Email address"} name="email" type="email" placeholder="you@example.com" required />
        {role === "organizer" && <Field label="License / registration number" name="license" placeholder="License number" required />}
        <Field label="Password" name="password" type="password" placeholder="At least 6 characters" required minLength={6} />
        {mode === "register" && <Field label="Confirm password" name="confirmPassword" type="password" required minLength={6} />}
        {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}
        <button className="button-primary w-full" type="submit">{mode === "login" ? "Sign in" : "Create account"}</button>
      </form>
      <p className="mt-5 text-center text-sm text-muted">
        {mode === "login" ? "New to RouteLink?" : "Already have an account?"}{" "}
        <button type="button" className="font-semibold text-orange hover:underline" onClick={() => { setError(""); setMode(mode === "login" ? "register" : "login"); }}>
          {mode === "login" ? "Create an account" : "Sign in"}
        </button>
      </p>
      <button type="button" className="mt-3 w-full text-center text-xs text-muted hover:text-orange" onClick={() => { onClose(); navigate("/admin"); }}>Administrator portal</button>
    </Modal>
  );
}

function Field({ label, name, type = "text", ...props }: { label: string; name: string; type?: string; placeholder?: string; required?: boolean; minLength?: number }) {
  return <label className="block space-y-2 text-sm font-medium">{label}<input className="field" name={name} type={type} {...props} /></label>;
}
