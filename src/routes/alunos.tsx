import { useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";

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

// Services
import { getAlunos, createAluno } from "@/services/alunos";

// 1. Configuração da Rota com Loader (Busca dados ao entrar na página)
export const Route = createFileRoute("/alunos")({
  component: AlunosPage,
  loader: () => getAlunos(),
});

// Schema de validação do formulário
const formSchema = z.object({
  nome: z.string().min(2, "Nome é obrigatório"),
  sobrenome: z.string().min(2, "Sobrenome é obrigatório"),
  matricula: z.string().min(1, "Matrícula é obrigatória"),
  data_nascimento: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use o formato YYYY-MM-DD"),
  curso_id: z.coerce.number().min(1, "ID do curso é obrigatório"),
});

function AlunosPage() {
  const alunos = Route.useLoaderData(); // Dados vindos do loader
  const router = useRouter(); // Para recarregar a página após salvar
  const [open, setOpen] = useState(false); // Controle do Dialog

  // Configuração do formulário
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nome: "",
      sobrenome: "",
      matricula: "",
      data_nascimento: "",
      curso_id: 0, // Inicia como 0 (número)
    },
  });
  // Função de submit
  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      await createAluno(values);
      setOpen(false); // Fecha o modal
      form.reset(); // Limpa o formulário
      router.invalidate(); // Recarrega os dados da tabela automaticamente
    } catch (error) {
      console.error("Erro ao salvar:", error);
      alert("Erro ao salvar aluno. Verifique o console.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Alunos</h2>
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

                <FormField
                  control={form.control}
                  name="curso_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ID do Curso</FormLabel>
                      <FormControl>
                        {/* Input numérico simples por enquanto */}
                        <Input
                          type="number"
                          placeholder="1"
                          {...field}
                          value={field.value as number}
                          onChange={(e) =>
                            field.onChange(Number(e.target.value))
                          }
                        />
                      </FormControl>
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

      {/* Tabela de Listagem */}
      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Matrícula</TableHead>
              <TableHead>Nome</TableHead>
              <TableHead>Sobrenome</TableHead>
              <TableHead>Data Nasc.</TableHead>
              <TableHead>Curso (ID)</TableHead>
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
                  <TableCell>{aluno.curso_id}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
