import { forwardRef } from "react";

const Input = forwardRef(function Input(
  { label, error, id, className = "", endAdornment, ...props },
  ref
) {
  const inputId = id || props.name;

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-medium text-[#0F172A]"
        >
          {label}
          {props.required && <span className="ml-0.5 text-[#DC2626]">*</span>}
        </label>
      )}
      <div className="relative">
        <input
          id={inputId}
          ref={ref}
          className={`w-full rounded-lg border bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A] placeholder-[#64748B] transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:cursor-not-allowed disabled:bg-[#F8FAFC] disabled:text-[#64748B] ${
            endAdornment ? "pr-11" : ""
          } ${
            error
              ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
              : "border-[#E2E8F0] focus:border-[#2563EB] focus:ring-[#2563EB]/20"
          } ${className}`}
          {...props}
        />
        {endAdornment && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-1">
            {endAdornment}
          </div>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-[#DC2626]">{error}</p>}
    </div>
  );
});

export default Input;
