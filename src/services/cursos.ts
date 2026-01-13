// Definição do tipo Curso conforme Entidades Web.pdf
export type Curso = {
  id: number;
  nome: string;
};

// Tipo para criação (apenas o nome é necessário no body do POST)
export type CursoCreate = {
  nome: string;
};

const API_URL = "http://localhost/api/cursos";

export async function getCursos(): Promise<Curso[]> {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error("Erro ao buscar cursos");
  return response.json();
}

export async function createCurso(data: CursoCreate): Promise<Curso> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) throw new Error("Erro ao criar curso");
  return response.json();
}
