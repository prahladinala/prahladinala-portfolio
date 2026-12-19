import fs from "fs";
import path from "path";
import { cache } from "react";
import settingsData from "@/content/settings.json";

// Define the types (mirroring the old hardcoded ones)
export type Experience = {
  id: string; // The slug
  company: string;
  role: string;
  duration: string;
  location: string;
  shortDescription: string;
  responsibilities: string[];
  technologies: string[];
  logo?: string;
};

export type Project = {
  id: string; // The slug
  title: string;
  description: string;
  longDescription?: string;
  image?: string;
  tags: string[];
  githubUrl?: string;
  liveUrl?: string;
  featured?: boolean;
  metrics?: { label: string; value: string }[];
};

export type SkillCategory = {
  title: string;
  skills: string[];
};

export const getExperiences = cache((): Experience[] => {
  const dir = path.join(process.cwd(), "src/content/experience");
  if (!fs.existsSync(dir)) return [];

  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
  return files.map((file) => {
    const filePath = path.join(dir, file);
    const content = fs.readFileSync(filePath, "utf8");
    const data = JSON.parse(content);
    return {
      id: file.replace(".json", ""),
      ...data,
    } as Experience;
  });
});

export const getProjects = cache((): Project[] => {
  const dir = path.join(process.cwd(), "src/content/projects");
  if (!fs.existsSync(dir)) return [];

  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
  return files.map((file) => {
    const filePath = path.join(dir, file);
    const content = fs.readFileSync(filePath, "utf8");
    const data = JSON.parse(content);
    return {
      id: file.replace(".json", ""),
      ...data,
    } as Project;
  });
});

export const getSkills = cache((): SkillCategory[] => {
  const filePath = path.join(process.cwd(), "src/content/skills/skills.json");
  if (!fs.existsSync(filePath)) return [];

  const content = fs.readFileSync(filePath, "utf8");
  const data = JSON.parse(content);
  return data.categories || [];
});

export type Socials = {
  email: string;
  github: string;
  linkedin: string;
  twitter: string;
  medium: string;
};

export const getSocials = cache((): Socials | null => {
  const filePath = path.join(process.cwd(), "src/content/socials/socials.json");
  if (!fs.existsSync(filePath)) return null;

  const content = fs.readFileSync(filePath, "utf8");
  return JSON.parse(content) as Socials;
});

export type Settings = {
  showComments: boolean;
  showViews: boolean;
  showTableOfContents: boolean;
  showShareButtons: boolean;
  closeAllPopupsOnDismiss: boolean;
  showRelatedNotes: boolean;
  showOpenSource: boolean;
  showTestimonials: boolean;
  enableNotes: boolean;
  showNoteThumbnails: boolean;
  showAvailableBanner: boolean;
  availableForOpportunity: boolean;
  maintenanceMode: boolean;
  enableAiAssistant: boolean;
  defaultTheme: "system" | "dark" | "light";
};

export const getSettings = cache((): Settings => {
  const defaultSettings: Settings = {
    showComments: true,
    showViews: false,
    showTableOfContents: true,
    showShareButtons: true,
    closeAllPopupsOnDismiss: false,
    showRelatedNotes: true,
    showOpenSource: false,
    showTestimonials: false,
    enableNotes: true,
    showNoteThumbnails: true,
    showAvailableBanner: false,
    availableForOpportunity: false,
    maintenanceMode: false,
    enableAiAssistant: true,
    defaultTheme: "system",
  };

  try {
    return { ...defaultSettings, ...settingsData } as Settings;
  } catch (_e) {
    return defaultSettings;
  }
});

export type OpenSourceProject = {
  title: string;
  description: string;
  type: string;
  url: string;
  metrics: {
    downloads?: string;
    stars?: string;
    users?: string;
  };
  slug: string;
};

export type Testimonial = {
  name: string;
  role: string;
  company: string;
  content: string;
  image: string;
  slug: string;
};

export const getOpenSourceProjects = cache((): OpenSourceProject[] => {
  const dirPath = path.join(process.cwd(), "src/content/open-source");
  if (!fs.existsSync(dirPath)) return [];

  const files = fs.readdirSync(dirPath);
  return files
    .filter((file) => file.endsWith(".json"))
    .map((file) => {
      const content = fs.readFileSync(path.join(dirPath, file), "utf8");
      return {
        ...JSON.parse(content),
        slug: file.replace(".json", ""),
      } as OpenSourceProject;
    });
});

export const getTestimonials = cache((): Testimonial[] => {
  const dirPath = path.join(process.cwd(), "src/content/testimonials");
  if (!fs.existsSync(dirPath)) return [];

  const files = fs.readdirSync(dirPath);
  return files
    .filter((file) => file.endsWith(".json"))
    .map((file) => {
      const content = fs.readFileSync(path.join(dirPath, file), "utf8");
      return {
        ...JSON.parse(content),
        slug: file.replace(".json", ""),
      } as Testimonial;
    });
});

export type Topic = {
  name: string;
  description?: string;
  slug: string;
};

export const getTopics = cache((): Topic[] => {
  const dirPath = path.join(process.cwd(), "src/content/topics");
  if (!fs.existsSync(dirPath)) return [];

  const files = fs.readdirSync(dirPath);
  return files
    .filter((file) => file.endsWith(".json"))
    .map((file) => {
      const content = fs.readFileSync(path.join(dirPath, file), "utf8");
      return {
        ...JSON.parse(content),
        slug: file.replace(".json", ""),
      } as Topic;
    });
});

export const getTopicBySlug = cache((slug: string): Topic | null => {
  const filePath = path.join(
    process.cwd(),
    "src/content/topics",
    `${slug}.json`,
  );
  if (!fs.existsSync(filePath)) return null;
  try {
    const content = fs.readFileSync(filePath, "utf8");
    return {
      ...JSON.parse(content),
      slug,
    } as Topic;
  } catch (_e) {
    return null;
  }
});

export const getTopicName = cache((slug: string): string => {
  const topic = getTopicBySlug(slug);
  if (topic?.name) return topic.name;
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
});
