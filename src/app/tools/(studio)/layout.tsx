import { SiteShell } from "@/components/layout/site-shell";
import { StudioToolsFrame } from "@/components/tools/studio-tools-frame";

export default function StudioToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteShell>
      <StudioToolsFrame>{children}</StudioToolsFrame>
    </SiteShell>
  );
}
