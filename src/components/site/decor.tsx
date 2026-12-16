import type { SVGProps } from "react";

/** Line-art leaf sprig used as a quiet boho accent. */
export function LeafSprig(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 60 120"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M28 118C29 84 31 46 35 6" />
      <path d="M35 6c-7 6-10 14-8 23 7-5 10-13 8-23z" />
      <path d="M32 40C22 36 15 27 14 16c10 3 17 12 18 24z" />
      <path d="M33 40c10-2 18-9 21-20-10 1-18 9-21 20z" />
      <path d="M30 68C20 65 12 57 10 46c10 2 18 10 20 22z" />
      <path d="M31 68c10-2 18-9 22-20-11 1-19 9-22 20z" />
      <path d="M29 96C19 94 11 87 8 76c10 1 19 9 21 20z" />
      <path d="M29 96c10-2 18-10 21-21-10 2-18 10-21 21z" />
    </svg>
  );
}

export function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}
