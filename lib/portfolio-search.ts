import portfolio from "@/data/portfolio.json";
import type { Source } from "@/lib/assistant";

const { profile, projects } = portfolio;

const sources: Source[] = [
  {
    id: "about",
    title: "Developer profile",
    href: "/#about",
    excerpt: [
      profile.name,
      profile.role,
      ...profile.bio,
      `${profile.degree}, ${profile.school}. ${profile.graduation}.`,
    ].join(" "),
  },
  {
    id: "skills",
    title: "Skills and technologies",
    href: "/#about",
    excerpt: `Vikas uses ${profile.tools.join(", ")} for data science, machine learning, and visualization.`,
  },
  {
    id: "achievement",
    title: "Hackathon achievement",
    href: "/#about",
    excerpt: `Vikas won ${profile.achievement}. ${profile.achievementSummary}`,
  },
  {
    id: "projects",
    title: "Portfolio projects",
    href: "/#work",
    excerpt: "Vikas built projects in machine learning, analytics, and semantic search: "
      + projects.map(({ name }) => name).join(", ") + ".",
  },
  ...projects.map((project) => ({
    id: project.id,
    title: project.name,
    href: "/#" + project.id,
    excerpt: `${project.description} ${project.details} Tools: ${project.tools.join(", ")}.`,
  })),
];

const stopWords = new Set(`
  about above across after all also am an and any are as at be been before being below between
  both but by can could down during each either even every few find first five for from further
  get give go had has have he hence her here him his how however if in into is it its last less
  many may me might more most much must my neither never no nor not now of off often on once
  only or other our out over own per same see she should since six so some still such than that
  the their them then there these they this those though three through thus to together too top
  toward two under until up upon us very was we well were what when where whether which while
  who whom whose why will with within without would you your
`.trim().split(/\s+/));

function countTerms(text: string) {
  const words = (text.toLowerCase().match(/[\p{L}\p{N}_]{2,}/gu) ?? [])
    .filter((word) => !stopWords.has(word));
  const counts = new Map<string, number>();

  for (const [index, word] of words.entries()) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
    if (index === 0) continue;
    const pair = words[index - 1] + " " + word;
    counts.set(pair, (counts.get(pair) ?? 0) + 1);
  }

  return counts;
}

const documents = sources.map(({ title, excerpt }) => countTerms(`${title}. ${title}. ${excerpt}`));
const frequency = new Map<string, number>();

for (const document of documents) {
  for (const term of document.keys()) {
    frequency.set(term, (frequency.get(term) ?? 0) + 1);
  }
}

const inverseFrequency = new Map(
  Array.from(frequency, ([term, count]) => [term, Math.log((1 + documents.length) / (1 + count)) + 1]),
);

function vectorize(terms: ReadonlyMap<string, number>) {
  const vector = new Map<string, number>();
  let squaredLength = 0;

  for (const [term, count] of terms) {
    const weight = inverseFrequency.get(term);
    if (weight === undefined) continue;
    const value = count * weight;
    vector.set(term, value);
    squaredLength += value * value;
  }

  const length = Math.sqrt(squaredLength);
  for (const [term, value] of vector) vector.set(term, value / length);
  return vector;
}

const vectors = documents.map(vectorize);

export function retrievePortfolioSources(question: string): Source[] {
  const query = vectorize(countTerms(question));
  if (!query.size) return [];

  return vectors.map((document, index) => {
    let score = 0;
    for (const [term, value] of query) score += value * (document.get(term) ?? 0);
    return { score, source: sources[index] };
  })
    .filter(({ score }) => score >= 0.12)
    .sort((left, right) => right.score - left.score)
    .slice(0, 3)
    .map(({ source }) => source);
}
