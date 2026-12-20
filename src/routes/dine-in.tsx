import { createFileRoute, redirect } from "@tanstack/react-router";

// Old demo address kept working.
export const Route = createFileRoute("/dine-in")({
  beforeLoad: () => {
    throw redirect({ href: "/menu", statusCode: 301 });
  },
});
