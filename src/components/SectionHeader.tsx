import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface SectionHeaderProps {
  title: string;
  href?: string;
  accent?: "red" | "black";
  subtitle?: string;
  darkSurface?: boolean;
}

export function SectionHeader({
  title,
  href,
  accent = "red",
  subtitle,
  darkSurface = false,
}: SectionHeaderProps) {
  return (
    <div
      className={`flex items-end justify-between gap-4 pb-3 mb-5 border-b-2 ${
        darkSurface ? "border-white/15" : "border-[#E4E7EC]"
      }`}
    >
      <div>
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-block h-6 w-1.5 rounded-full ${
              accent === "red" ? "bg-[#D90404]" : "bg-[#0B111A]"
            }`}
            aria-hidden="true"
          />
          <h2
            className={`text-xl sm:text-2xl font-black tracking-tight ${
              darkSurface ? "text-white" : "text-[#0B111A]"
            }`}
          >
            {title}
          </h2>
        </div>
        {subtitle && (
          <p
            className={`mt-1 text-xs sm:text-sm ${
              darkSurface ? "text-white/65" : "text-[#525D6D]"
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>

      {href && (
        <Link
          href={href}
          className={`shrink-0 inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold transition-colors ${
            darkSurface
              ? "text-[#ff7070] hover:text-white"
              : "text-[#D90404] hover:text-[#0B111A]"
          }`}
        >
          <span>المزيد</span>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
