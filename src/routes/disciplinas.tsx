import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/disciplinas")({
  component: DisciplinasPage,
});

function DisciplinasPage() {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold tracking-tight">
        Gerenciar Disciplinas
      </h2>
      <p className="text-muted-foreground">
        Lista de disciplinas cadastradas.
        {/* Futuramente aqui entrará a tabela com campos: nome, matricula, curso_id [cite: 28, 29, 32] */}
      </p>
    </div>
  );
}
