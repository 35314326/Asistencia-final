import { Home, Users, GraduationCap, BookOpen, FileText, Settings, LogOut } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";

interface AppSidebarProps {
  userRole: 'superadmin' | 'admin' | 'preceptor' | 'auditor';
  userName: string;
  onNavigate: (path: string) => void;
  onLogout: () => void;
  currentPath: string;
}

export default function AppSidebar({ userRole, userName, onNavigate, onLogout, currentPath }: AppSidebarProps) {
  const menuItems = [
    {
      title: "Inicio",
      url: "/",
      icon: Home,
      roles: ['superadmin', 'admin', 'preceptor', 'auditor']
    },
    {
      title: "Tomar Asistencia",
      url: "/attendance",
      icon: FileText,
      roles: ['preceptor', 'admin', 'superadmin']
    },
    {
      title: "Estudiantes",
      url: "/students",
      icon: Users,
      roles: ['superadmin', 'admin', 'preceptor']
    },
    {
      title: "Profesorados",
      url: "/programs",
      icon: GraduationCap,
      roles: ['superadmin', 'admin']
    },
    {
      title: "Materias",
      url: "/subjects",
      icon: BookOpen,
      roles: ['superadmin', 'admin']
    },
    {
      title: "Reportes",
      url: "/reports",
      icon: FileText,
      roles: ['superadmin', 'admin', 'auditor']
    },
    {
      title: "Usuarios",
      url: "/users",
      icon: Settings,
      roles: ['superadmin', 'admin']
    },
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(userRole));

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'superadmin': return 'Super Admin';
      case 'admin': return 'Administrador';
      case 'preceptor': return 'Preceptor';
      case 'auditor': return 'Auditor';
      default: return role;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'superadmin': return 'bg-primary text-primary-foreground';
      case 'admin': return 'bg-[hsl(var(--chart-2))] text-white';
      case 'preceptor': return 'bg-[hsl(var(--chart-3))] text-white';
      case 'auditor': return 'bg-muted text-muted-foreground';
      default: return '';
    }
  };

  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-primary-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-semibold text-sm truncate">Sistema Asistencia</h2>
            <p className="text-xs text-muted-foreground truncate">ISFD</p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menú Principal</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    onClick={() => onNavigate(item.url)}
                    isActive={currentPath === item.url}
                    data-testid={`nav-${item.url}`}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-primary font-semibold text-sm">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{userName}</p>
              <Badge className={`${getRoleColor(userRole)} text-xs mt-1`}>
                {getRoleLabel(userRole)}
              </Badge>
            </div>
          </div>
          <SidebarMenuButton onClick={onLogout} data-testid="button-logout">
            <LogOut className="w-4 h-4" />
            <span>Cerrar Sesión</span>
          </SidebarMenuButton>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
