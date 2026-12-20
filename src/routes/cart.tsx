import { createFileRoute, redirect } from "@tanstack/react-router";

// Old demo address kept working.
export const Route = createFileRoute("/cart")({
  beforeLoad: () => {
    throw redirect({ href: "/checkout", statusCode: 301 });
  },
});
