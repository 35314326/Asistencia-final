import { useState } from 'react';
import AttendanceFilters from '../AttendanceFilters';

export default function AttendanceFiltersExample() {
  const [date, setDate] = useState(new Date());
  const [profesorado, setProfessorado] = useState('');
  const [year, setYear] = useState('');
  const [division, setDivision] = useState('');
  const [materia, setMateria] = useState('');

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto pt-8">
        <AttendanceFilters
          selectedDate={date}
          onDateChange={setDate}
          selectedProfessorado={profesorado}
          onProfessoradoChange={setProfessorado}
          selectedYear={year}
          onYearChange={setYear}
          selectedDivision={division}
          onDivisionChange={setDivision}
          selectedMateria={materia}
          onMateriaChange={setMateria}
          onStartAttendance={() => console.log('Starting attendance')}
        />
      </div>
    </div>
  );
}
