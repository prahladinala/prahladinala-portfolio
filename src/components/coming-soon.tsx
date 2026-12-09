import { Rocket, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ComingSoonProps {
  title?: string;
  description?: string;
  showHomeButton?: boolean;
}

export function ComingSoon({
  title = "Coming Soon",
  description = "I'm currently working hard to bring you something amazing. Stay tuned!",
  showHomeButton = false,
}: ComingSoonProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[70vh] text-center px-4 relative overflow-hidden w-full">
      {/* Animated Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] -z-10" />

      <div className="relative mb-8 animate-in zoom-in-90 fade-in duration-300">
        <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
        <div className="relative bg-background border border-border p-6 rounded-3xl shadow-2xl">
          <Rocket className="w-16 h-16 text-primary" />
        </div>
      </div>

      <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
          {title}
        </h1>
        <p className="text-xl text-muted-foreground max-w-lg mx-auto mb-10 leading-relaxed">
          {description}
        </p>
      </div>

      {showHomeButton && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
          <Link
            href="/"
            className={cn(
              buttonVariants({ size: "lg" }),
              "rounded-full gap-2 px-8",
            )}
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      )}
    </div>
  );
}
