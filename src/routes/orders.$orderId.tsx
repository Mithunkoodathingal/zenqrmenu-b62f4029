import { createFileRoute, redirect } from "@tanstack/react-router";

// Old demo address kept working.
export const Route = createFileRoute("/orders/$orderId")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/track/$orderId", params: { orderId: params.orderId }, statusCode: 301 });
  },
});
