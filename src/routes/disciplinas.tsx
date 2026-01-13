import { useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Library } from "lucide-react";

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
// Importamos o Select
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Services
import { getDisciplinas, createDisciplina } from "@/services/disciplinas";
import { getCursos } from "@/services/cursos"; // Importamos o serviço de cursos

// 1. Loader Turbinado: Busca Disciplinas E Cursos ao mesmo tempo
export const Route = createFileRoute("/disciplinas")({
  component: DisciplinasPage,
  loader: async () => {
    const [disciplinas, cursos] = await Promise.all([
      getDisciplinas(),
      getCursos(),
    ]);
    return { disciplinas, cursos };
  },
});

// 2. Schema ajustado para Select (String)
const formSchema = z.object({
  nome: z.string().min(2, "O nome da disciplina é obrigatório"),
  // Validamos como string para não quebrar o componente visual
  curso_id: z.string("Selecione um curso").min(1, "Selecione um curso"),
});

type FormValues = z.infer<typeof formSchema>;

function DisciplinasPage() {
  // Recebemos ambas as listas do loader
  const { disciplinas, cursos } = Route.useLoaderData();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nome: "",
      curso_id: "", // Valor inicial vazio para o placeholder aparecer
    },
  });

  async function onSubmit(values: FormValues) {
    try {
      // 3. Conversão final: Transformamos em número para a API
      await createDisciplina({
        nome: values.nome,
        curso_id: Number(values.curso_id),
      });

      setOpen(false);
      form.reset();
      router.invalidate();
    } catch (error) {
      console.error("Erro ao salvar:", error);
      alert("Erro ao criar disciplina.");
    }
  }

  // Helper para mostrar o NOME do curso na tabela em vez do ID
  const getNomeCurso = (id: number) =>
    cursos.find((c) => c.id === id)?.nome || `ID: ${id}`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Library className="h-8 w-8" /> Disciplinas
          </h2>
          <p className="text-muted-foreground">
            Gerencie as matérias ofertadas nos cursos.
          </p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Nova Disciplina
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Cadastrar Nova Disciplina</DialogTitle>
              <DialogDescription>
                Informe o nome da matéria e selecione o curso.
              </DialogDescription>
            </DialogHeader>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={form.control}
                  name="nome"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome da Disciplina</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Ex: Desenvolvimento Web"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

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
                            <SelectValue placeholder="Selecione um curso..." />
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
                  Salvar Disciplina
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
              <TableHead className="w-[100px]">ID</TableHead>
              <TableHead>Nome</TableHead>
              <TableHead>Curso</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {disciplinas.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={3}
                  className="text-center h-24 text-muted-foreground"
                >
                  Nenhuma disciplina cadastrada.
                </TableCell>
              </TableRow>
            ) : (
              disciplinas.map((disciplina) => (
                <TableRow key={disciplina.id}>
                  <TableCell className="font-medium">{disciplina.id}</TableCell>
                  <TableCell>{disciplina.nome}</TableCell>
                  {/* Exibimos o nome do curso cruzando os dados */}
                  <TableCell>{getNomeCurso(disciplina.curso_id)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
