// Definição do tipo Professor conforme Entidades Web.pdf e Collection
export type Professor = {
  id: number;
  nome: string;
  sobrenome: string;
  email: string;
};

export type ProfessorCreate = Omit<Professor, "id">;

const API_URL = "http://localhost/api/professores";

export async function getProfessores(): Promise<Professor[]> {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Erro ao buscar professores");
    return response.json();
  } catch (error) {
    console.error("Erro ao buscar professores:", error);
    throw error;
  }
}

export async function createProfessor(
  data: ProfessorCreate
): Promise<Professor> {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error("Erro ao criar professor");
    return response.json();
  } catch (error) {
    console.error("Erro ao criar professor:", error);
    throw error;
  }
}
