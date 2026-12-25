import type { FormStatus } from "@/tugaskawan/types/consultation";

export function FormStatusMessage({ status }: { status: FormStatus }) {
  return (
    <div
      className={`mt-4 rounded-xl px-4 py-3 text-sm ${
        status.type === "ok"
          ? "bg-[#eaf7ec] text-[#1e6b2e] border border-[#b9dfc2]"
          : "bg-[#fff5f5] text-[#b33a2b] border border-[#f0caca]"
      }`}
      role="status"
    >
      {status.msg}
    </div>
  );
}
