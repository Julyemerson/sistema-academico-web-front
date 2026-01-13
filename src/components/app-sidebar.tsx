import {
  GraduationCap, // Para Alunos
  User, // Para Professores
  BookOpen, // Para Cursos
  Library, // Para Disciplinas
  LayoutDashboard,
  Users,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Link } from "@tanstack/react-router";

// Definição dos itens do menu baseados no seu pedido
const items = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Alunos",
    url: "/alunos",
    icon: GraduationCap,
  },
  {
    title: "Professores",
    url: "/professores",
    icon: User,
  },
  {
    title: "Cursos",
    url: "/cursos",
    icon: BookOpen,
  },
  {
    title: "Disciplinas",
    url: "/disciplinas",
    icon: Library,
  },
  {
    title: "Turmas",
    url: "/turmas",
    icon: Users,
  },
];

export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Gestão Acadêmica</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link
                      to={item.url}
                      activeProps={{
                        className:
                          "font-bold bg-sidebar-accent text-sidebar-accent-foreground",
                      }}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
