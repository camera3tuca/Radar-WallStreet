import { createFileRoute } from "@tanstack/react-router";
import { AtivosPage } from "@/components/pages/ativos-page";

export const Route = createFileRoute("/_app/ativos")({
  component: AtivosPage,
});
