import { LeafSprig } from "@/components/site/decor";
import { cn } from "@/lib/utils";

type ArchPhotoProps = {
  /** Photo URL. When missing, a labelled placeholder is shown instead. */
  photo: string | undefined;
  alt: string;
  /** What the missing photo will show, e.g. "Planter". */
  placeholderLabel?: string;
  /** Text on the placeholder. Defaults to "Coming soon". */
  placeholderText?: string;
  /** Load straight away (only for the first image a visitor sees). */
  priority?: boolean;
  /** "dome" is a gentler arch for wide photos. */
  shape?: "arch" | "dome";
  className?: string;
  /** Extra classes on the <img>, e.g. hover zoom or swing. */
  imgClassName?: string;
};

/** An arch-shaped photo frame. Set the size/aspect with `className`. */
export function ArchPhoto({
  photo,
  alt,
  placeholderLabel,
  placeholderText = "Coming soon",
  priority = false,
  shape = "arch",
  className,
  imgClassName,
}: ArchPhotoProps) {
  const rounded = shape === "dome" ? "rounded-t-[50%_24%]" : "rounded-t-full";

  if (photo) {
    return (
      <div className={cn("overflow-hidden bg-sand", rounded, className)}>
        <img
          src={photo}
          alt={alt}
          width={720}
          height={900}
          {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
          className={cn("size-full object-cover", imgClassName)}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-1.5 border border-dashed border-foreground/25 bg-sand/70 px-3 pt-6 text-center",
        rounded,
        className,
      )}
    >
      <LeafSprig className="h-8 w-4 text-foreground/40" />
      {placeholderLabel && (
        <span className="text-xs font-medium leading-tight text-foreground/70">
          {placeholderLabel}
        </span>
      )}
      <span className="text-[0.65rem] uppercase leading-tight tracking-[0.14em] text-muted-foreground">
        {placeholderText}
      </span>
    </div>
  );
}
