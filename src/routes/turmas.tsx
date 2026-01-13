import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/turmas")({
  component: TurmasPage,
});

function TurmasPage() {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold tracking-tight">Gerenciar Turmas</h2>
      <p className="text-muted-foreground">
        Lista de turmas cadastradas.
        {/* Futuramente aqui entrará a tabela com campos: nome, matricula, curso_id [cite: 28, 29, 32] */}
      </p>
    </div>
  );
}
