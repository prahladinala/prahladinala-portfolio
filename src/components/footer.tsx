import { Mail } from "lucide-react";
import Link from "next/link";
import { Github, Linkedin, Twitter, Medium } from "@/components/icons";
import type { Socials } from "@/lib/keystatic-data";

export function Footer({ socials }: { socials?: Socials | null }) {
  // Default to empty strings if socials is undefined
  const safeSocials = socials || {
    github: "",
    linkedin: "",
    twitter: "",
    email: "",
    medium: "",
  };

  return (
    <footer className="portfolio-footer w-full border-t border-border/40 bg-background pt-16 pb-8 mt-auto print:hidden">
      <div className="container mx-auto px-4 md:px-6 max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-16">
          <div className="md:col-span-2 space-y-4">
            <h3 className="text-xl font-bold text-foreground">Prahlad.</h3>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-sm">
              Building fast, accessible, and beautiful web experiences.
              Specialized in React, Next.js, and Guidewire Jutro.
            </p>
          </div>
          <div className="space-y-4">
            <h4 className="font-semibold text-foreground">Quick Links</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/"
                  prefetch={false}
                  className="hover:text-primary transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/#about"
                  prefetch={false}
                  className="hover:text-primary transition-colors"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/#experience"
                  prefetch={false}
                  className="hover:text-primary transition-colors"
                >
                  Experience
                </Link>
              </li>
              <li>
                <Link
                  href="/#projects"
                  prefetch={false}
                  className="hover:text-primary transition-colors"
                >
                  Projects
                </Link>
              </li>
              <li>
                <Link
                  href="/#skills"
                  prefetch={false}
                  className="hover:text-primary transition-colors"
                >
                  Skills
                </Link>
              </li>
              <li>
                <Link
                  href="/notes"
                  prefetch={false}
                  className="hover:text-primary transition-colors"
                >
                  Notes
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  prefetch={false}
                  className="hover:text-primary transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms-and-conditions"
                  prefetch={false}
                  className="hover:text-primary transition-colors"
                >
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="font-semibold text-foreground">Connect</h4>
            <div className="flex gap-4 text-muted-foreground">
              {safeSocials.github && (
                <a
                  href={safeSocials.github}
                  className="hover:text-primary transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github className="w-5 h-5" />
                  <span className="sr-only">GitHub</span>
                </a>
              )}
              {safeSocials.linkedin && (
                <a
                  href={safeSocials.linkedin}
                  className="hover:text-primary transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Linkedin className="w-5 h-5" />
                  <span className="sr-only">LinkedIn</span>
                </a>
              )}
              {safeSocials.twitter && (
                <a
                  href={safeSocials.twitter}
                  className="hover:text-primary transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Twitter className="w-5 h-5" />
                  <span className="sr-only">Twitter</span>
                </a>
              )}
              {safeSocials.medium && (
                <a
                  href={safeSocials.medium}
                  className="hover:text-primary transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Medium className="w-5 h-5" />
                  <span className="sr-only">Medium</span>
                </a>
              )}
              {safeSocials.email && (
                <a
                  href={`mailto:${safeSocials.email}`}
                  className="hover:text-primary transition-colors"
                >
                  <Mail className="w-5 h-5" />
                  <span className="sr-only">Email</span>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-border/40 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>
            © {new Date().getFullYear()} Prahlad Inala. All rights reserved.
          </p>
          <div className="flex items-center gap-3">
            <Link
              href="/privacy-policy"
              prefetch={false}
              className="hover:text-primary transition-colors"
            >
              Privacy Policy
            </Link>
            <span className="opacity-40">•</span>
            <Link
              href="/terms-and-conditions"
              prefetch={false}
              className="hover:text-primary transition-colors"
            >
              Terms & Conditions
            </Link>
            <span className="opacity-40">•</span>
            <p>
              Designed & Built by Prahlad <span className="mx-2">|</span> Built
              with Next.js
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
