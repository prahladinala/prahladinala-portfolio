import { config, fields, collection, singleton } from "@keystatic/core";
import { block, wrapper } from "@keystatic/core/content-components";
import { TopicSelectInput } from "./src/components/keystatic/topic-select-input";

export default config({
  storage:
    process.env.NODE_ENV === "development"
      ? { kind: "local" }
      : {
          kind: "github",
          repo: { owner: "prahladinala", name: "prahladinala-portfolio" },
        },
  ui: {
    brand: {
      name: "Prahlad Portfolio CMS",
    },
  },
  singletons: {
    settings: singleton({
      label: "Site Settings",
      path: "src/content/settings",
      format: { data: "json" },
      schema: {
        showComments: fields.checkbox({
          label: "Show Comments",
          defaultValue: true,
          description: "Enable or disable Giscus comments on notes.",
        }),
        showViews: fields.checkbox({
          label: "Show View Counters",
          defaultValue: true,
          description: "Enable or disable view counters on notes.",
        }),
        showTableOfContents: fields.checkbox({
          label: "Show Table of Contents",
          defaultValue: true,
          description:
            "Enable or disable the sticky table of contents on notes.",
        }),
        showShareButtons: fields.checkbox({
          label: "Show Share Buttons",
          defaultValue: true,
          description: "Enable or disable share buttons on notes.",
        }),
        closeAllPopupsOnDismiss: fields.checkbox({
          label: "Close All Notes Popups Together",
          defaultValue: false,
          description:
            "When enabled, dismissing Share or Chat closes both popups; when disabled, closing one leaves the other visible until dismissed.",
        }),
        showRelatedNotes: fields.checkbox({
          label: "Show Related Notes",
          defaultValue: true,
          description:
            "Enable or disable the related notes section at the bottom of notes.",
        }),
        showOpenSource: fields.checkbox({
          label: "Show Open Source Section",
          defaultValue: false,
          description: "Enable or disable the Open Source section.",
        }),
        showTestimonials: fields.checkbox({
          label: "Show Testimonials Section",
          defaultValue: false,
          description: "Enable or disable the Testimonials section.",
        }),
        enableNotes: fields.checkbox({
          label: "Enable Digital Notes",
          defaultValue: true,
          description:
            "Show the Notes section in the navbar and enable the routes.",
        }),
        showNoteThumbnails: fields.checkbox({
          label: "Show Note Card Thumbnails",
          defaultValue: true,
          description:
            "Display generated cover thumbnails on Digital Notes listing cards.",
        }),
        showAvailableBanner: fields.checkbox({
          label: "Show Top Banner",
          defaultValue: false,
          description: "Displays a banner above the navbar.",
        }),
        availableForOpportunity: fields.checkbox({
          label: "Available for Opportunity (Hero)",
          defaultValue: false,
          description: "Shows the badge in the Hero section.",
        }),
        maintenanceMode: fields.checkbox({
          label: "Maintenance Mode",
          defaultValue: false,
          description: "Replaces the site with a 'Coming Soon' screen.",
        }),
        enableAiAssistant: fields.checkbox({
          label: "Enable AI Assistant",
          defaultValue: true,
          description: "Shows the AI Chatbot floating button.",
        }),
        defaultTheme: fields.select({
          label: "Default Theme",
          defaultValue: "system",
          options: [
            { label: "System Default", value: "system" },
            { label: "Always Dark", value: "dark" },
            { label: "Always Light", value: "light" },
          ],
          description:
            "Force a specific theme or use the user's system preference.",
        }),
      },
    }),
    aiKnowledgeBase: singleton({
      label: "AI Knowledge Base",
      path: "src/content/ai-knowledge-base",
      format: { data: "json" },
      schema: {
        slashCommands: fields.array(
          fields.object({
            command: fields.text({ label: "Command (e.g. /dark)" }),
            label: fields.text({ label: "Label (e.g. Dark Mode)" }),
            desc: fields.text({ label: "Description" }),
          }),
          {
            label: "Slash Commands",
            itemLabel: (props) => props.fields.command.value,
          },
        ),
        greetings: fields.array(fields.text({ label: "Greeting" }), {
          label: "Greetings",
          itemLabel: (props) => props.value,
        }),
        defaultResponses: fields.array(
          fields.text({ label: "Default Response" }),
          { label: "Default Responses", itemLabel: (props) => props.value },
        ),
        knowledgeBase: fields.array(
          fields.object({
            keywords: fields.array(fields.text({ label: "Keyword" }), {
              label: "Keywords",
              itemLabel: (props) => props.value,
            }),
            responses: fields.array(
              fields.text({ label: "Response", multiline: true }),
              { label: "Responses", itemLabel: (props) => props.value },
            ),
            actionLink: fields.object({
              label: fields.text({ label: "Action Link Label (Optional)" }),
              url: fields.text({ label: "Action Link URL (Optional)" }),
            }),
          }),
          {
            label: "Knowledge Base Items",
            itemLabel: (props) => {
              try {
                return props.fields.keywords.elements[0].value || "Item";
              } catch {
                return "Item";
              }
            },
          },
        ),
      },
    }),
    socials: singleton({
      label: "Social Links",
      path: "src/content/socials/socials",
      format: { data: "json" },
      schema: {
        email: fields.text({ label: "Email Address" }),
        github: fields.text({ label: "GitHub URL" }),
        linkedin: fields.text({ label: "LinkedIn URL" }),
        twitter: fields.text({ label: "Twitter URL" }),
        medium: fields.text({ label: "Medium URL" }),
      },
    }),
    skills: singleton({
      label: "Skills",
      path: "src/content/skills/skills",
      format: { data: "json" },
      schema: {
        categories: fields.array(
          fields.object({
            title: fields.text({ label: "Category Title" }),
            skills: fields.array(fields.text({ label: "Skill" }), {
              label: "Skills",
              itemLabel: (props) => props.value,
            }),
          }),
          {
            label: "Skill Categories",
            itemLabel: (props) => props.fields.title.value,
          },
        ),
      },
    }),
  },
  collections: {
    topics: collection({
      label: "Topics",
      slugField: "name",
      columns: ["name", "description"],
      path: "src/content/topics/*",
      format: { data: "json" },
      schema: {
        name: fields.slug({
          name: {
            label: "Topic Name",
            validation: { isRequired: true },
          },
          slug: {
            label: "Slug",
            description: "Auto-generated from Topic Name",
          },
        }),
        description: fields.text({
          label: "Description",
          multiline: true,
        }),
      },
    }),
    openSource: collection({
      label: "Open Source Projects",
      slugField: "title",
      path: "src/content/open-source/*",
      format: { data: "json" },
      schema: {
        title: fields.slug({ name: { label: "Project Title" } }),
        description: fields.text({ label: "Description", multiline: true }),
        type: fields.select({
          label: "Type",
          defaultValue: "Library",
          options: [
            { label: "Library", value: "Library" },
            { label: "VS Code Extension", value: "VS Code Extension" },
            { label: "Theme", value: "Theme" },
            { label: "Framework", value: "Framework" },
            { label: "CLI Tool", value: "CLI Tool" },
          ],
          description:
            "Select the type of project (this determines the icon shown on the UI).",
        }),
        url: fields.text({ label: "URL" }),
        metrics: fields.object(
          {
            downloads: fields.text({ label: "Downloads" }),
            stars: fields.text({ label: "Stars" }),
            users: fields.text({ label: "Users" }),
          },
          { label: "Metrics" },
        ),
      },
    }),
    testimonials: collection({
      label: "Testimonials",
      slugField: "name",
      path: "src/content/testimonials/*",
      format: { data: "json" },
      schema: {
        name: fields.slug({ name: { label: "Name" } }),
        role: fields.text({ label: "Role" }),
        company: fields.text({ label: "Company" }),
        content: fields.text({ label: "Testimonial Content", multiline: true }),
        image: fields.text({ label: "Image URL" }),
      },
    }),
    experience: collection({
      label: "Experience",
      slugField: "company",
      columns: ["company", "role", "duration", "location"],
      path: "src/content/experience/*",
      format: { data: "json" },
      schema: {
        company: fields.slug({ name: { label: "Company Name" } }),
        role: fields.text({ label: "Role", validation: { isRequired: true } }),
        duration: fields.text({
          label: "Duration (e.g., Aug 2025 - Present)",
          validation: { isRequired: true },
        }),
        location: fields.text({
          label: "Location",
          validation: { isRequired: true },
        }),
        shortDescription: fields.text({
          label: "Short Description",
          multiline: true,
          validation: { isRequired: true },
        }),
        responsibilities: fields.array(
          fields.text({ label: "Responsibility", multiline: true }),
          { label: "Responsibilities", itemLabel: (props) => props.value },
        ),
        technologies: fields.array(fields.text({ label: "Technology" }), {
          label: "Technologies",
          itemLabel: (props) => props.value,
        }),
        logo: fields.image({
          label: "Logo",
          directory: "public/images/experience",
          publicPath: "/images/experience/",
        }),
      },
    }),
    projects: collection({
      label: "Projects",
      slugField: "title",
      columns: ["title", "featured", "liveUrl", "githubUrl"],
      path: "src/content/projects/*",
      format: { data: "json" },
      schema: {
        title: fields.slug({ name: { label: "Project Title" } }),
        description: fields.text({
          label: "Short Description",
          multiline: true,
          validation: { isRequired: true },
        }),
        longDescription: fields.text({
          label: "Long Description",
          multiline: true,
        }),
        image: fields.image({
          label: "Project Image",
          directory: "public/images/projects",
          publicPath: "/images/projects/",
        }),
        tags: fields.array(fields.text({ label: "Tag" }), {
          label: "Tags",
          itemLabel: (props) => props.value,
        }),
        githubUrl: fields.text({ label: "GitHub URL" }),
        liveUrl: fields.text({ label: "Live URL" }),
        featured: fields.checkbox({ label: "Featured Project" }),
      },
    }),
    notes: collection({
      label: "Digital Notes",
      slugField: "title",
      columns: ["title", "topic", "draft", "date"],
      path: "src/content/notes/*",
      format: { contentField: "content" },
      schema: {
        title: fields.slug({ name: { label: "Title" } }),
        draft: fields.checkbox({
          label: "Draft",
          description: "Hide this note from the public site",
        }),
        description: fields.text({ label: "Description", multiline: true }),
        date: fields.date({
          label: "Publish Date",
          defaultValue: { kind: "today" },
          validation: { isRequired: true },
        }),
        updatedAt: fields.date({
          label: "Last Updated Date",
          defaultValue: { kind: "today" },
          description: "Optional. Show when you last updated this note.",
        }),
        topic: {
          ...fields.relationship({
            label: "Topic",
            collection: "topics",
            validation: { isRequired: true },
          }),
          Input: TopicSelectInput,
        },
        difficulty: fields.select({
          label: "Difficulty Level",
          defaultValue: "auto",
          options: [
            { label: "Auto (Calculated)", value: "auto" },
            { label: "Beginner", value: "Beginner" },
            { label: "Intermediate", value: "Intermediate" },
            { label: "Advanced", value: "Advanced" },
          ],
          description:
            "Select difficulty or leave as Auto to calculate from content.",
        }),

        tags: fields.array(fields.text({ label: "Tag" }), {
          label: "Tags",
          itemLabel: (props) => props.value,
        }),
        content: fields.mdx({
          options: {
            image: {
              directory: "public/images/notes",
              publicPath: "/images/notes/",
            },
          },
          label: "Content",
          components: {
            SandpackRunner: block({
              label: "Sandpack Runner",
              schema: {
                template: fields.select({
                  label: "Template",
                  options: [
                    { label: "React", value: "react" },
                    { label: "React TypeScript", value: "react-ts" },
                    { label: "Vanilla", value: "vanilla" },
                    { label: "Vanilla TypeScript", value: "vanilla-ts" },
                  ],
                  defaultValue: "react",
                }),
                code: fields.text({
                  label: "Code",
                  multiline: true,
                }),
              },
            }),
            Callout: wrapper({
              label: "Callout",
              schema: {
                type: fields.select({
                  label: "Type",
                  options: [
                    { label: "Default", value: "default" },
                    { label: "Info", value: "info" },
                    { label: "Warning", value: "warning" },
                    { label: "Danger", value: "danger" },
                    { label: "Success", value: "success" },
                  ],
                  defaultValue: "default",
                }),
                title: fields.text({ label: "Title" }),
              },
            }),
            Checklist: block({
              label: "Checklist",
              schema: {
                title: fields.text({ label: "Title" }),
                items: fields.array(fields.text({ label: "Item" }), {
                  label: "Items",
                  itemLabel: (props) => props.value,
                }),
              },
            }),
            Flashcard: block({
              label: "Flashcard",
              schema: {
                question: fields.text({ label: "Question" }),
                answer: fields.text({ label: "Answer" }),
                hint: fields.text({ label: "Hint" }),
              },
            }),
            Quiz: block({
              label: "Quiz (Multiple Choice)",
              schema: {
                question: fields.text({ label: "Question" }),
                options: fields.array(
                  fields.object({
                    text: fields.text({ label: "Option Text" }),
                    isCorrect: fields.checkbox({ label: "Is Correct Answer?" }),
                    explanation: fields.text({
                      label: "Explanation (Optional)",
                      multiline: true,
                    }),
                  }),
                  {
                    label: "Options",
                    itemLabel: (props) =>
                      `${props.fields.text.value || "Option"}${
                        props.fields.isCorrect.value ? " (✓ Correct)" : ""
                      }`,
                  },
                ),
                explanation: fields.text({
                  label: "General Explanation / Takeaway",
                  multiline: true,
                }),
              },
            }),
            Tabs: block({
              label: "Tabs (Code / Commands)",
              schema: {
                items: fields.array(
                  fields.object({
                    label: fields.text({
                      label: "Tab Label (e.g. pnpm / npm)",
                    }),
                    content: fields.text({
                      label: "Content / Code",
                      multiline: true,
                    }),
                  }),
                  {
                    label: "Tabs",
                    itemLabel: (props) => props.fields.label.value || "Tab",
                  },
                ),
              },
            }),
            BeforeAfter: block({
              label: "Before / After (Do's & Don'ts)",
              schema: {
                beforeTitle: fields.text({
                  label: "Before / Don't Title",
                  defaultValue: "Don't (Anti-Pattern)",
                }),
                beforeCode: fields.text({
                  label: "Before Code (Avoid)",
                  multiline: true,
                }),
                afterTitle: fields.text({
                  label: "After / Do Title",
                  defaultValue: "Do (Recommended)",
                }),
                afterCode: fields.text({
                  label: "After Code (Recommended)",
                  multiline: true,
                }),
                explanation: fields.text({
                  label: "Explanation / Takeaway",
                  multiline: true,
                }),
              },
            }),
            Steps: block({
              label: "Steps (Tutorial Walkthrough)",
              schema: {
                title: fields.text({ label: "Section Title (Optional)" }),
                items: fields.array(
                  fields.object({
                    title: fields.text({ label: "Step Title" }),
                    description: fields.text({
                      label: "Step Description",
                      multiline: true,
                    }),
                  }),
                  {
                    label: "Steps",
                    itemLabel: (props) => props.fields.title.value || "Step",
                  },
                ),
              },
            }),
            Accordion: wrapper({
              label: "Accordion (Deep Dive / Spoiler)",
              schema: {
                title: fields.text({ label: "Accordion Title" }),
                defaultOpen: fields.checkbox({
                  label: "Open by Default?",
                  defaultValue: false,
                }),
              },
            }),
          },
        }),
      },
    }),
    privacyPolicies: collection({
      label: "Privacy Policies",
      slugField: "title",
      columns: ["title", "category", "lastUpdated"],
      path: "src/content/privacy-policies/*",
      format: { contentField: "content" },
      schema: {
        title: fields.slug({
          name: {
            label: "Title / Slug",
            validation: { isRequired: true },
          },
        }),
        shortTitle: fields.text({
          label: "Short Title (e.g. Universal AI Chat PDF Exporter)",
        }),
        productName: fields.text({
          label: "Product Name (e.g. Universal AI Chat PDF Exporter)",
        }),
        category: fields.select({
          label: "Category",
          defaultValue: "Browser Extension",
          options: [
            { label: "Browser Extension", value: "Browser Extension" },
            { label: "General / All Apps", value: "General / All Apps" },
            { label: "Web Application", value: "Web Application" },
            { label: "Mobile App", value: "Mobile App" },
            { label: "CLI Tool", value: "CLI Tool" },
            { label: "Other", value: "Other" },
          ],
        }),
        badge: fields.text({
          label: "Badge Label (e.g. Chrome / Browser Extension)",
          defaultValue: "Chrome / Browser Extension",
        }),
        lastUpdated: fields.text({
          label: "Last Updated (e.g. October 2026)",
          defaultValue: "October 2026",
        }),
        effectiveDate: fields.text({
          label: "Effective Date (e.g. October 2026)",
          defaultValue: "October 2026",
        }),
        summary: fields.text({
          label: "Summary / Overview",
          multiline: true,
          validation: { isRequired: true },
        }),
        keyPoints: fields.array(
          fields.object({
            title: fields.text({ label: "Highlight Title" }),
            description: fields.text({ label: "Highlight Description" }),
          }),
          {
            label: "Key Privacy Highlights",
            itemLabel: (props) => props.fields.title.value || "Highlight",
          },
        ),
        contactEmail: fields.text({
          label: "Contact Email",
          defaultValue: "prahladinala@gmail.com",
        }),
        contactUrl: fields.text({
          label: "Support / Contact URL (Optional)",
        }),
        content: fields.mdx({
          label: "Policy Content (MDX)",
        }),
      },
    }),
    termsAndConditions: collection({
      label: "Terms and Conditions",
      slugField: "title",
      columns: ["title", "category", "lastUpdated"],
      path: "src/content/terms-and-conditions/*",
      format: { contentField: "content" },
      schema: {
        title: fields.slug({
          name: {
            label: "Title / Slug",
            validation: { isRequired: true },
          },
        }),
        shortTitle: fields.text({
          label: "Short Title (e.g. Universal AI Chat PDF Exporter)",
        }),
        productName: fields.text({
          label: "Product Name (e.g. Universal AI Chat PDF Exporter)",
        }),
        category: fields.select({
          label: "Category",
          defaultValue: "Browser Extension",
          options: [
            { label: "Browser Extension", value: "Browser Extension" },
            { label: "General / All Apps", value: "General / All Apps" },
            { label: "Web Application", value: "Web Application" },
            { label: "Mobile App", value: "Mobile App" },
            { label: "CLI Tool", value: "CLI Tool" },
            { label: "Other", value: "Other" },
          ],
        }),
        badge: fields.text({
          label: "Badge Label (e.g. Chrome / Browser Extension)",
          defaultValue: "Chrome / Browser Extension",
        }),
        lastUpdated: fields.text({
          label: "Last Updated (e.g. November 2026)",
          defaultValue: "November 2026",
        }),
        effectiveDate: fields.text({
          label: "Effective Date (e.g. November 2026)",
          defaultValue: "November 2026",
        }),
        summary: fields.text({
          label: "Summary / Overview",
          multiline: true,
          validation: { isRequired: true },
        }),
        keyPoints: fields.array(
          fields.object({
            title: fields.text({ label: "Highlight Title" }),
            description: fields.text({ label: "Highlight Description" }),
          }),
          {
            label: "Key Terms Highlights",
            itemLabel: (props) => props.fields.title.value || "Highlight",
          },
        ),
        contactEmail: fields.text({
          label: "Contact Email",
          defaultValue: "prahladjngp@gmail.com",
        }),
        contactUrl: fields.text({
          label: "Support / Contact URL (Optional)",
        }),
        content: fields.mdx({
          label: "Terms Content (MDX)",
        }),
      },
    }),
  },
});

// Cache bust: 1793210591739
