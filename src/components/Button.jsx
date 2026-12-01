const VARIANTS = {
  primary:
    "bg-[#2563EB] text-[#FFFFFF] hover:bg-[#1D4ED8] focus:ring-[#2563EB] disabled:bg-[#2563EB]/50",
  secondary:
    "border border-[#4F46E5] bg-[#FFFFFF] text-[#4F46E5] hover:bg-[#4F46E5]/10 focus:ring-[#4F46E5] disabled:opacity-50",
  danger:
    "bg-[#DC2626] text-[#FFFFFF] hover:bg-[#DC2626]/90 focus:ring-[#DC2626] disabled:bg-[#DC2626]/50",
  ghost:
    "bg-transparent text-[#64748B] hover:bg-[#E2E8F0]/50 hover:text-[#0F172A] focus:ring-[#2563EB]",
};

const SIZES = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-5 py-2.5 text-base",
};

export default function Button({
  children,
  type = "button",
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}
