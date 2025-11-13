import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, MoreVertical, Upload, Trash2, Edit } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Student {
  id: string;
  name: string;
  dni: string;
  photo?: string;
  profesorado: string;
  year: string;
  division: string;
  status: 'activo' | 'abandono' | 'egresado';
}

interface StudentManagementProps {
  students: Student[];
  onAddStudent: () => void;
  onEditStudent: (id: string) => void;
  onDeleteStudent: (id: string) => void;
}

export default function StudentManagement({ students, onAddStudent, onEditStudent, onDeleteStudent }: StudentManagementProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.dni.includes(searchTerm)
  );

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getStatusColor = (status: Student['status']) => {
    switch (status) {
      case 'activo': return 'bg-[hsl(var(--swipe-present))] text-white';
      case 'abandono': return 'bg-[hsl(var(--swipe-absent))] text-white';
      case 'egresado': return 'bg-primary text-primary-foreground';
    }
  };

  const getStatusLabel = (status: Student['status']) => {
    switch (status) {
      case 'activo': return 'Activo';
      case 'abandono': return 'Abandonó';
      case 'egresado': return 'Egresado';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre o DNI..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
            data-testid="input-search-students"
          />
        </div>
        <Button onClick={onAddStudent} data-testid="button-add-student">
          <Plus className="w-4 h-4 mr-2" />
          Agregar Estudiante
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStudents.map((student) => (
          <Card key={student.id} data-testid={`card-student-${student.id}`}>
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-3">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <Avatar>
                  <AvatarImage src={student.photo} alt={student.name} />
                  <AvatarFallback>{getInitials(student.name)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-base truncate" data-testid={`text-student-name-${student.id}`}>
                    {student.name}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">DNI: {student.dni}</p>
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" data-testid={`button-menu-${student.id}`}>
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onEditStudent(student.id)}>
                    <Edit className="w-4 h-4 mr-2" />
                    Editar
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onDeleteStudent(student.id)} className="text-destructive">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Dar de baja
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-sm">
                <span className="text-muted-foreground">Profesorado: </span>
                <span className="font-medium">{student.profesorado}</span>
              </div>
              <div className="text-sm">
                <span className="text-muted-foreground">Año y División: </span>
                <span className="font-medium">{student.year}° {student.division}</span>
              </div>
              <Badge className={getStatusColor(student.status)}>
                {getStatusLabel(student.status)}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredStudents.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="font-semibold mb-2">No se encontraron estudiantes</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {searchTerm ? 'Intenta con otro término de búsqueda' : 'Comienza agregando estudiantes al sistema'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
