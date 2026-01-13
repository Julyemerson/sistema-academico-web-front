// Definição do tipo Aluno conforme seu PDF e Postman
export type Aluno = {
  id: number;
  nome: string;
  sobrenome: string;
  matricula: string;
  data_nascimento: string; // Formato YYYY-MM-DD
  curso_id: number;
};

// Tipo para criação (sem ID)
export type AlunoCreate = Omit<Aluno, "id">;

const API_URL = "http://localhost/api/alunos"; // URL baseada na sua collection

export async function getAlunos(): Promise<Aluno[]> {
  // Se o backend ainda não estiver rodando, descomente a linha abaixo para testar com dados falsos:
  // return Promise.resolve([{ id: 1, nome: "Natta", sobrenome: "Fortio", matricula: "202401", data_nascimento: "2000-05-20", curso_id: 1 }])

  const response = await fetch(API_URL);
  if (!response.ok) throw new Error("Erro ao buscar alunos");
  return response.json();
}

export async function createAluno(aluno: AlunoCreate): Promise<Aluno> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(aluno),
  });

  if (!response.ok) throw new Error("Erro ao criar aluno");
  return response.json();
}
