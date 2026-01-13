// Payload para criar uma matrícula
export type MatriculaCreate = {
  aluno_id: number;
  turma_id: number;
};

const API_URL = "http://localhost/api/matriculas";

export async function createMatricula(data: MatriculaCreate): Promise<any> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) throw new Error("Erro ao realizar matrícula");
  return response.json();
}

export async function deleteMatricula(matriculaId: number): Promise<void> {
  const response = await fetch(`${API_URL}/${matriculaId}`, {
    method: "DELETE",
  });

  if (!response.ok) throw new Error("Erro ao cancelar matrícula");
}
