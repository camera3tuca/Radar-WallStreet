import { createFileRoute } from "@tanstack/react-router";
import { PlansPage } from "@/components/pages/plans-page";

export const Route = createFileRoute("/_app/planos")({
  component: PlansPage,
});
