export type PdfThemePalette = {
  bg: string;
  fg: string;
  muted: string;
  border: string;
};

export type GeneratedNotePdf = {
  save: (filename: string) => void;
  blob: Blob;
  pageImages: string[];
  pageCount: number;
};

const A4_WIDTH_PX = 794; // 210mm @ 96dpi
const A4_HEIGHT_PX = 1123; // 297mm @ 96dpi
const PAGE_PAD_X = 56;
const PAGE_PAD_TOP = 54;
const PAGE_PAD_BOTTOM = 68;
const MAX_CONTENT_HEIGHT_PX = A4_HEIGHT_PX - PAGE_PAD_TOP - PAGE_PAD_BOTTOM; // 1001px

function getPalette(): PdfThemePalette {
  const root = document.documentElement;
  const isDark = root.classList.contains("dark");
  const isFocus = root.classList.contains("focus");
  if (isDark) {
    return {
      bg: "#0a0a0a",
      fg: "#f4f4f5",
      muted: "#a1a1aa",
      border: "rgba(255,255,255,0.12)",
    };
  }
  if (isFocus) {
    return {
      bg: "#f3ead3",
      fg: "#3a3228",
      muted: "#6b5f50",
      border: "rgba(90,75,55,0.18)",
    };
  }
  return {
    bg: "#ffffff",
    fg: "#18181b",
    muted: "#71717a",
    border: "rgba(0,0,0,0.1)",
  };
}

function resolveRawImageUrl(img: HTMLImageElement): string {
  const raw = img.getAttribute("src") || img.currentSrc || "";
  if (!raw) return "";
  if (raw.startsWith("data:")) return raw;
  try {
    const parsed = new URL(raw, window.location.origin);
    if (parsed.pathname === "/_next/image") {
      const inner = parsed.searchParams.get("url");
      if (inner) {
        return new URL(inner, window.location.origin).href;
      }
    }
    return parsed.href;
  } catch {
    return raw;
  }
}

async function fetchAsDataUrl(url: string): Promise<string | null> {
  if (!url || url.startsWith("data:")) return url || null;
  try {
    const res = await fetch(url, { mode: "cors", credentials: "omit" });
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

/**
 * Prepare cloned nodes inside an A4 container: remove interactive/UI-only chrome,
 * force-load & inline all images as data URLs so html-to-image captures 100% of them.
 */
async function prepareClonedContent(container: HTMLElement): Promise<void> {
  // Remove UI chrome that shouldn't appear in PDF (print:hidden, copy buttons, skeletons)
  container
    .querySelectorAll(".print\\:hidden, .animate-pulse, button")
    .forEach((el) => el.remove());

  // Remove interactive classes/opacity traps on MdxImage wrappers & images
  const images = Array.from(container.querySelectorAll("img"));
  await Promise.all(
    images.map(async (img) => {
      img.removeAttribute("loading");
      img.removeAttribute("srcset");
      img.removeAttribute("sizes");
      img.style.opacity = "1";
      img.style.transform = "none";
      img.style.maxHeight = "440px";
      img.style.width = "auto";
      img.style.maxWidth = "100%";
      img.style.height = "auto";
      img.style.display = "block";
      img.style.marginLeft = "auto";
      img.style.marginRight = "auto";

      // Clean up parent MdxImage wrapper's tall min-h-[300px] when compact
      const wrapper = img.closest("span[role='button']");
      if (wrapper instanceof HTMLElement) {
        wrapper.style.minHeight = "0";
        wrapper.style.marginTop = "16px";
        wrapper.style.marginBottom = "16px";
        wrapper.style.cursor = "default";
      }

      const resolvedUrl = resolveRawImageUrl(img);
      const dataUrl =
        (await fetchAsDataUrl(resolvedUrl)) ||
        (img.currentSrc && img.currentSrc !== resolvedUrl
          ? await fetchAsDataUrl(img.currentSrc)
          : null);
      if (dataUrl) {
        img.src = dataUrl;
      } else if (resolvedUrl) {
        img.src = resolvedUrl;
      }

      try {
        await img.decode();
      } catch {
        // Ignore decode rejection for fallback images
      }
    }),
  );
}

function createA4PageElement(
  palette: PdfThemePalette,
  isDark: boolean,
): { page: HTMLDivElement; body: HTMLDivElement; footer: HTMLDivElement } {
  const page = document.createElement("div");
  page.style.width = `${A4_WIDTH_PX}px`;
  page.style.height = `${A4_HEIGHT_PX}px`;
  page.style.boxSizing = "border-box";
  page.style.padding = `${PAGE_PAD_TOP}px ${PAGE_PAD_X}px ${PAGE_PAD_BOTTOM}px`;
  page.style.backgroundColor = palette.bg;
  page.style.color = palette.fg;
  page.style.position = "relative";
  page.style.overflow = "hidden";
  page.style.fontFamily =
    "var(--font-sans), ui-sans-serif, system-ui, sans-serif";

  const body = document.createElement("div");
  body.className = isDark
    ? "prose prose-neutral prose-invert max-w-none prose-code:before:content-none prose-code:after:content-none prose-headings:font-bold prose-pre:bg-[#0d1117] prose-pre:border prose-pre:border-border"
    : "prose prose-neutral max-w-none prose-code:before:content-none prose-code:after:content-none prose-headings:font-bold prose-pre:bg-[#0d1117] prose-pre:border prose-pre:border-border";
  body.style.fontSize = "15px";
  body.style.lineHeight = "1.65";
  body.style.setProperty("--tw-prose-body", palette.fg);
  body.style.setProperty("--tw-prose-headings", palette.fg);
  body.style.setProperty("--tw-prose-bold", palette.fg);
  body.style.setProperty("--tw-prose-bullets", palette.muted);
  body.style.setProperty("--tw-prose-counters", palette.muted);

  const footer = document.createElement("div");
  footer.style.position = "absolute";
  footer.style.left = `${PAGE_PAD_X}px`;
  footer.style.right = `${PAGE_PAD_X}px`;
  footer.style.bottom = "24px";
  footer.style.paddingTop = "10px";
  footer.style.borderTop = `1px solid ${palette.border}`;
  footer.style.display = "flex";
  footer.style.alignItems = "center";
  footer.style.justifyContent = "space-between";
  footer.style.fontSize = "11px";
  footer.style.color = palette.muted;

  page.appendChild(body);
  page.appendChild(footer);
  return { page, body, footer };
}

/**
 * Render a note cleanly onto paginated A4 pages at desktop reading width (794px),
 * inlining all images and providing high-res page previews for mobile & desktop PWAs.
 */
export async function generateNoteA4Pdf(): Promise<GeneratedNotePdf> {
  const headerEl = document.getElementById("note-header");
  const contentEl = document.getElementById("note-content");
  if (!contentEl) {
    throw new Error("Note content element not found");
  }

  const [htmlToImage, { jsPDF }] = await Promise.all([
    import("html-to-image"),
    import("jspdf"),
  ]);

  const palette = getPalette();
  const isDark = document.documentElement.classList.contains("dark");

  // Offscreen A4 staging root
  const stage = document.createElement("div");
  stage.style.position = "fixed";
  stage.style.left = "-99999px";
  stage.style.top = "0";
  stage.style.width = `${A4_WIDTH_PX}px`;
  stage.style.pointerEvents = "none";
  stage.style.zIndex = "-1";
  document.body.appendChild(stage);

  try {
    // 1. Collect cloned top-level blocks (header + note-content children)
    const stagingBox = document.createElement("div");
    stagingBox.style.width = `${A4_WIDTH_PX - PAGE_PAD_X * 2}px`;
    stage.appendChild(stagingBox);

    if (headerEl) {
      const clonedHeader = headerEl.cloneNode(true) as HTMLElement;
      clonedHeader.removeAttribute("id");
      clonedHeader.style.marginBottom = "24px";
      clonedHeader.style.paddingBottom = "18px";
      clonedHeader.style.borderBottom = `1px solid ${palette.border}`;
      const h1 = clonedHeader.querySelector("h1");
      if (h1 instanceof HTMLElement) {
        h1.style.fontSize = "32px";
        h1.style.lineHeight = "1.18";
        h1.style.marginBottom = "0";
      }
      stagingBox.appendChild(clonedHeader);
    }

    const clonedBody = contentEl.cloneNode(true) as HTMLElement;
    clonedBody.removeAttribute("id");
    // Unwrap prose children directly into blocks so pagination breaks between blocks cleanly
    while (clonedBody.firstChild) {
      const node = clonedBody.firstChild;
      clonedBody.removeChild(node);
      if (node instanceof HTMLElement) {
        stagingBox.appendChild(node);
      }
    }

    await prepareClonedContent(stagingBox);

    // 2. Paginate blocks into exact A4-proportioned pages
    const blocks = Array.from(stagingBox.children) as HTMLElement[];
    const pages: {
      page: HTMLDivElement;
      body: HTMLDivElement;
      footer: HTMLDivElement;
    }[] = [];

    let current = createA4PageElement(palette, isDark);
    stage.appendChild(current.page);
    pages.push(current);

    for (const block of blocks) {
      // Ensure ultra-tall code blocks or diagrams never overflow an empty page
      if (block.tagName === "PRE") {
        block.style.overflowX = "hidden";
        block.style.whiteSpace = "pre-wrap";
        block.style.wordBreak = "break-word";
      }
      block.style.breakInside = "avoid";

      current.body.appendChild(block);

      if (
        current.body.scrollHeight > MAX_CONTENT_HEIGHT_PX &&
        current.body.children.length > 1
      ) {
        current.body.removeChild(block);
        current = createA4PageElement(palette, isDark);
        stage.appendChild(current.page);
        pages.push(current);
        current.body.appendChild(block);
      }
    }

    // Remove staging container so only real A4 pages remain
    stagingBox.remove();

    const totalPages = pages.length;
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const pageImages: string[] = [];

    for (let i = 0; i < totalPages; i++) {
      const { page, footer } = pages[i];
      footer.innerHTML = `<span>With love from prahladinala.in</span><span>Page ${i + 1} of ${totalPages}</span>`;

      const pageDataUrl = await htmlToImage.toJpeg(page, {
        width: A4_WIDTH_PX,
        height: A4_HEIGHT_PX,
        quality: 0.94,
        backgroundColor: palette.bg,
        pixelRatio: 1.75,
        cacheBust: false,
      });

      pageImages.push(pageDataUrl);
      if (i > 0) pdf.addPage("a4", "portrait");
      pdf.addImage(pageDataUrl, "JPEG", 0, 0, 210, 297);
    }

    const blob = pdf.output("blob");
    return {
      save: (filename: string) => pdf.save(filename),
      blob,
      pageImages,
      pageCount: totalPages,
    };
  } finally {
    stage.remove();
  }
}
