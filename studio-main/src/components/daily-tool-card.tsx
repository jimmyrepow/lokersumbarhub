'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CalendarDays, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ALL_TOOLS, type Tool } from '@/lib/tools-data';

const DAILY_TOOL_HREFS = new Set([
  '/image-converter',
  '/resizer',
  '/metadata-cleaner',
  '/filters',
  '/palette-extractor',
  '/watermark',
  '/mockup',
  '/pdf-converter',
  '/list-cleaner',
  '/markdown-studio',
  '/json-beautifier',
  '/aspect-calculator',
]);

const DAILY_TOOLS = ALL_TOOLS
  .filter((tool) => DAILY_TOOL_HREFS.has(tool.href))
  .filter(
    (tool, index, tools) =>
      tools.findIndex((candidate) => candidate.href === tool.href) === index,
  );

function getDayIndex(date: Date): number {
  const utcDay = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
  return ((utcDay % DAILY_TOOLS.length) + DAILY_TOOLS.length) % DAILY_TOOLS.length;
}

function getDailyTool(date: Date): Tool | null {
  if (DAILY_TOOLS.length === 0) return null;
  return DAILY_TOOLS[getDayIndex(date)];
}

export function DailyToolCard({ onOpen }: { onOpen: (toolTitle: string) => void }) {
  const [tool, setTool] = useState<Tool | null>(null);

  useEffect(() => {
    const updateTool = () => setTool(getDailyTool(new Date()));
    updateTool();
    const timer = window.setInterval(updateTool, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <Card className="overflow-hidden rounded-2xl border-primary/20 bg-card shadow-sm">
      <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex min-w-0 items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <CalendarDays className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="font-semibold">
                Alat pilihan hari ini
              </Badge>
              <span className="text-xs text-muted-foreground">
                Berganti otomatis setiap hari
              </span>
            </div>
            {tool ? (
              <>
                <h2 className="mt-2 text-lg font-bold leading-snug">
                  {tool.title}
                </h2>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {tool.description}
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground" role="status">
                Menyiapkan rekomendasi alat…
              </p>
            )}
          </div>
        </div>
        {tool && (
          <Button asChild className="min-h-11 shrink-0">
            <Link
              href={tool.href}
              onClick={() => onOpen(tool.title.toLowerCase().trim())}
            >
              <Sparkles className="mr-2 h-4 w-4" aria-hidden="true" />
              Coba alat ini
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
