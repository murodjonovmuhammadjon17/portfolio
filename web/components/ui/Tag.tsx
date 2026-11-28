export function Tag({
  children,
  small = false,
}: {
  children: React.ReactNode;
  small?: boolean;
}) {
  return (
    <span
      className={`rounded-pill bg-chip ${
        small ? "px-[9px] py-0.5 text-[10px]" : "px-2.5 py-[3px] text-xs"
      }`}
    >
      {children}
    </span>
  );
}