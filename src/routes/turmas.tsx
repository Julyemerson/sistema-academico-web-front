import { useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Users, Search, Trash2, UserPlus } from "lucide-react";

// UI Components
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

// Services
import { getTurmas, createTurma, getAlunosPorTurma } from "@/services/turmas";
import { getProfessores } from "@/services/professores";
import { getDisciplinas } from "@/services/disciplinas";
import { getAlunos } from "@/services/alunos"; // Importamos getAlunos
import { createMatricula, deleteMatricula } from "@/services/matriculas"; // Importamos serviços de matrícula
import type { Aluno } from "@/services/alunos";
import type { Turma } from "@/services/turmas";

type AlunoMatriculado = Aluno & {
  matricula_id?: number; // O backend precisa retornar isso para o DELETE funcionar
};

// 1. Loader: Busca Turmas, Profs, Disciplinas E AGORA TODOS OS ALUNOS
export const Route = createFileRoute("/turmas")({
  component: TurmasPage,
  loader: async () => {
    const [turmas, professores, disciplinas, alunos] = await Promise.all([
      getTurmas(),
      getProfessores(),
      getDisciplinas(),
      getAlunos(),
    ]);
    return { turmas, professores, disciplinas, alunos };
  },
});

// Schema para Criar Turma
const turmaSchema = z.object({
  disciplina_id: z.string("Selecione uma disciplina").min(1),
  professor_id: z.string("Selecione um professor").min(1),
});

// Novo Schema para Realizar Matrícula
const matriculaSchema = z.object({
  aluno_id: z.string("Selecione um aluno").min(1),
});

function TurmasPage() {
  const {
    turmas,
    professores,
    disciplinas,
    alunos: todosAlunos,
  } = Route.useLoaderData();
  const router = useRouter();

  const [openCreate, setOpenCreate] = useState(false);
  const [openAlunos, setOpenAlunos] = useState(false);

  // Estado dos alunos da turma específica
  const [alunosDaTurma, setAlunosDaTurma] = useState<AlunoMatriculado[]>([]);
  const [turmaSelecionada, setTurmaSelecionada] = useState<Turma | null>(null);
  const [loadingAlunos, setLoadingAlunos] = useState(false);

  // Form de Criação de Turma
  const formTurma = useForm({
    resolver: zodResolver(turmaSchema),
    defaultValues: { disciplina_id: "", professor_id: "" },
  });

  // Form de Matrícula (dentro do modal)
  const formMatricula = useForm({
    resolver: zodResolver(matriculaSchema),
    defaultValues: { aluno_id: "" },
  });

  // Submit Turma
  async function onSubmitTurma(values: z.infer<typeof turmaSchema>) {
    try {
      await createTurma({
        disciplina_id: Number(values.disciplina_id),
        professor_id: Number(values.professor_id),
      });
      setOpenCreate(false);
      formTurma.reset();
      router.invalidate();
    } catch (error) {
      console.error(error);
      alert("Erro ao criar turma.");
    }
  }

  // --- LÓGICA DE MATRÍCULAS ---

  // Carregar alunos da turma
  async function carregarAlunosDaTurma(turma: Turma) {
    setLoadingAlunos(true);
    try {
      const dados = await getAlunosPorTurma(turma.id);
      setAlunosDaTurma(dados);
    } catch (error) {
      console.error(error);
      alert("Erro ao carregar alunos.");
    } finally {
      setLoadingAlunos(false);
    }
  }

  async function handleVerAlunos(turma: Turma) {
    setTurmaSelecionada(turma);
    setOpenAlunos(true);
    setAlunosDaTurma([]);
    await carregarAlunosDaTurma(turma);
  }

  // Submit Matrícula (Adicionar aluno à turma)
  async function onSubmitMatricula(values: z.infer<typeof matriculaSchema>) {
    if (!turmaSelecionada) return;

    try {
      await createMatricula({
        turma_id: turmaSelecionada.id,
        aluno_id: Number(values.aluno_id),
      });

      // Feedback e atualização
      alert("Matrícula realizada com sucesso!");
      formMatricula.reset(); // Limpa o select
      await carregarAlunosDaTurma(turmaSelecionada); // Recarrega a lista sem fechar o modal
    } catch (error) {
      console.error(error);
      alert("Erro ao realizar matrícula.");
    }
  }

  // Cancelar Matrícula (Remover aluno)
  async function handleCancelarMatricula(matriculaId?: number) {
    if (!matriculaId) {
      alert(
        "ID da matrícula não encontrado. Verifique se o backend retorna o 'matricula_id'."
      );
      return;
    }

    if (!confirm("Tem certeza que deseja cancelar esta matrícula?")) return;

    try {
      await deleteMatricula(matriculaId);
      if (turmaSelecionada) {
        await carregarAlunosDaTurma(turmaSelecionada); // Atualiza a lista
      }
    } catch (error) {
      console.error(error);
      alert("Erro ao cancelar matrícula.");
    }
  }

  // Helpers de nome
  const getNomeDisciplina = (id: number) =>
    disciplinas.find((d) => d.id === id)?.nome || `ID: ${id}`;
  const getNomeProfessor = (id: number) => {
    const p = professores.find((x) => x.id === id);
    return p ? `${p.nome} ${p.sobrenome}` : `ID: ${id}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Users className="h-8 w-8" /> Turmas
          </h2>
          <p className="text-muted-foreground">Gerencie turmas e matrículas.</p>
        </div>

        {/* MODAL CRIAR TURMA */}
        <Dialog open={openCreate} onOpenChange={setOpenCreate}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Nova Turma
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Atribuir Turma</DialogTitle>
              <DialogDescription>
                Selecione disciplina e professor.
              </DialogDescription>
            </DialogHeader>
            <Form {...formTurma}>
              <form
                onSubmit={formTurma.handleSubmit(onSubmitTurma)}
                className="space-y-4"
              >
                <FormField
                  control={formTurma.control}
                  name="disciplina_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Disciplina</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Selecione..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {disciplinas.map((d) => (
                            <SelectItem key={d.id} value={d.id.toString()}>
                              {d.nome}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={formTurma.control}
                  name="professor_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Professor</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Selecione..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {professores.map((p) => (
                            <SelectItem key={p.id} value={p.id.toString()}>
                              {p.nome} {p.sobrenome}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full">
                  Salvar Turma
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* TABELA DE TURMAS */}
      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Disciplina</TableHead>
              <TableHead>Professor</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {turmas.map((turma) => (
              <TableRow key={turma.id}>
                <TableCell>{turma.id}</TableCell>
                <TableCell>{getNomeDisciplina(turma.disciplina_id)}</TableCell>
                <TableCell>{getNomeProfessor(turma.professor_id)}</TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleVerAlunos(turma)}
                  >
                    <Search className="h-4 w-4 mr-2" /> Gerenciar Alunos
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* --- MODAL DE GERENCIAMENTO DE ALUNOS (MATRÍCULAS) --- */}
      <Dialog open={openAlunos} onOpenChange={setOpenAlunos}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              Gerenciar Alunos - Turma #{turmaSelecionada?.id}
            </DialogTitle>
            <DialogDescription>
              {turmaSelecionada &&
                getNomeDisciplina(turmaSelecionada.disciplina_id)}
            </DialogDescription>
          </DialogHeader>

          {/* ÁREA DE NOVA MATRÍCULA */}
          <div className="bg-slate-50 p-4 rounded-md border">
            <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <UserPlus className="h-4 w-4" /> Realizar Nova Matrícula
            </h4>
            <Form {...formMatricula}>
              <form
                onSubmit={formMatricula.handleSubmit(onSubmitMatricula)}
                className="flex gap-2 items-end"
              >
                <FormField
                  control={formMatricula.control}
                  name="aluno_id"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="bg-white">
                            <SelectValue placeholder="Selecione um aluno para matricular..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {todosAlunos.map((aluno) => (
                            <SelectItem
                              key={aluno.id}
                              value={aluno.id.toString()}
                            >
                              {aluno.matricula} - {aluno.nome} {aluno.sobrenome}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                <Button type="submit">Matricular</Button>
              </form>
            </Form>
          </div>

          <Separator className="my-2" />

          {/* LISTA DE ALUNOS MATRICULADOS */}
          <div className="border rounded-md max-h-[40vh] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Matrícula</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingAlunos ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center h-16">
                      Carregando...
                    </TableCell>
                  </TableRow>
                ) : alunosDaTurma.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="text-center h-16 text-muted-foreground"
                    >
                      Nenhum aluno matriculado.
                    </TableCell>
                  </TableRow>
                ) : (
                  alunosDaTurma.map((aluno) => (
                    <TableRow key={aluno.id}>
                      <TableCell className="font-medium">
                        {aluno.matricula}
                      </TableCell>
                      <TableCell>
                        {aluno.nome} {aluno.sobrenome}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="destructive"
                          size="icon"
                          className="h-8 w-8"
                          title="Cancelar Matrícula"
                          // Assume que o backend retorna 'matricula_id' ou usamos o ID se o objeto for a própria matricula
                          onClick={() =>
                            handleCancelarMatricula(aluno.matricula_id)
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
