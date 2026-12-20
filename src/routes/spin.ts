import { createFileRoute } from "@tanstack/react-router";

import page from "@/content/spin.html?raw";

// The booth prize wheel is one self-contained page. Staff settings show at /spin?staff.
export const Route = createFileRoute("/spin")({
  server: {
    handlers: {
      GET: () => new Response(page, { headers: { "content-type": "text/html; charset=utf-8" } }),
    },
  },
});
