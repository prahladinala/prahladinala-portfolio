import { SITE_CONFIG } from "@/config/constants";
import { getAllPrivacyPolicies } from "@/data/privacy-policies";
import {
  getExperiences,
  getProjects,
  getSettings,
  getSkills,
  getSocials,
} from "@/lib/keystatic-data";
import { getAllNotes, getNoteBySlug, MIN_INDEXABLE_WORDS } from "@/lib/mdx";

const baseUrl = SITE_CONFIG.url;

/**
 * Generates clean, specification-compliant Markdown for /llms.txt and /llms-full.txt
 * directly from Keystatic portfolio, notes, and privacy policy content.
 */
export function buildLlmsMarkdown(includeFullContent = false): string {
  const settings = getSettings();
  const socials = getSocials();
  const experiences = getExperiences();
  const projects = getProjects();
  const skills = getSkills();
  const policies = getAllPrivacyPolicies();
  const notes = settings.enableNotes
    ? getAllNotes()
        .filter((note) => note.wordCount >= MIN_INDEXABLE_WORDS)
        .slice()
        .sort((a, b) => (a.date < b.date ? 1 : -1))
    : [];

  const lines: string[] = [
    `# ${SITE_CONFIG.name}`,
    "",
    "> Software Engineer and Frontend Developer based in India specializing in React, Next.js, TypeScript, Tailwind CSS, and Guidewire Jutro. Creator of web applications, Chrome extensions, Android apps, and technical tutorials on AI and modern web development.",
    "",
    "## Core Pages",
    `- [Home](${baseUrl}/): Portfolio overview, experience, featured projects, skills, and contact information.`,
    `- [Resume](${baseUrl}/resume): Detailed work experience, education, and technical skills.`,
    `- [Projects](${baseUrl}/projects): Web apps, Chrome extensions, and Android apps built by ${SITE_CONFIG.name}.`,
    ...(settings.enableNotes
      ? [
          `- [Digital Notes](${baseUrl}/notes): In-depth technical guides and articles on AI, React, and software engineering.`,
          `- [RSS Feed](${baseUrl}/rss.xml): XML feed of published digital notes.`,
        ]
      : []),
    `- [Privacy Policies](${baseUrl}/privacy-policy): Official privacy policies for published apps and Chrome extensions.`,
    `- [Full LLM Context](${baseUrl}/llms-full.txt): Extended Markdown export containing complete article and project details.`,
  ];

  if (experiences.length > 0) {
    lines.push("", "## Work Experience");
    for (const exp of experiences) {
      lines.push(
        `- **${exp.role}** at **${exp.company}** (${exp.duration}${exp.location ? `, ${exp.location}` : ""}): ${exp.shortDescription}`,
      );
      if (includeFullContent) {
        if (exp.technologies?.length) {
          lines.push(`  - Technologies: ${exp.technologies.join(", ")}`);
        }
        if (exp.responsibilities?.length) {
          for (const item of exp.responsibilities) {
            lines.push(`  - ${item}`);
          }
        }
      }
    }
  }

  if (projects.length > 0) {
    lines.push("", "## Projects & Apps");
    for (const project of projects) {
      const url = `${baseUrl}/projects/${project.id}`;
      lines.push(`- [${project.title}](${url}): ${project.description}`);
      if (includeFullContent) {
        if (project.longDescription) {
          lines.push(`  - Details: ${project.longDescription.trim()}`);
        }
        if (project.tags?.length) {
          lines.push(`  - Stack: ${project.tags.join(", ")}`);
        }
        if (project.liveUrl) {
          lines.push(`  - Live URL: ${project.liveUrl}`);
        }
        if (project.githubUrl) {
          lines.push(`  - Source Code: ${project.githubUrl}`);
        }
      }
    }
  }

  if (skills.length > 0) {
    lines.push("", "## Technical Skills");
    for (const category of skills) {
      lines.push(`- **${category.title}**: ${category.skills.join(", ")}`);
    }
  }

  if (notes.length > 0) {
    lines.push("", "## Digital Notes");
    for (const note of notes) {
      const url = `${baseUrl}/notes/${note.topic}/${note.slug}`;
      const meta = `${note.topicName || note.topic} · ${note.difficulty} · ${note.readingTime} min read`;
      lines.push(`- [${note.title}](${url}) (${meta}): ${note.description}`);
    }

    if (includeFullContent) {
      lines.push("", "## Full Digital Notes Content");
      for (const noteMeta of notes) {
        const fullNote = getNoteBySlug(noteMeta.topic, noteMeta.slug);
        if (!fullNote) continue;
        lines.push(
          "",
          `### ${fullNote.meta.title}`,
          `URL: ${baseUrl}/notes/${fullNote.meta.topic}/${fullNote.meta.slug}`,
          `Topic: ${fullNote.meta.topicName || fullNote.meta.topic} | Published: ${fullNote.meta.date} | Difficulty: ${fullNote.meta.difficulty}`,
          "",
          fullNote.content.trim(),
        );
      }
    }
  }

  if (policies.length > 0) {
    lines.push("", "## Privacy Policies");
    for (const policy of policies) {
      lines.push(
        `- [${policy.title}](${baseUrl}/privacy-policy/${policy.slug}) (${policy.category}): ${policy.summary}`,
      );
    }
  }

  if (socials) {
    lines.push("", "## Connect");
    if (socials.email) lines.push(`- Email: ${socials.email}`);
    if (socials.github) lines.push(`- GitHub: ${socials.github}`);
    if (socials.linkedin) lines.push(`- LinkedIn: ${socials.linkedin}`);
    if (socials.twitter) lines.push(`- X (Twitter): ${socials.twitter}`);
    if (socials.medium) lines.push(`- Medium: ${socials.medium}`);
  }

  lines.push("");
  return lines.join("\n");
}
