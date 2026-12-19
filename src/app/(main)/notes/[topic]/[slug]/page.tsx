import {
  getNoteBySlug,
  getNotesByTopic,
  getNoteTopics,
  getTopicName,
  MIN_INDEXABLE_WORDS,
} from "@/lib/mdx";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import "highlight.js/styles/github-dark.css";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import dayjs from "dayjs";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Clock,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ReadingToolbar } from "@/components/reading-toolbar-v2";
import { Pre } from "@/components/mdx/pre";
import { MdxImage } from "@/components/mdx/image";
import {
  TableOfContents,
  MobileNoteOutline,
} from "@/components/table-of-contents";
import { Callout } from "@/components/mdx/callout";
import { SandpackRunner } from "@/components/mdx/sandpack-runner";
import { Checklist } from "@/components/mdx/checklist";
import { Flashcard } from "@/components/mdx/flashcard";
import { Quiz } from "@/components/mdx/quiz";
import { Tabs } from "@/components/mdx/tabs";
import { BeforeAfter } from "@/components/mdx/before-after";
import { Steps } from "@/components/mdx/steps";
import { Accordion } from "@/components/mdx/accordion";
import { H1, H2, H3, H4 } from "@/components/mdx/heading";
import { Table, THead, TBody, TR, TH, TD } from "@/components/mdx/table";
import { InlineCode } from "@/components/mdx/inline-code";
import { MdxLink } from "@/components/mdx/link";
import { ShareButtons } from "@/components/notes/share-buttons";
import { GiscusComments } from "@/components/notes/giscus-comments";
import { Edit3 } from "lucide-react";
import { getRelatedNotes } from "@/lib/mdx";
import { getSettings, getSocials } from "@/lib/keystatic-data";
import { NotesConnectCard } from "@/components/notes/notes-connect-card";
import { SITE_CONFIG } from "@/config/constants";
import { ReadingProgress } from "@/components/reading-progress";
import { ScrollToTop } from "@/components/scroll-to-top";
import { ViewCounter } from "@/components/view-counter";
import { NoteHighlighter } from "@/components/notes/note-highlighter";
import { ReadingTracker } from "@/components/notes/reading-tracker";
import { NoteTags } from "@/components/notes/note-tags";
import { NotesSharePopup } from "@/components/notes/notes-share-popup";

export async function generateStaticParams() {
  const topics = getNoteTopics();
  const params: { topic: string; slug: string }[] = [];

  topics.forEach((topic) => {
    const notes = getNotesByTopic(topic);
    notes.forEach((note) => {
      params.push({ topic, slug: note.slug });
    });
  });

  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ topic: string; slug: string }>;
}) {
  const { topic, slug } = await params;
  const note = getNoteBySlug(topic, slug);
  if (!note) {
    return {
      title: "Note Not Found",
      robots: { index: false, follow: false },
    };
  }

  const topicName = getTopicName(topic);
  const ogUrl = `${SITE_CONFIG.url}/notes/${topic}/${slug}`;
  const isIndexable = note.meta.wordCount >= MIN_INDEXABLE_WORDS;

  // Create the dynamic OG Image URL
  const ogImage = `${SITE_CONFIG.url}/api/og?title=${encodeURIComponent(note.meta.title)}&topic=${encodeURIComponent(topicName)}&date=${encodeURIComponent(note.meta.date)}&readingTime=${encodeURIComponent(String(note.meta.readingTime || ""))}&difficulty=${encodeURIComponent(note.meta.difficulty || "")}`;

  return {
    metadataBase: new URL(SITE_CONFIG.url),
    title: `${note.meta.title} | ${topicName} Notes`,
    description: note.meta.description,
    keywords: note.meta.tags?.join(", "),
    authors: [{ name: SITE_CONFIG.name, url: SITE_CONFIG.url }],
    robots: isIndexable
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-snippet": -1,
            "max-image-preview": "large" as const,
            "max-video-preview": -1,
          },
        }
      : {
          index: false,
          follow: true,
        },
    openGraph: {
      title: note.meta.title,
      description: note.meta.description,
      url: ogUrl,
      type: "article",
      publishedTime: note.meta.date,
      modifiedTime: note.meta.updatedAt || note.meta.date,
      section: topicName,
      tags: note.meta.tags,
      authors: [SITE_CONFIG.name],
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          type: "image/png",
          alt: note.meta.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: note.meta.title,
      description: note.meta.description,
      creator: SITE_CONFIG.twitterHandle,
      images: [ogImage],
    },
    alternates: {
      canonical: ogUrl,
    },
  };
}

export default async function NotePage({
  params,
}: {
  params: Promise<{ topic: string; slug: string }>;
}) {
  const { topic, slug } = await params;
  const note = getNoteBySlug(topic, slug);

  if (!note) {
    notFound();
  }

  const topicName = getTopicName(topic);
  const topicNotes = getNotesByTopic(topic);
  const currentIndex = topicNotes.findIndex((n) => n.slug === slug);
  // With ascending order, next means mathematically forward (index + 1)
  const prevNote = currentIndex > 0 ? topicNotes[currentIndex - 1] : null;
  const nextNote =
    currentIndex < topicNotes.length - 1 ? topicNotes[currentIndex + 1] : null;

  const settings = getSettings();
  const socials = getSocials();
  const whatsappUrl = SITE_CONFIG.links.whatsapp;
  const linkedinUrl = socials?.linkedin || SITE_CONFIG.links.linkedin;

  const options = {
    mdxOptions: {
      remarkPlugins: [remarkGfm],
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      rehypePlugins: [rehypeHighlight as any, rehypeSlug as any],
    },
  };

  // Structured Data (JSON-LD) for SEO & AI Search
  const canonicalUrl = `${SITE_CONFIG.url}/notes/${topic}/${slug}`;
  const ogImageUrl = `${SITE_CONFIG.url}/api/og?title=${encodeURIComponent(note.meta.title)}&topic=${encodeURIComponent(topicName)}&date=${encodeURIComponent(note.meta.date)}&readingTime=${encodeURIComponent(String(note.meta.readingTime || ""))}&difficulty=${encodeURIComponent(note.meta.difficulty || "")}`;
  const articleImages = [
    ogImageUrl,
    ...(note.meta.images || []).map((img) =>
      img.startsWith("http")
        ? img
        : `${SITE_CONFIG.url}${img.startsWith("/") ? img : `/${img}`}`,
    ),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "@id": `${canonicalUrl}#article`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    headline: note.meta.title,
    image: articleImages,
    description: note.meta.description,
    author: {
      "@type": "Person",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
    datePublished: note.meta.date,
    dateModified: note.meta.updatedAt || note.meta.date,
    wordCount: note.meta.wordCount,
    timeRequired: `PT${note.meta.readingTime}M`,
    articleSection: topicName,
    keywords: note.meta.tags?.join(", "),
    inLanguage: "en-US",
    isAccessibleForFree: true,
    publisher: {
      "@type": "Person",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_CONFIG.url}/avatar.webp`,
      },
    },
    isPartOf: {
      "@type": "Blog",
      "@id": `${SITE_CONFIG.url}/notes#blog`,
      name: `${SITE_CONFIG.name} Digital Notes`,
      url: `${SITE_CONFIG.url}/notes`,
    },
    url: canonicalUrl,
  };

  const breadcrumbList = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${SITE_CONFIG.url}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Notes",
        item: `${SITE_CONFIG.url}/notes`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: topicName,
        item: `${SITE_CONFIG.url}/notes/${topic}`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: note.meta.title,
        item: `${SITE_CONFIG.url}/notes/${topic}/${slug}`,
      },
    ],
  };

  return (
    <>
      <ReadingProgress />
      <NoteHighlighter />
      <ReadingTracker
        slug={slug}
        topic={topic}
        topicName={topicName}
        title={note.meta.title}
      />
      <div className="flex xl:gap-12 relative items-start">
        <article className="flex-1 min-w-0 max-w-3xl pb-24 print:pb-0">
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbList) }}
          />

          {/* Breadcrumbs (Desktop) + Compact Series Position Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 md:gap-3 mb-4 md:mb-6 print:hidden">
            <nav
              aria-label="Breadcrumb"
              className="hidden md:flex items-center text-sm font-medium text-muted-foreground overflow-x-auto whitespace-nowrap min-w-0"
            >
              <Link
                href="/notes"
                className="hover:text-primary transition-colors"
              >
                Notes
              </Link>
              <ChevronRight className="w-4 h-4 mx-2 flex-shrink-0" />
              <Link
                href={`/notes/${topic}`}
                className="hover:text-primary transition-colors"
              >
                {topicName}
              </Link>
              <ChevronRight className="w-4 h-4 mx-2 flex-shrink-0" />
              <span className="text-foreground truncate">
                {note.meta.title}
              </span>
            </nav>

            {topicNotes.length > 1 && (
              <div className="w-full md:w-auto flex items-center justify-between md:justify-start gap-2 px-3 py-1.5 md:px-2.5 md:py-1 rounded-full border border-border bg-muted/40 text-xs text-muted-foreground shrink-0">
                <Link
                  href={`/notes/${topic}`}
                  className="md:hidden font-semibold text-primary truncate max-w-[170px]"
                >
                  {topicName}
                </Link>
                <div className="inline-flex items-center gap-1 ml-auto md:ml-0">
                  <span className="font-semibold text-foreground px-1 tabular-nums">
                    Part {currentIndex + 1} / {topicNotes.length}
                  </span>
                  {prevNote && (
                    <Link
                      id="prev-note-link"
                      href={`/notes/${topic}/${prevNote.slug}`}
                      className="p-1 rounded-full hover:bg-background hover:text-primary transition-colors"
                      title={`Previous: ${prevNote.title} (Key: K)`}
                      aria-label={`Previous note: ${prevNote.title}`}
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </Link>
                  )}
                  {nextNote && (
                    <Link
                      id="next-note-link"
                      href={`/notes/${topic}/${nextNote.slug}`}
                      className="p-1 rounded-full hover:bg-background hover:text-primary transition-colors"
                      title={`Next: ${nextNote.title} (Key: J)`}
                      aria-label={`Next note: ${nextNote.title}`}
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>

          <div
            id="pdf-content"
            className="rounded-xl transition-all duration-300"
          >
            <header className="mb-4 md:mb-6" id="note-header">
              {/* Calm Metadata Row Above Title */}
              <div className="flex flex-wrap items-center gap-2 md:gap-2.5 text-xs text-muted-foreground mb-2.5 md:mb-4 print:text-black">
                <Link
                  href={`/notes/${topic}`}
                  className="px-2.5 py-0.5 bg-primary/10 text-primary rounded-md font-semibold hover:bg-primary/20 transition-colors print:hidden"
                >
                  {note.meta.topicName || topicName}
                </Link>

                {note.meta.difficulty && (
                  <span
                    className={cn(
                      "inline-flex items-center px-2 py-0.5 rounded-full font-semibold border print:hidden",
                      note.meta.difficulty === "Beginner" &&
                        "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
                      note.meta.difficulty === "Intermediate" &&
                        "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25",
                      note.meta.difficulty === "Advanced" &&
                        "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/25",
                    )}
                  >
                    {note.meta.difficulty}
                  </span>
                )}

                {note.meta.readingTime && (
                  <span className="inline-flex items-center gap-1 font-medium print:hidden">
                    <Clock className="w-3.5 h-3.5" />
                    {note.meta.readingTime} min read
                  </span>
                )}

                {note.meta.date && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="hidden sm:inline">·</span>
                    <time>{dayjs(note.meta.date).format("MMM D, YYYY")}</time>
                    {note.meta.updatedAt && (
                      <span className="italic text-muted-foreground/80">
                        (Updated{" "}
                        {dayjs(note.meta.updatedAt).format("MMM D, YYYY")})
                      </span>
                    )}
                  </span>
                )}
                {settings.showViews && <ViewCounter slug={slug} />}
              </div>

              <h1 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight leading-[1.15] md:leading-[1.12]">
                {note.meta.title}
              </h1>
            </header>

            <ReadingToolbar
              targetId="note-content"
              pdfTargetId="pdf-content"
              title={note.meta.title}
            />

            <MobileNoteOutline />

            {/* Main Content */}
            <div
              id="note-content"
              className="prose prose-neutral dark:prose-invert max-w-none text-[15.5px] sm:text-base leading-[1.75] prose-code:before:content-none prose-code:after:content-none prose-headings:font-bold prose-h2:mt-8 md:prose-h2:mt-12 prose-h3:mt-6 md:prose-h3:mt-8 prose-a:text-primary hover:prose-a:text-primary/80 prose-pre:bg-[#0d1117] prose-pre:border prose-pre:border-border rounded-xl print:text-black print:prose-pre:border-gray-300 print:prose-a:text-blue-600 print:prose-headings:text-black print:prose-strong:text-black transition-all duration-300 ease-out"
            >
              <MDXRemote
                source={note.content}
                options={options}
                components={{
                  pre: Pre,
                  Callout,
                  img: MdxImage,
                  SandpackRunner,
                  Checklist,
                  Flashcard,
                  Quiz,
                  Tabs,
                  BeforeAfter,
                  Steps,
                  Accordion,
                  h1: H1,
                  h2: H2,
                  h3: H3,
                  h4: H4,
                  table: Table,
                  thead: THead,
                  tbody: TBody,
                  tr: TR,
                  th: TH,
                  td: TD,
                  code: InlineCode,
                  a: MdxLink,
                }}
              />
            </div>
          </div>

          {note.meta.tags && note.meta.tags.length > 0 && (
            <div className="mt-8 pt-5 border-t border-border/60 print:hidden">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Topics &amp; Tags
              </div>
              <NoteTags tags={note.meta.tags} />
            </div>
          )}

          {/* Footer Navigation */}
          {(prevNote || nextNote) && (
            <footer className="mt-10 md:mt-16 pt-6 md:pt-8 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4 print:hidden">
              {prevNote ? (
                <Link
                  href={`/notes/${topic}/${prevNote.slug}`}
                  className="flex flex-col gap-1.5 md:gap-2 p-3.5 md:p-4 rounded-2xl md:rounded-xl border border-border bg-card/70 hover:border-primary/50 active:scale-[0.99] transition-all text-left group"
                >
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground group-hover:text-primary transition-colors flex items-center">
                    <ArrowLeft className="w-4 h-4 mr-1" /> Previous Note
                  </span>
                  <span className="text-sm md:text-base font-semibold md:font-medium line-clamp-2">
                    {prevNote.title}
                  </span>
                </Link>
              ) : (
                <div className="hidden sm:block" />
              )}

              {nextNote && (
                <Link
                  href={`/notes/${topic}/${nextNote.slug}`}
                  className="flex flex-col gap-1.5 md:gap-2 p-3.5 md:p-4 rounded-2xl md:rounded-xl border border-border bg-card/70 hover:border-primary/50 active:scale-[0.99] transition-all text-right group"
                >
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground group-hover:text-primary transition-colors flex items-center justify-end">
                    Next Note <ArrowRight className="w-4 h-4 ml-1" />
                  </span>
                  <span className="text-sm md:text-base font-semibold md:font-medium line-clamp-2">
                    {nextNote.title}
                  </span>
                </Link>
              )}
            </footer>
          )}

          {/* Up Next / Recommended Notes */}
          {(() => {
            const related = getRelatedNotes(note.meta);
            if (related.length === 0) return null;
            return (
              <>
                {settings.showRelatedNotes && (
                  <div className="hidden md:block mt-16 pt-8 border-t border-border print:hidden">
                    <div className="flex items-center gap-2 mb-1.5 md:mb-2">
                      <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                      <h2 className="text-lg sm:text-2xl font-bold tracking-tight m-0">
                        Up Next: Recommended For You
                      </h2>
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground mb-4 md:mb-6">
                      Readers who finished this note also explored these next:
                    </p>
                    <div className="flex md:grid md:grid-cols-2 overflow-x-auto md:overflow-visible snap-x snap-mandatory gap-3 md:gap-4 -mx-4 px-4 md:mx-0 md:px-0 no-scrollbar">
                      {related.map((r) => (
                        <Link
                          key={r.slug}
                          href={`/notes/${r.topic}/${r.slug}`}
                          className="min-w-[260px] sm:min-w-[280px] md:min-w-0 snap-start p-4 md:p-5 rounded-2xl border border-border hover:border-primary/50 bg-card hover:bg-muted/30 transition-all md:hover:-translate-y-1 group shadow-xs flex flex-col justify-between shrink-0 md:shrink"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-3">
                              <span className="px-2 py-0.5 bg-primary/10 text-primary rounded-md text-[11px] font-semibold">
                                {r.topicName || getTopicName(r.topic)}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                                <Clock className="w-3 h-3" />
                                {r.readingTime} min read
                              </span>
                              <span
                                className={cn(
                                  "text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                                  r.difficulty === "Beginner" &&
                                    "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
                                  r.difficulty === "Intermediate" &&
                                    "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
                                  r.difficulty === "Advanced" &&
                                    "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
                                )}
                              >
                                {r.difficulty}
                              </span>
                            </div>

                            <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors leading-snug mb-1.5 line-clamp-2">
                              {r.title}
                            </h3>
                            {r.description && (
                              <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                                {r.description}
                              </p>
                            )}
                          </div>

                          <div className="mt-4 pt-3 border-t border-border/40 flex items-center text-xs font-semibold text-primary gap-1 group-hover:gap-2 transition-all">
                            Read Next <ArrowRight className="w-3.5 h-3.5" />
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </>
            );
          })()}

          {/* Unified Share & Edit Action Row */}
          <div className="mt-12 pt-6 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
            {settings.showShareButtons ? (
              <ShareButtons
                title={note.meta.title}
                url={`${SITE_CONFIG.url}/notes/${topic}/${slug}`}
              />
            ) : (
              <div />
            )}

            <a
              href={`https://github.com/prahladinala/prahladinala-portfolio/edit/master/src/content/notes/${slug}.mdx`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-2 text-xs sm:text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              Edit this page on GitHub
            </a>
          </div>

          {/* Connect Section */}
          <NotesConnectCard whatsappUrl={whatsappUrl} />

          {/* Comments */}
          {settings.showComments && <GiscusComments />}
        </article>

        {settings.showTableOfContents && <TableOfContents />}
      </div>
      <ScrollToTop />
      <NotesSharePopup
        title={note.meta.title}
        url={canonicalUrl}
        whatsappUrl={whatsappUrl}
        linkedinUrl={linkedinUrl}
        closeAllPopupsOnDismiss={settings.closeAllPopupsOnDismiss}
      />
    </>
  );
}
