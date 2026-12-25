export type ServiceSlug = "akademik" | "web" | "data" | "desain" | "multimedia";

export type ServiceItem = {
  num: string;
  slug: ServiceSlug;
  title: string;
  desc: string;
  short: string;
  cta: string;
  value: string;
  items: string[];
  wide?: boolean;
};

export type PortfolioCategoryKey = "all" | ServiceSlug;

export type PortfolioCategory = {
  key: PortfolioCategoryKey;
  label: string;
};

export type PortfolioItem = {
  slug: string;
  title: string;
  category: Exclude<PortfolioCategoryKey, "all">;
  categoryLabel: string;
  image: string;
  alt: string;
  desc: string;
  points: string[];
};

export type FaqItem = {
  q: string;
  a: string;
};

export type Highlight = {
  key: string;
  value: string;
};

export type Step = {
  num: string;
  title: string;
  description: string;
};

export type Feature = {
  title: string;
  description: string;
};

export type ServiceHighlight = {
  label: string;
  title: string;
  description: string;
  points: string[];
};

export type PricingPlan = {
  num: string;
  title: string;
  description: string;
  points: string[];
  value: string;
  highlighted?: boolean;
};
