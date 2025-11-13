import express from "express";
import type { Request, Response, NextFunction } from "express";
import { db } from "./db";
import { 
  programas, 
  materias, 
  divisiones, 
  usuarios, 
  estudiantes, 
  asistencia,
  logsAuditoria,
  storageArchivos 
} from "@shared/schema";
import { eq, and, sql, gte, lt } from "drizzle-orm";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import { createAuditLog } from "./audit";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + file.originalname.replace(/\s+/g, "-");
    cb(null, uniqueSuffix);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

// Auth middleware
interface AuthRequest extends Request {
  user?: {
    id: string;
    username: string;
    role: string;
  };
}

const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; username: string; role: string };
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
};

// Auth routes
app.post("/api/auth/login", async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    const [user] = await db
      .select()
      .from(usuarios)
      .where(eq(usuarios.username, username))
      .limit(1);

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Update last login
    await db
      .update(usuarios)
      .set({ lastLogin: new Date() })
      .where(eq(usuarios.id, user.id));

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    await createAuditLog(user.id, "login", "usuarios", user.id);

    res.json({
      token,
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        username: user.username,
        role: user.role,
        lastLogin: user.lastLogin,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Programas routes
app.get("/api/programas", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const allProgramas = await db.select().from(programas);
    res.json(allProgramas || []);
  } catch (error) {
    console.error("Error fetching programas:", error);
    res.status(500).json({ message: "Error fetching programas" });
  }
});

app.post("/api/programas", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { nombre, descripcion } = req.body;
    const result = await db
      .insert(programas)
      .values({ nombre, descripcion })
      .returning();

    const newPrograma = result[0];
    if (!newPrograma) {
      throw new Error("Failed to create programa");
    }

    await createAuditLog(req.user!.id, "create", "programas", newPrograma.id);
    res.status(201).json(newPrograma);
  } catch (error) {
    console.error("Error creating programa:", error);
    res.status(500).json({ message: "Error creating programa" });
  }
});

app.put("/api/programas/:id", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, estado } = req.body;
    
    const [updated] = await db
      .update(programas)
      .set({ nombre, descripcion, estado, updatedAt: new Date() })
      .where(eq(programas.id, id))
      .returning();

    await createAuditLog(req.user!.id, "update", "programas", id);
    res.json(updated);
  } catch (error) {
    console.error("Error updating programa:", error);
    res.status(500).json({ message: "Error updating programa" });
  }
});

app.delete("/api/programas/:id", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await db.delete(programas).where(eq(programas.id, id));
    await createAuditLog(req.user!.id, "delete", "programas", id);
    res.status(204).send();
  } catch (error) {
    console.error("Error deleting programa:", error);
    res.status(500).json({ message: "Error deleting programa" });
  }
});

// Materias routes
app.get("/api/materias", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { programaId, anio } = req.query;
    let query = db.select().from(materias);
    
    if (programaId && anio) {
      const allMaterias = await db
        .select()
        .from(materias)
        .where(
          and(
            eq(materias.programaId, programaId as string),
            eq(materias.anio, parseInt(anio as string))
          )
        );
      return res.json(allMaterias || []);
    }
    
    const allMaterias = await query;
    res.json(allMaterias || []);
  } catch (error) {
    console.error("Error fetching materias:", error);
    res.status(500).json({ message: "Error fetching materias" });
  }
});

app.post("/api/materias", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { nombre, programaId, anio } = req.body;
    const result = await db
      .insert(materias)
      .values({ nombre, programaId, anio })
      .returning();

    const newMateria = result[0];
    if (!newMateria) {
      throw new Error("Failed to create materia");
    }

    await createAuditLog(req.user!.id, "create", "materias", newMateria.id);
    res.status(201).json(newMateria);
  } catch (error) {
    console.error("Error creating materia:", error);
    res.status(500).json({ message: "Error creating materia" });
  }
});

app.delete("/api/materias/:id", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await db.delete(materias).where(eq(materias.id, id));
    await createAuditLog(req.user!.id, "delete", "materias", id);
    res.status(204).send();
  } catch (error) {
    console.error("Error deleting materia:", error);
    res.status(500).json({ message: "Error deleting materia" });
  }
});

// Estudiantes routes
app.get("/api/estudiantes", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { programaId, anio, division } = req.query;
    
    if (programaId && anio && division) {
      const filtered = await db
        .select()
        .from(estudiantes)
        .where(
          and(
            eq(estudiantes.programaId, programaId as string),
            eq(estudiantes.anio, parseInt(anio as string)),
            eq(estudiantes.division, division as string)
          )
        );
      return res.json(filtered || []);
    }
    
    const allEstudiantes = await db.select().from(estudiantes);
    res.json(allEstudiantes || []);
  } catch (error) {
    console.error("Error fetching estudiantes:", error);
    res.status(500).json({ message: "Error fetching estudiantes" });
  }
});

app.post("/api/estudiantes", authenticate, upload.single("foto"), async (req: AuthRequest, res: Response) => {
  try {
    const { nombre, apellido, dni, programaId, anio, division } = req.body;
    const fotoUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const result = await db
      .insert(estudiantes)
      .values({
        nombre,
        apellido,
        dni: dni || null,
        fotoUrl,
        programaId,
        anio: parseInt(anio),
        division,
      })
      .returning();

    const newEstudiante = result[0];
    if (!newEstudiante) {
      throw new Error("Failed to create estudiante");
    }

    await createAuditLog(req.user!.id, "create", "estudiantes", newEstudiante.id);
    res.status(201).json(newEstudiante);
  } catch (error) {
    console.error("Error creating estudiante:", error);
    res.status(500).json({ message: "Error creating estudiante" });
  }
});

app.put("/api/estudiantes/:id", authenticate, upload.single("foto"), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { nombre, apellido, dni, programaId, anio, division, estado } = req.body;
    const updateData: any = {
      nombre,
      apellido,
      dni: dni || null,
      programaId,
      anio: parseInt(anio),
      division,
      estado,
      updatedAt: new Date(),
    };

    if (req.file) {
      updateData.fotoUrl = `/uploads/${req.file.filename}`;
    }

    const [updated] = await db
      .update(estudiantes)
      .set(updateData)
      .where(eq(estudiantes.id, id))
      .returning();

    await createAuditLog(req.user!.id, "update", "estudiantes", id);
    res.json(updated);
  } catch (error) {
    console.error("Error updating estudiante:", error);
    res.status(500).json({ message: "Error updating estudiante" });
  }
});

app.delete("/api/estudiantes/:id", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await db.delete(estudiantes).where(eq(estudiantes.id, id));
    await createAuditLog(req.user!.id, "delete", "estudiantes", id);
    res.status(204).send();
  } catch (error) {
    console.error("Error deleting estudiante:", error);
    res.status(500).json({ message: "Error deleting estudiante" });
  }
});

// Usuarios routes
app.get("/api/usuarios", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const allUsuarios = await db.select({
      id: usuarios.id,
      nombre: usuarios.nombre,
      email: usuarios.email,
      username: usuarios.username,
      role: usuarios.role,
      lastLogin: usuarios.lastLogin,
      createdAt: usuarios.createdAt,
    }).from(usuarios);
    
    res.json(allUsuarios);
  } catch (error) {
    console.error("Error fetching usuarios:", error);
    res.status(500).json({ message: "Error fetching usuarios" });
  }
});

app.post("/api/usuarios", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { username, nombre, email, password, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    const [newUsuario] = await db
      .insert(usuarios)
      .values({
        username,
        nombre,
        email: email || `${username}@system.local`,
        password: hashedPassword,
        role: role || "preceptor",
      })
      .returning();

    await createAuditLog(req.user!.id, "create", "usuarios", newUsuario.id);
    
    const { password: _, ...userWithoutPassword } = newUsuario;
    res.status(201).json(userWithoutPassword);
  } catch (error) {
    console.error("Error creating usuario:", error);
    res.status(500).json({ message: "Error creating usuario" });
  }
});

app.delete("/api/usuarios/:id", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    
    if (id === req.user!.id) {
      return res.status(400).json({ message: "Cannot delete your own account" });
    }
    
    await db.delete(usuarios).where(eq(usuarios.id, id));
    await createAuditLog(req.user!.id, "delete", "usuarios", id);
    res.status(204).send();
  } catch (error) {
    console.error("Error deleting usuario:", error);
    res.status(500).json({ message: "Error deleting usuario" });
  }
});

// Asistencia routes
app.get("/api/asistencia", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { materiaId, fecha, estudianteId } = req.query;
    
    const conditions = [];
    if (materiaId) conditions.push(eq(asistencia.materiaId, materiaId as string));
    if (estudianteId) conditions.push(eq(asistencia.estudianteId, estudianteId as string));
    if (fecha) {
      const targetDate = new Date(fecha as string);
      targetDate.setHours(0, 0, 0, 0);
      const nextDay = new Date(targetDate);
      nextDay.setDate(nextDay.getDate() + 1);
      conditions.push(gte(asistencia.fecha, targetDate));
      conditions.push(lt(asistencia.fecha, nextDay));
    }
    
    let result;
    try {
      if (conditions.length > 0) {
        result = await db.select().from(asistencia).where(and(...conditions));
      } else {
        result = await db.select().from(asistencia);
      }
    } catch (queryError: any) {
      if (queryError.message?.includes("map") && queryError.message?.includes("null")) {
        result = [];
      } else {
        throw queryError;
      }
    }
    
    res.json(result || []);
  } catch (error) {
    console.error("Error fetching asistencia:", error);
    res.status(500).json({ message: "Error fetching asistencia" });
  }
});

app.post("/api/asistencia", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { estudianteId, materiaId, fecha, estado, metodo } = req.body;

    const [newAsistencia] = await db
      .insert(asistencia)
      .values({
        estudianteId,
        materiaId,
        usuarioId: req.user!.id,
        fecha: new Date(fecha),
        estado,
        metodo: metodo || "swipe",
      })
      .returning();

    await createAuditLog(req.user!.id, "create", "asistencia", newAsistencia.id);
    res.status(201).json(newAsistencia);
  } catch (error) {
    console.error("Error creating asistencia:", error);
    res.status(500).json({ message: "Error creating asistencia" });
  }
});

// Seed sample data endpoint (only for development)
app.post("/api/seed-sample-data", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (req.user!.role !== "superadmin") {
      return res.status(403).json({ message: "Only superadmin can seed data" });
    }

    const existingProgramas = await db.select().from(programas);
    if (existingProgramas.length > 0) {
      return res.status(400).json({ 
        message: "Sample data already exists. Please delete existing data first.",
        existing: {
          programas: existingProgramas.length
        }
      });
    }

    const profesoradosData = [
      { nombre: "Profesorado de Educación Primaria", descripcion: "Formación docente para nivel primario" },
      { nombre: "Profesorado de Educación Inicial", descripcion: "Formación de docentes para jardines de infantes" },
      { nombre: "Profesorado de Lengua y Literatura", descripcion: "Formación especializada en enseñanza de lengua" }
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
      { nombre: "Sofía", apellido: "González" }, { nombre: "Mateo", apellido: "Rodríguez" },
      { nombre: "Valentina", apellido: "Fernández" }, { nombre: "Benjamín", apellido: "López" },
      { nombre: "Martina", apellido: "Martínez" }, { nombre: "Lucas", apellido: "García" },
      { nombre: "Emma", apellido: "Pérez" }, { nombre: "Santiago", apellido: "Sánchez" },
      { nombre: "Isabella", apellido: "Romero" }, { nombre: "Thiago", apellido: "Torres" },
      { nombre: "Catalina", apellido: "Díaz" }, { nombre: "Nicolás", apellido: "Álvarez" },
      { nombre: "Lucía", apellido: "Ruiz" }, { nombre: "Felipe", apellido: "Morales" },
      { nombre: "Victoria", apellido: "Castro" }, { nombre: "Joaquín", apellido: "Ramírez" },
      { nombre: "Renata", apellido: "Silva" }, { nombre: "Tomás", apellido: "Vargas" },
      { nombre: "Julieta", apellido: "Herrera" }, { nombre: "Bautista", apellido: "Medina" }
    ];

    const createdProfessorados: Record<string, any> = {};
    
    for (const prof of profesoradosData) {
      await db.insert(programas).values(prof);
      const [created] = await db.select().from(programas).where(eq(programas.nombre, prof.nombre)).limit(1);
      if (created) {
        createdProfessorados[prof.nombre] = created;
      }
    }

    let materiaCount = 0;
    for (const [profesoradoNombre, materiasList] of Object.entries(materiasData)) {
      const profesorado = createdProfessorados[profesoradoNombre];
      if (profesorado) {
        for (const materiaData of materiasList) {
          await db.insert(materias).values({
            nombre: materiaData.nombre,
            programaId: profesorado.id,
            anio: materiaData.anio,
          });
          materiaCount++;
        }
      }
    }

    let estudianteCount = 0;
    let nombreIndex = 0;
    const divisiones = ["A", "B"];

    for (const [, profesorado] of Object.entries(createdProfessorados)) {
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
    }

    await createAuditLog(req.user!.id, "create", "seed", "sample-data");
    res.json({
      message: "Sample data created successfully",
      summary: {
        programas: 3,
        materias: materiaCount,
        estudiantes: estudianteCount
      }
    });
  } catch (error) {
    console.error("Error seeding sample data:", error);
    res.status(500).json({ message: "Error seeding sample data" });
  }
});

// Serve static frontend in production
if (process.env.NODE_ENV === "production") {
  const distPath = path.join(process.cwd(), "dist", "public");
  app.use(express.static(distPath));
  
  app.get("*", (req: Request, res: Response) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
