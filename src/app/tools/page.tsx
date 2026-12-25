import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { CareerToolsHub } from "@/components/tools/career-tools-hub";
import { StudioToolsHub } from "@/components/tools/studio-tools-hub";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/tools",
  title: "Tools Karier Gratis",
  description: "Tools karier gratis untuk membuat surat lamaran, mengecek kesiapan CV, latihan wawancara, menghitung target gaji, dan melacak lamaran kerja.",
  keywords: ["tools karier", "surat lamaran kerja", "cek CV ATS", "latihan wawancara", "tracker lamaran"],
});

export default function ToolsPage() {
  return (
    <SiteShell>
      <CareerToolsHub />
      <StudioToolsHub />
    </SiteShell>
  );
}
