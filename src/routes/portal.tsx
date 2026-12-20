import { createFileRoute, redirect } from "@tanstack/react-router";

// Old demo address kept working.
export const Route = createFileRoute("/portal")({
  beforeLoad: () => {
    throw redirect({ href: "/dashboard", statusCode: 301 });
  },
});
