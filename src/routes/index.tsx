import { createFileRoute, Link } from "@tanstack/react-router";
import {
  GraduationCap,
  Users,
  BookOpen,
  User,
  ArrowUpRight,
  Activity,
} from "lucide-react";

// UI Components
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// Services
import { getAlunos } from "@/services/alunos";
import { getProfessores } from "@/services/professores";
import { getCursos } from "@/services/cursos";
import { getTurmas } from "@/services/turmas";

// Loader: Busca tudo em paralelo para preencher os cards
export const Route = createFileRoute("/")({
  component: DashboardPage,
  loader: async () => {
    const [alunos, professores, cursos, turmas] = await Promise.all([
      getAlunos(),
      getProfessores(),
      getCursos(),
      getTurmas(),
    ]);
    return {
      totalAlunos: alunos.length,
      totalProfessores: professores.length,
      totalCursos: cursos.length,
      totalTurmas: turmas.length,
    };
  },
});

function DashboardPage() {
  const { totalAlunos, totalProfessores, totalCursos, totalTurmas } =
    Route.useLoaderData();

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">
          Visão geral do sistema acadêmico e métricas principais.
        </p>
      </div>

      {/* Grid de Cards de Estatísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Card Alunos */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total de Alunos
            </CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAlunos}</div>
            <p className="text-xs text-muted-foreground">
              Alunos matriculados no sistema
            </p>
          </CardContent>
        </Card>

        {/* Card Professores */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Corpo Docente</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProfessores}</div>
            <p className="text-xs text-muted-foreground">Professores ativos</p>
          </CardContent>
        </Card>

        {/* Card Cursos */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Cursos Ofertados
            </CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCursos}</div>
            <p className="text-xs text-muted-foreground">
              Graduações disponíveis
            </p>
          </CardContent>
        </Card>

        {/* Card Turmas */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Turmas Ativas</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTurmas}</div>
            <p className="text-xs text-muted-foreground">
              Turmas com disciplinas vinculadas
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Área de Informações e Ações Rápidas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Bloco Maior: Informações Textuais */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Bem-vindo ao Sistema Acadêmico</CardTitle>
            <CardDescription>
              Resumo das operações recentes e status do sistema.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-sm text-muted-foreground">
              <p>
                Este painel centraliza todas as operações administrativas da
                universidade. Utilize o menu lateral para navegar entre os
                módulos de gestão.
              </p>
              <div className="flex items-start gap-4 p-4 border rounded-md bg-slate-50 dark:bg-slate-900">
                <Activity className="h-5 w-5 mt-0.5 text-blue-500" />
                <div>
                  <h4 className="font-semibold text-foreground">
                    Status do Sistema
                  </h4>
                  <p>
                    Todas as integrações com a API Laravel estão operacionais. O
                    banco de dados está sincronizado e as matrículas estão
                    abertas para o semestre atual.
                  </p>
                </div>
              </div>
              <p>
                Para iniciar um novo ciclo letivo, certifique-se de que todos os
                professores já foram alocados em suas respectivas turmas e que
                as disciplinas foram cadastradas corretamente.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Bloco Menor: Ações Rápidas */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Acesso Rápido</CardTitle>
            <CardDescription>
              Atalhos para as funções mais utilizadas.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Button
              asChild
              variant="outline"
              className="w-full justify-between"
            >
              <Link to="/alunos">
                Cadastrar Novo Aluno <ArrowUpRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="w-full justify-between"
            >
              <Link to="/turmas">
                Realizar Matrícula <ArrowUpRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="w-full justify-between"
            >
              <Link to="/turmas">
                Gerenciar Turmas <ArrowUpRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
