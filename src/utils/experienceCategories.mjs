import { experienceSchools, inferSchoolInterests } from "./schoolInterests.mjs";

export const experienceCategories = [
  "Technology", "Business", "Construction", "Energy", "Health & Public Safety",
  "Hospitality & Tourism", "Manufacturing & Automation", "Transportation",
  "Science & Discovery", "Creative Arts", "Explore SAIT",
];

const aliases = {
  "business & leadership": "Business",
  "culinary & hospitality": "Hospitality & Tourism",
  "design & creativity": "Creative Arts",
  health: "Health & Public Safety",
  "public safety": "Health & Public Safety",
  hospitality: "Hospitality & Tourism",
  tourism: "Hospitality & Tourism",
  culinary: "Hospitality & Tourism",
  manufacturing: "Manufacturing & Automation",
  automation: "Manufacturing & Automation",
  aviation: "Transportation",
  "transportation (includes aviation)": "Transportation",
  science: "Science & Discovery",
  design: "Creative Arts",
};

function categoryLabel(value) {
  const key = String(value || "").trim().toLowerCase();
  return experienceCategories.find(label => label.toLowerCase() === key) || (Object.hasOwn(aliases, key) ? aliases[key] : undefined);
}

export function experienceCategory(workshop) {
  const stored = categoryLabel(workshop.category);
  if (stored) return stored;
  const inferred = [...inferSchoolInterests(workshop.title), ...experienceSchools(workshop)]
    .map(categoryLabel).filter(Boolean);
  return inferred[0] || "Explore SAIT";
}
