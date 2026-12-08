export type Source = {
  id: string;
  title: string;
  excerpt: string;
  href: string;
};

export type PortfolioAnswer = {
  mode: "generated" | "retrieved" | "no_match";
  text: string;
  sources: Source[];
};
