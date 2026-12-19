"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import { Menu } from "lucide-react";

interface MobileNavSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  navLinks: readonly { title: string; href: string }[];
  activeSection: string;
  onLinkClick: (e: React.MouseEvent<HTMLAnchorElement>, href: string) => void;
}

export default function MobileNavSheet({
  isOpen,
  onOpenChange,
  navLinks,
  activeSection,
  onLinkClick,
}: MobileNavSheetProps) {
  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetTrigger
        className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
        aria-label="Menu"
      >
        <Menu className="h-5 w-5" />
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-[80vw] sm:w-[350px] flex flex-col pt-16"
      >
        <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
        <nav className="flex flex-col space-y-4">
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
                onClick={(e) => onLinkClick(e, link.href)}
                className={`text-lg font-medium transition-colors hover:text-primary ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {link.title}
              </Link>
            );
          })}
          <div className="pt-4 mt-4 border-t border-border">
            <Link
              href="/resume"
              prefetch={false}
              className={cn(buttonVariants(), "w-full rounded-full")}
            >
              View Resume
            </Link>
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
