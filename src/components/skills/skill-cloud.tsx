export function SkillCloud({ skills }: { skills: string[] }) {
  return (
    <div className="flex flex-wrap gap-3">
      {skills.map((skill) => (
        <div
          key={skill}
          className="px-4 py-2 bg-card border border-border rounded-full text-sm font-medium shadow-sm hover:shadow-md hover:border-primary/50 hover:text-primary hover:scale-105 hover:-translate-y-0.5 transition-all duration-200 cursor-default"
        >
          {skill}
        </div>
      ))}
    </div>
  );
}
