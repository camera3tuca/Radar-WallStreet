import { createFileRoute } from "@tanstack/react-router";
import { StepsPage } from "@/components/pages/steps-page";

export const Route = createFileRoute("/_app/como-funciona")({
  component: StepsPage,
});
