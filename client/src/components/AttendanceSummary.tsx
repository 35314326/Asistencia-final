import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Users, ArrowRight } from "lucide-react";

interface AttendanceSummaryProps {
  totalStudents: number;
  present: number;
  absent: number;
  onContinue: () => void;
}

export default function AttendanceSummary({ totalStudents, present, absent, onContinue }: AttendanceSummaryProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-primary/5 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-3 pb-4">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9 text-primary" />
          </div>
          <CardTitle className="text-2xl">Asistencia Finalizada</CardTitle>
          <CardDescription>
            Se ha completado el registro de asistencia
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6 text-center">
                <Users className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
                <div className="text-2xl font-bold" data-testid="text-total-students">{totalStudents}</div>
                <div className="text-xs text-muted-foreground mt-1">Total</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6 text-center">
                <CheckCircle2 className="w-6 h-6 mx-auto mb-2 text-[hsl(var(--swipe-present))]" />
                <div className="text-2xl font-bold text-[hsl(var(--swipe-present))]" data-testid="text-present-count">{present}</div>
                <div className="text-xs text-muted-foreground mt-1">Presentes</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6 text-center">
                <XCircle className="w-6 h-6 mx-auto mb-2 text-[hsl(var(--swipe-absent))]" />
                <div className="text-2xl font-bold text-[hsl(var(--swipe-absent))]" data-testid="text-absent-count">{absent}</div>
                <div className="text-xs text-muted-foreground mt-1">Ausentes</div>
              </CardContent>
            </Card>
          </div>

          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Porcentaje de asistencia</span>
              <span className="font-semibold" data-testid="text-percentage">
                {totalStudents > 0 ? Math.round((present / totalStudents) * 100) : 0}%
              </span>
            </div>
          </div>

          <Button className="w-full h-12" onClick={onContinue} data-testid="button-continue">
            Continuar
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
