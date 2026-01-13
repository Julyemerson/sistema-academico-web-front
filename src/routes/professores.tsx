import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/professores")({
  component: ProfessoresPage,
});

function ProfessoresPage() {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold tracking-tight">
        Gerenciar Professores
      </h2>
      <p className="text-muted-foreground">Lista de professores cadastrados.</p>
    </div>
  );
}
