"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ThemeToggle } from "@/components/theme-toggle-v2";
import { NAV_LINKS } from "@/config/constants";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Menu, ArrowLeft, ArrowRight } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";

const MobileNavSheet = dynamic(() => import("./mobile-nav-sheet"), {
  ssr: false,
});

export function Header({
  enableNotes = true,
  showAvailableBanner = false,
}: {
  enableNotes?: boolean;
  showAvailableBanner?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpenedMenu, setHasOpenedMenu] = useState(false);

  const navLinks = useMemo(
    () => NAV_LINKS.filter((l) => enableNotes || l.title !== "Notes"),
    [enableNotes],
  );

  useEffect(() => {
    if (
      pathname?.startsWith("/privacy-policy") ||
      pathname?.startsWith("/privacy") ||
      pathname?.startsWith("/terms-and-conditions") ||
      pathname?.startsWith("/terms") ||
      pathname?.startsWith("/projects")
    ) {
      return;
    }

    const onScroll = () => {
      const scrolled = window.scrollY > 50;
      setIsScrolled((prev) => (prev === scrolled ? prev : scrolled));
    };

    const rafId = window.requestAnimationFrame(() => {
      onScroll();
      if (pathname !== "/") {
        setActiveSection(pathname?.startsWith("/notes") ? "notes" : "");
      } else {
        setActiveSection((prev) => prev || "home");
      }
    });
    window.addEventListener("scroll", onScroll, { passive: true });

    if (pathname !== "/") {
      return () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener("scroll", onScroll);
      };
    }

    const sectionIds = navLinks
      .map((link) => link.href.split("#")[1])
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: [0, 0.25, 0.5] },
    );

    const homeEl = document.getElementById("home");
    if (homeEl) observer.observe(homeEl);
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, [pathname, navLinks]);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    const isHashLink = href.startsWith("/#") || href.startsWith("#");

    if (pathname === "/") {
      if (href === "/") {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (isHashLink) {
        e.preventDefault();
        const targetId = href.split("#")[1];
        const elem = document.getElementById(targetId);
        if (elem) {
          window.scrollTo({
            top: elem.offsetTop - 80,
            behavior: "smooth",
          });
        }
      }
    }
    setIsOpen(false);
  };

  if (
    pathname?.startsWith("/privacy-policy") ||
    pathname?.startsWith("/privacy") ||
    pathname?.startsWith("/terms-and-conditions") ||
    pathname?.startsWith("/terms") ||
    pathname?.startsWith("/projects")
  ) {
    return null;
  }

  const isNotesRoute = pathname?.startsWith("/notes");

  return (
    <header
      className={cn(
        "fixed top-0 w-full z-50 transition-all duration-300 print:hidden",
        isNotesRoute && "hidden md:block",
        isScrolled || showAvailableBanner
          ? "bg-background/80 backdrop-blur-md border-b border-border shadow-sm"
          : "bg-transparent",
      )}
    >
      {showAvailableBanner && (
        <div className="w-full bg-primary/10 border-b border-primary/20 text-foreground py-2 px-4 text-center text-sm font-medium flex items-center justify-center gap-2">
          <span>🚀 I am currently open to new opportunities!</span>
          <Link
            href="/#contact"
            className="underline underline-offset-2 hover:text-primary"
          >
            Contact me
          </Link>
        </div>
      )}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <Link
            href="/"
            className="text-xl font-bold tracking-tight z-50"
            onClick={(e) => handleLinkClick(e, "/")}
          >
            Prahlad<span className="text-primary">.</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-4">
            {navLinks.map((link) => {
              const isActive =
                (link.href === "/" && activeSection === "home") ||
                (link.href.includes("#") &&
                  activeSection === link.href.split("#")[1]) ||
                (link.href.startsWith("/notes") && activeSection === "notes");

              return (
                <Link
                  key={link.title}
                  href={link.href}
                  prefetch={false}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className={`relative px-3 py-2 text-sm font-medium transition-colors hover:text-primary ${
                    isActive ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {link.title}
                  {isActive && (
                    <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary rounded-full transition-all duration-200" />
                  )}
                </Link>
              );
            })}
            <div className="pl-4 border-l border-border flex items-center gap-2">
              <div className="hidden md:flex items-center gap-1 bg-muted/40 p-1 rounded-full border border-border shadow-sm mr-1">
                <button
                  onClick={() => router.back()}
                  className="p-1.5 rounded-full hover:bg-background hover:text-primary text-muted-foreground transition-colors"
                  title="Go Back"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => router.forward()}
                  className="p-1.5 rounded-full hover:bg-background hover:text-primary text-muted-foreground transition-colors"
                  title="Go Forward"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <ThemeToggle />
              <Link
                href="/resume"
                prefetch={false}
                className={cn(
                  buttonVariants({ size: "sm", variant: "default" }),
                  "rounded-full",
                )}
              >
                Resume
              </Link>
            </div>
          </nav>

          {/* Mobile Nav Toggle */}
          <div className="flex items-center md:hidden gap-2">
            <div className="flex items-center gap-1 bg-muted/40 p-1 rounded-full border border-border shadow-sm">
              <button
                onClick={() => router.back()}
                className="p-1.5 rounded-full hover:bg-background hover:text-primary text-muted-foreground transition-colors"
                title="Go Back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => router.forward()}
                className="p-1.5 rounded-full hover:bg-background hover:text-primary text-muted-foreground transition-colors"
                title="Go Forward"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <ThemeToggle />
            {hasOpenedMenu ? (
              <MobileNavSheet
                isOpen={isOpen}
                onOpenChange={setIsOpen}
                navLinks={navLinks}
                activeSection={activeSection}
                onLinkClick={handleLinkClick}
              />
            ) : (
              <button
                type="button"
                onClick={() => {
                  setHasOpenedMenu(true);
                  setIsOpen(true);
                }}
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon" }),
                )}
                aria-label="Menu"
              >
                <Menu className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
