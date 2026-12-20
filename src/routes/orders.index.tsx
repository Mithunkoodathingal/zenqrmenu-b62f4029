import { createFileRoute, redirect } from "@tanstack/react-router";

// Old demo address kept working.
export const Route = createFileRoute("/orders/")({
  beforeLoad: () => {
    throw redirect({ href: "/account", statusCode: 301 });
  },
});
