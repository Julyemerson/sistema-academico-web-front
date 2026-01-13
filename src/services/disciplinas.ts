export type Disciplina = {
  id: number;
  nome: string;
  curso_id: number;
};

export type DisciplinaCreate = {
  nome: string;
  curso_id: number;
};

const API_URL = "http://localhost/api/disciplinas";

export async function getDisciplinas(): Promise<Disciplina[]> {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error("Erro ao buscar disciplinas");
  return response.json();
}

export async function createDisciplina(
  data: DisciplinaCreate
): Promise<Disciplina> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) throw new Error("Erro ao criar disciplina");
  return response.json();
}
