import { SidebarProvider } from "@/components/ui/sidebar";
import AppSidebar from '../AppSidebar';
import { useState } from 'react';

export default function AppSidebarExample() {
  const [currentPath, setCurrentPath] = useState('/');

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar
          userRole="preceptor"
          userName="Juan Pérez"
          onNavigate={(path) => {
            console.log('Navigate to:', path);
            setCurrentPath(path);
          }}
          onLogout={() => console.log('Logout')}
          currentPath={currentPath}
        />
        <main className="flex-1 overflow-auto">
          <div className="p-8">
            <h1 className="text-2xl font-bold">Contenido Principal</h1>
            <p className="text-muted-foreground mt-2">Ruta actual: {currentPath}</p>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
