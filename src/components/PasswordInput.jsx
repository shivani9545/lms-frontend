import { forwardRef, useState } from "react";
import Input from "./Input";

function EyeIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M9.9 5.2A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2" />
      <path d="M6.6 6.6A17.4 17.4 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 4.4-1" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      <path d="m3 3 18 18" />
    </svg>
  );
}

/**
 * Password field with a Show/Hide toggle.
 *
 * - Works with react-hook-form's register(): ref/onChange/onBlur/name are
 *   forwarded untouched to the underlying <input>, so the value and
 *   validation are never affected by the toggle.
 * - The only thing that changes is the input's `type` attribute, driven by
 *   local UI state. The password value is never read or stored here.
 */
const PasswordInput = forwardRef(function PasswordInput(
  { id, name, ...props },
  ref
) {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id || name;

  return (
    <Input
      {...props}
      ref={ref}
      id={inputId}
      name={name}
      type={showPassword ? "text" : "password"}
      endAdornment={
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? "Hide password" : "Show password"}
          aria-pressed={showPassword}
          aria-controls={inputId}
          className="flex h-9 w-9 items-center justify-center rounded-md text-[#64748B] transition-colors hover:text-[#0F172A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
        >
          {showPassword ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      }
    />
  );
});

export default PasswordInput;
