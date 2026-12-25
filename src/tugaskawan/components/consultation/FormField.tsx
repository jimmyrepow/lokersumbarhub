export function FormField({
  id,
  label,
  optional = false,
  required = false,
  className = "",
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label className="label" htmlFor={id}>
        {label}{" "}
        {required ? (
          <span className="text-[#d9651f]">*</span>
        ) : optional ? (
          <span className="text-[#8a93a1]">(opsional)</span>
        ) : null}
      </label>
      {children}
    </div>
  );
}
