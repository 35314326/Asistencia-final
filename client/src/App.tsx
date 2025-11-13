import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AuthProvider, useAuth } from "@/lib/auth";
import AppSidebar from "@/components/AppSidebar";
import ThemeToggle from "@/components/ThemeToggle";
import OfflineIndicator from "@/components/OfflineIndicator";
import LoginForm from "@/components/LoginForm";
import AttendancePage from "@/pages/AttendancePage";
import ProgramasPage from "@/pages/ProgramasPage";
import MateriasPage from "@/pages/MateriasPage";
import EstudiantesPage from "@/pages/EstudiantesPage";
import ReportesPage from "@/pages/ReportesPage";
import UsuariosPage from "@/pages/UsuariosPage";
import NotFound from "@/pages/not-found";
import { Card, CardContent } from "@/components/ui/card";
import { Users, FileText, GraduationCap, BookOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";

function HomePage() {
  const { data: estudiantes = [] } = useQuery<any[]>({
    queryKey: ["/api/estudiantes"],
  });

  const { data: programas = [] } = useQuery<any[]>({
    queryKey: ["/api/programas"],
  });

  const { data: materias = [] } = useQuery<any[]>({
    queryKey: ["/api/materias"],
  });

  const { data: asistencias = [] } = useQuery<any[]>({
    queryKey: ["/api/asistencia"],
  });

  const today = new Date().toISOString().split('T')[0];
  const asistenciasHoy = asistencias.filter((a: any) => {
    if (!a.fecha) return false;
    const fechaStr = typeof a.fecha === 'string' ? a.fecha : new Date(a.fecha).toISOString();
    return fechaStr.startsWith(today);
  }).length;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Panel de Inicio</h1>
        <p className="text-muted-foreground mt-2">
          Bienvenido al Sistema de Asistencia - ISFD
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between gap-1 mb-2">
              <div className="text-sm font-medium text-muted-foreground">Estudiantes</div>
              <Users className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="text-3xl font-bold">{estudiantes.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Total activos</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between gap-1 mb-2">
              <div className="text-sm font-medium text-muted-foreground">Asistencias Hoy</div>
              <FileText className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="text-3xl font-bold">{asistenciasHoy}</div>
            <p className="text-xs text-muted-foreground mt-1">Registros del día</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between gap-1 mb-2">
              <div className="text-sm font-medium text-muted-foreground">Profesorados</div>
              <GraduationCap className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="text-3xl font-bold">{programas.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Activos</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between gap-1 mb-2">
              <div className="text-sm font-medium text-muted-foreground">Materias</div>
              <BookOpen className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="text-3xl font-bold">{materias.length}</div>
            <p className="text-xs text-muted-foreground mt-1">En total</p>
          </CardContent>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Accesos Rápidos</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="hover-elevate active-elevate-2 cursor-pointer">
            <CardContent className="pt-6">
              <FileText className="w-8 h-8 text-primary mb-3" />
              <h3 className="font-semibold mb-1">Tomar Asistencia</h3>
              <p className="text-sm text-muted-foreground">
                Registrar la asistencia de estudiantes
              </p>
            </CardContent>
          </Card>
          <Card className="hover-elevate active-elevate-2 cursor-pointer">
            <CardContent className="pt-6">
              <Users className="w-8 h-8 text-primary mb-3" />
              <h3 className="font-semibold mb-1">Gestionar Estudiantes</h3>
              <p className="text-sm text-muted-foreground">
                Agregar, editar o dar de baja estudiantes
              </p>
            </CardContent>
          </Card>
        </div>
      </Card>
    </div>
  );
}


function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/attendance" component={AttendancePage} />
      <Route path="/students" component={EstudiantesPage} />
      <Route path="/programs" component={ProgramasPage} />
      <Route path="/subjects" component={MateriasPage} />
      <Route path="/reports" component={ReportesPage} />
      <Route path="/users" component={UsuariosPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const { user, login, logout, isLoading } = useAuth();
  const [location, setLocation] = useLocation();
  const { toast } = useToast();

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  const handleLogin = async (username: string, password: string) => {
    try {
      await login(username, password);
      toast({
        title: "Inicio de sesión exitoso",
        description: `Bienvenido ${username}`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error de autenticación",
        description: error.message || "Credenciales inválidas",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginForm onLogin={handleLogin} />;
  }

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar
          userRole={user.role}
          userName={user.nombre}
          onNavigate={setLocation}
          onLogout={logout}
          currentPath={location}
        />
        <div className="flex flex-col flex-1">
          <header className="flex items-center justify-between p-4 border-b">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto">
            <OfflineIndicator />
            <Router />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <AppContent />
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
