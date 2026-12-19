import { WhatsApp } from "@/components/icons";

interface NotesConnectCardProps {
  whatsappUrl: string;
  description?: string;
}

/**
 * Clean bottom CTA section inviting readers to connect on WhatsApp.
 */
export function NotesConnectCard({
  whatsappUrl,
  description = "Have a question about this note or just want to say hi? Chat with me on WhatsApp.",
}: NotesConnectCardProps) {
  return (
    <section
      aria-label="Connect with Prahlad"
      className="mt-6 p-4 sm:p-5 rounded-2xl border border-border/80 bg-card/85 backdrop-blur-xl backdrop-saturate-150 ring-1 ring-inset ring-foreground/[0.05] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden"
    >
      <div className="flex items-start sm:items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 border border-emerald-500/25 flex items-center justify-center shrink-0">
          <WhatsApp className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-sm sm:text-base font-bold text-foreground leading-tight m-0">
            Want to connect?
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 mb-0">
            {description}
          </p>
        </div>
      </div>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 hover:border-emerald-500 text-emerald-600 dark:text-emerald-400 text-xs sm:text-sm font-semibold transition-all shrink-0 group"
      >
        <WhatsApp className="w-4 h-4 transition-transform group-hover:scale-110" />
        <span>WhatsApp Me</span>
      </a>
    </section>
  );
}
