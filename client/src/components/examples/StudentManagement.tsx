import StudentManagement from '../StudentManagement';
import studentPhoto1 from '@assets/generated_images/Male_student_portrait_1_3fc862ec.png';
import studentPhoto2 from '@assets/generated_images/Female_student_portrait_1_8f41f6e1.png';
import studentPhoto3 from '@assets/generated_images/Male_student_portrait_2_125eef20.png';

export default function StudentManagementExample() {
  const mockStudents = [
    {
      id: '1',
      name: 'Juan Pérez',
      dni: '45123456',
      photo: studentPhoto1,
      profesorado: 'Educación Primaria',
      year: '2',
      division: 'A',
      status: 'activo' as const
    },
    {
      id: '2',
      name: 'María González',
      dni: '44987654',
      photo: studentPhoto2,
      profesorado: 'Educación Inicial',
      year: '1',
      division: 'B',
      status: 'activo' as const
    },
    {
      id: '3',
      name: 'Carlos Rodríguez',
      dni: '43567890',
      photo: studentPhoto3,
      profesorado: 'Educación Especial',
      year: '3',
      division: 'A',
      status: 'abandono' as const
    }
  ];

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto pt-8">
        <StudentManagement
          students={mockStudents}
          onAddStudent={() => console.log('Add student')}
          onEditStudent={(id) => console.log('Edit student', id)}
          onDeleteStudent={(id) => console.log('Delete student', id)}
        />
      </div>
    </div>
  );
}
