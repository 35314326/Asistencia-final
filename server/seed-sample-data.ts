import { db } from "./db";
import { programas, materias, estudiantes } from "@shared/schema";

async function seedSampleData() {
  console.log("🌱 Iniciando carga de datos de ejemplo...\n");

  try {
    const profesoradosData = [
      {
        nombre: "Profesorado de Educación Primaria",
        descripcion: "Formación docente para nivel primario con especialización en didáctica y pedagogía infantil"
      },
      {
        nombre: "Profesorado de Educación Inicial",
        descripcion: "Formación de docentes para jardines de infantes y nivel inicial, enfocado en primera infancia"
      },
      {
        nombre: "Profesorado de Lengua y Literatura",
        descripcion: "Formación especializada en enseñanza de lengua, literatura y prácticas del lenguaje"
      }
    ];

    const materiasData: Record<string, Array<{ nombre: string; anio: number }>> = {
      "Profesorado de Educación Primaria": [
        { nombre: "Pedagogía", anio: 1 },
        { nombre: "Psicología Educacional", anio: 1 },
        { nombre: "Didáctica General", anio: 2 },
        { nombre: "Matemática y su Didáctica", anio: 2 },
        { nombre: "Práctica Profesional Docente I", anio: 3 },
        { nombre: "Alfabetización Inicial", anio: 3 },
        { nombre: "Práctica Profesional Docente II", anio: 4 },
        { nombre: "Ciencias Sociales y su Didáctica", anio: 4 }
      ],
      "Profesorado de Educación Inicial": [
        { nombre: "Pedagogía", anio: 1 },
        { nombre: "Psicología del Desarrollo", anio: 1 },
        { nombre: "Didáctica del Nivel Inicial", anio: 2 },
        { nombre: "Juego y Desarrollo Infantil", anio: 2 },
        { nombre: "Literatura Infantil", anio: 3 },
        { nombre: "Práctica Profesional Docente I", anio: 3 },
        { nombre: "Educación Corporal y Psicomotricidad", anio: 4 },
        { nombre: "Práctica Profesional Docente II", anio: 4 }
      ],
      "Profesorado de Lengua y Literatura": [
        { nombre: "Introducción a los Estudios Literarios", anio: 1 },
        { nombre: "Gramática", anio: 1 },
        { nombre: "Literatura Española", anio: 2 },
        { nombre: "Lingüística", anio: 2 },
        { nombre: "Literatura Latinoamericana", anio: 3 },
        { nombre: "Didáctica de la Lengua", anio: 3 },
        { nombre: "Literatura Argentina", anio: 4 },
        { nombre: "Práctica Profesional Docente", anio: 4 }
      ]
    };

    const nombresEstudiantes = [
      { nombre: "Sofía", apellido: "González" },
      { nombre: "Mateo", apellido: "Rodríguez" },
      { nombre: "Valentina", apellido: "Fernández" },
      { nombre: "Benjamín", apellido: "López" },
      { nombre: "Martina", apellido: "Martínez" },
      { nombre: "Lucas", apellido: "García" },
      { nombre: "Emma", apellido: "Pérez" },
      { nombre: "Santiago", apellido: "Sánchez" },
      { nombre: "Isabella", apellido: "Romero" },
      { nombre: "Thiago", apellido: "Torres" },
      { nombre: "Catalina", apellido: "Díaz" },
      { nombre: "Nicolás", apellido: "Álvarez" },
      { nombre: "Lucía", apellido: "Ruiz" },
      { nombre: "Felipe", apellido: "Morales" },
      { nombre: "Victoria", apellido: "Castro" },
      { nombre: "Joaquín", apellido: "Ramírez" },
      { nombre: "Renata", apellido: "Silva" },
      { nombre: "Tomás", apellido: "Vargas" },
      { nombre: "Julieta", apellido: "Herrera" },
      { nombre: "Bautista", apellido: "Medina" }
    ];

    const divisiones = ["A", "B"];

    console.log("📚 Creando profesorados...");
    const createdProfessorados: Record<string, any> = {};
    
    for (const prof of profesoradosData) {
      try {
        const result = await db
          .insert(programas)
          .values(prof)
          .returning();
        
        console.log("Result from insert:", result);
        const created = result?.[0];
        
        if (!created) {
          console.error("No result returned from insert. Full result:", result);
          throw new Error(`Failed to create profesorado: ${prof.nombre}`);
        }
        
        createdProfessorados[prof.nombre] = created;
        console.log(`  ✓ ${prof.nombre} (ID: ${created.id})`);
      } catch (error) {
        console.error(`Error creating ${prof.nombre}:`, error);
        throw error;
      }
    }

    console.log("\n📖 Creando materias...");
    let materiaCount = 0;
    
    for (const [profesoradoNombre, materiasList] of Object.entries(materiasData)) {
      const profesorado = createdProfessorados[profesoradoNombre];
      
      for (const materiaData of materiasList) {
        await db.insert(materias).values({
          nombre: materiaData.nombre,
          programaId: profesorado.id,
          anio: materiaData.anio,
        });
        materiaCount++;
      }
      console.log(`  ✓ ${materiasList.length} materias para ${profesoradoNombre}`);
    }

    console.log(`\n👨‍🎓 Creando estudiantes...`);
    let estudianteCount = 0;
    let nombreIndex = 0;

    for (const [profesoradoNombre, profesorado] of Object.entries(createdProfessorados)) {
      for (let anio = 1; anio <= 4; anio++) {
        for (const division of divisiones) {
          for (let i = 0; i < 5; i++) {
            const estudiante = nombresEstudiantes[nombreIndex % nombresEstudiantes.length];
            nombreIndex++;

            await db.insert(estudiantes).values({
              nombre: estudiante.nombre,
              apellido: estudiante.apellido,
              dni: `${30000000 + estudianteCount}`,
              programaId: profesorado.id,
              anio: anio,
              division: division,
              fotoUrl: null,
            });
            estudianteCount++;
          }
        }
      }
      console.log(`  ✓ 40 estudiantes para ${profesoradoNombre} (5 por año/división)`);
    }

    console.log("\n✅ Datos de ejemplo cargados exitosamente:");
    console.log(`   - 3 profesorados`);
    console.log(`   - ${materiaCount} materias`);
    console.log(`   - ${estudianteCount} estudiantes`);
    console.log("\n💡 Puedes ahora:");
    console.log("   1. Ver el dashboard con estadísticas reales");
    console.log("   2. Gestionar programas, materias y estudiantes");
    console.log("   3. Tomar asistencia usando el sistema de swipe\n");

  } catch (error) {
    console.error("❌ Error cargando datos de ejemplo:", error);
    process.exit(1);
  }
  
  process.exit(0);
}

seedSampleData();
