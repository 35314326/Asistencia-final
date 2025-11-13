import { Calendar, GraduationCap, Hash, Users, BookOpen } from "lucide-react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useQuery } from "@tanstack/react-query";

interface AttendanceFiltersProps {
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  selectedProfessorado: string;
  onProfessoradoChange: (value: string) => void;
  selectedYear: string;
  onYearChange: (value: string) => void;
  selectedDivision: string;
  onDivisionChange: (value: string) => void;
  selectedMateria: string;
  onMateriaChange: (value: string) => void;
  onStartAttendance: () => void;
}

interface Programa {
  id: string;
  nombre: string;
}

interface Materia {
  id: string;
  nombre: string;
  programaId: string;
  anio: number;
}

export default function AttendanceFilters({
  selectedDate,
  onDateChange,
  selectedProfessorado,
  onProfessoradoChange,
  selectedYear,
  onYearChange,
  selectedDivision,
  onDivisionChange,
  selectedMateria,
  onMateriaChange,
  onStartAttendance
}: AttendanceFiltersProps) {
  const { data: programas = [] } = useQuery<Programa[]>({
    queryKey: ["/api/programas"],
  });

  const { data: materias = [] } = useQuery<Materia[]>({
    queryKey: selectedProfessorado && selectedYear 
      ? [`/api/materias?programaId=${selectedProfessorado}&anio=${selectedYear}`]
      : ["/api/materias"],
    enabled: !!selectedProfessorado && !!selectedYear,
  });

  const canStart = selectedProfessorado && selectedYear && selectedDivision && selectedMateria;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2 col-span-2">
          <Label htmlFor="date" className="text-sm font-medium flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Fecha
          </Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-start text-left font-normal h-12"
                data-testid="button-date-picker"
              >
                <Calendar className="mr-2 h-4 w-4" />
                {format(selectedDate, "PPP", { locale: es })}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <CalendarComponent
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && onDateChange(date)}
                locale={es}
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="space-y-2 col-span-2">
          <Label htmlFor="professorado" className="text-sm font-medium flex items-center gap-2">
            <GraduationCap className="w-4 h-4" />
            Profesorado
          </Label>
          <Select value={selectedProfessorado} onValueChange={onProfessoradoChange}>
            <SelectTrigger className="h-12" data-testid="select-profesorado">
              <SelectValue placeholder="Seleccione profesorado" />
            </SelectTrigger>
            <SelectContent>
              {programas.map((programa) => (
                <SelectItem key={programa.id} value={programa.id}>
                  {programa.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="year" className="text-sm font-medium flex items-center gap-2">
            <Hash className="w-4 h-4" />
            Año
          </Label>
          <Select value={selectedYear} onValueChange={onYearChange}>
            <SelectTrigger className="h-12" data-testid="select-year">
              <SelectValue placeholder="Año" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1° Año</SelectItem>
              <SelectItem value="2">2° Año</SelectItem>
              <SelectItem value="3">3° Año</SelectItem>
              <SelectItem value="4">4° Año</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="division" className="text-sm font-medium flex items-center gap-2">
            <Users className="w-4 h-4" />
            División
          </Label>
          <Select value={selectedDivision} onValueChange={onDivisionChange}>
            <SelectTrigger className="h-12" data-testid="select-division">
              <SelectValue placeholder="División" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="A">División A</SelectItem>
              <SelectItem value="B">División B</SelectItem>
              <SelectItem value="C">División C</SelectItem>
              <SelectItem value="D">División D</SelectItem>
              <SelectItem value="E">División E</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 col-span-2">
          <Label htmlFor="materia" className="text-sm font-medium flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            Materia
          </Label>
          <Select value={selectedMateria} onValueChange={onMateriaChange} disabled={!selectedYear || materias.length === 0}>
            <SelectTrigger className="h-12" data-testid="select-materia">
              <SelectValue placeholder="Seleccione materia" />
            </SelectTrigger>
            <SelectContent>
              {materias.map((materia) => (
                <SelectItem key={materia.id} value={materia.id}>
                  {materia.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button 
        className="w-full h-12"
        disabled={!canStart}
        onClick={onStartAttendance}
        data-testid="button-start-attendance"
      >
        Iniciar Toma de Asistencia
      </Button>
    </div>
  );
}
