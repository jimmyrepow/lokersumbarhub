import { prisma } from "@/lib/prisma";
import { portfolio as demoPortfolio } from "@/tugaskawan/data/portfolio";
import type { PortfolioItem, ServiceSlug } from "@/tugaskawan/types/content";

export type PublicTestimonial = {
  id: string;
  clientName: string;
  role: string | null;
  content: string;
  rating: number;
  photoUrl: string | null;
  createdAt: Date;
};

export async function getPublishedTestimonials(): Promise<PublicTestimonial[]> {
  try {
    return await prisma.testimonial.findMany({
      where: { published: true },
      select: { id: true, clientName: true, role: true, content: true, rating: true, photoUrl: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 9,
    });
  } catch {
    return [];
  }
}

const categoryLabels: Record<string, string> = {
  web: "Website",
  data: "Data",
  akademik: "Akademik",
  desain: "Desain",
  multimedia: "Multimedia",
};

export async function getPublicPortfolio(): Promise<PortfolioItem[]> {
  try {
    const rows = await prisma.portfolioItem.findMany({
      where: { active: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 50,
    });
    if (rows.length === 0) return demoPortfolio;
    return rows.map((row) => {
      const category = (["web", "data", "akademik", "desain", "multimedia"].includes(row.category)
        ? row.category
        : "web") as ServiceSlug;
      return {
        slug: row.slug,
        title: row.title,
        category,
        categoryLabel: categoryLabels[category] || "Project",
        image: row.image || "/tugaskawan/images/portfolio/landing-page-kafe.svg",
        alt: row.title,
        desc: row.description,
        points: row.points,
      };
    });
  } catch {
    return demoPortfolio;
  }
}
