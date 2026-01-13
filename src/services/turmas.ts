import type { Aluno } from "./alunos";

// Definição do tipo Turma
export type Turma = {
  id: number;
  disciplina_id: number;
  professor_id: number;
};

// Tipo para criação (Atribuição)
export type TurmaCreate = {
  disciplina_id: number;
  professor_id: number;
};

const API_URL = "http://localhost/api/turmas";

export async function getTurmas(): Promise<Turma[]> {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error("Erro ao buscar turmas");
  return response.json();
}

export async function createTurma(data: TurmaCreate): Promise<Turma> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Erro ao criar turma");
  return response.json();
}

// Requisito: Lista de alunos por turma
export async function getAlunosPorTurma(turmaId: number): Promise<Aluno[]> {
  const response = await fetch(`${API_URL}/${turmaId}/alunos`);
  if (!response.ok) throw new Error("Erro ao buscar alunos da turma");
  return response.json();
}
