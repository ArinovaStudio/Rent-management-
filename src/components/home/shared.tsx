export function SectionHead({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
      <h2 className="mt-4 max-w-2xl text-4xl font-bold leading-[1] md:text-5xl">{title}</h2>
      {text && <p className="mt-4 max-w-xl text-muted-foreground">{text}</p>}
    </div>
  );
}

export const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
