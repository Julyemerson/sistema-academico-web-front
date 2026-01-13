import { useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, GraduationCap } from "lucide-react";

// UI Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
// Importação do Select
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Services
import { getAlunos, createAluno } from "@/services/alunos";
import { getCursos } from "@/services/cursos"; // Importamos o serviço de cursos

// 1. Loader: Carrega Alunos E Cursos
export const Route = createFileRoute("/alunos")({
  component: AlunosPage,
  loader: async () => {
    const [alunos, cursos] = await Promise.all([getAlunos(), getCursos()]);
    return { alunos, cursos };
  },
});

// Schema atualizado: curso_id agora é tratado como string no formulário
const formSchema = z.object({
  nome: z.string().min(2, "Nome é obrigatório"),
  sobrenome: z.string().min(2, "Sobrenome é obrigatório"),
  matricula: z.string().min(1, "Matrícula é obrigatória"),
  data_nascimento: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use o formato YYYY-MM-DD"),
  curso_id: z.string("Selecione um curso").min(1),
});

type FormValues = z.infer<typeof formSchema>;

function AlunosPage() {
  // Desestruturamos os dados do loader
  const { alunos, cursos } = Route.useLoaderData();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nome: "",
      sobrenome: "",
      matricula: "",
      data_nascimento: "",
      curso_id: "", // Valor inicial vazio para o placeholder funcionar
    },
  });

  async function onSubmit(values: FormValues) {
    try {
      // Conversão final: String -> Number para a API
      await createAluno({
        ...values,
        curso_id: Number(values.curso_id),
      });
      setOpen(false);
      form.reset();
      router.invalidate();
    } catch (error) {
      console.error("Erro ao salvar:", error);
      alert("Erro ao salvar aluno.");
    }
  }

  // Helper para mostrar o nome do curso na tabela
  const getNomeCurso = (id: number) =>
    cursos.find((c) => c.id === id)?.nome || `ID: ${id}`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <GraduationCap className="h-8 w-8" /> Alunos
          </h2>
          <p className="text-muted-foreground">
            Gerencie a listagem e matrícula dos alunos.
          </p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Novo Aluno
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Cadastrar Novo Aluno</DialogTitle>
            </DialogHeader>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="nome"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex: Natta" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="sobrenome"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Sobrenome</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex: Fortio" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="matricula"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Matrícula</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex: 202401" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="data_nascimento"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Data Nasc.</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* --- CAMPO SELECT DE CURSO --- */}
                <FormField
                  control={form.control}
                  name="curso_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Curso</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Selecione o curso..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {cursos.map((curso) => (
                            <SelectItem
                              key={curso.id}
                              value={curso.id.toString()}
                            >
                              {curso.nome}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full">
                  Salvar Aluno
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Matrícula</TableHead>
              <TableHead>Nome</TableHead>
              <TableHead>Sobrenome</TableHead>
              <TableHead>Data Nasc.</TableHead>
              <TableHead>Curso</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {alunos.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center h-24 text-muted-foreground"
                >
                  Nenhum aluno cadastrado.
                </TableCell>
              </TableRow>
            ) : (
              alunos.map((aluno) => (
                <TableRow key={aluno.id}>
                  <TableCell className="font-medium">
                    {aluno.matricula}
                  </TableCell>
                  <TableCell>{aluno.nome}</TableCell>
                  <TableCell>{aluno.sobrenome}</TableCell>
                  <TableCell>
                    {new Date(aluno.data_nascimento).toLocaleDateString(
                      "pt-BR"
                    )}
                  </TableCell>
                  {/* Exibe o nome do curso em vez do ID */}
                  <TableCell>{getNomeCurso(aluno.curso_id)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
