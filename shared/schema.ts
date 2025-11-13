import { pgTable, text, timestamp, varchar, integer, index, pgEnum } from "drizzle-orm/pg-core";

// Define enums
export const userRoleEnum = pgEnum("user_role", ["superadmin", "admin", "preceptor", "auditor"]);
export const estadoEnum = pgEnum("estado", ["activo", "inactivo"]);
export const studentStatusEnum = pgEnum("student_status", ["activo", "abandono", "egresado"]);
export const attendanceStatusEnum = pgEnum("attendance_status", ["presente", "ausente", "justificado"]);
export const attendanceMethodEnum = pgEnum("attendance_method", ["swipe", "manual"]);

// Programas table
export const programas = pgTable(
  "programas",
  {
    id: varchar("id").primaryKey().notNull().$defaultFn(() => crypto.randomUUID()),
    nombre: text("nombre").notNull(),
    descripcion: text("descripcion"),
    estado: estadoEnum("estado").notNull().default("activo"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    nombreIdx: index("programas_nombre_idx").on(table.nombre),
  })
);

// Materias table
export const materias = pgTable(
  "materias",
  {
    id: varchar("id").primaryKey().notNull().$defaultFn(() => crypto.randomUUID()),
    nombre: text("nombre").notNull(),
    programaId: varchar("programa_id")
      .notNull()
      .references(() => programas.id, { onDelete: "cascade" }),
    anio: integer("anio").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    programaAnioIdx: index("materias_programa_anio_idx").on(table.programaId, table.anio),
  })
);

// Divisiones table
export const divisiones = pgTable(
  "divisiones",
  {
    id: varchar("id").primaryKey().notNull().$defaultFn(() => crypto.randomUUID()),
    division: text("division").notNull(),
    programaId: varchar("programa_id")
      .notNull()
      .references(() => programas.id, { onDelete: "cascade" }),
    anio: integer("anio").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    programaAnioIdx: index("divisiones_programa_anio_idx").on(table.programaId, table.anio),
  })
);

// Usuarios table
export const usuarios = pgTable(
  "usuarios",
  {
    id: varchar("id").primaryKey().notNull().$defaultFn(() => crypto.randomUUID()),
    nombre: text("nombre").notNull(),
    email: text("email").notNull().unique(),
    username: text("username").notNull().unique(),
    password: text("password").notNull(),
    role: userRoleEnum("role").notNull().default("preceptor"),
    lastLogin: timestamp("last_login"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    emailIdx: index("usuarios_email_idx").on(table.email),
    usernameIdx: index("usuarios_username_idx").on(table.username),
  })
);

// Estudiantes table
export const estudiantes = pgTable(
  "estudiantes",
  {
    id: varchar("id").primaryKey().notNull().$defaultFn(() => crypto.randomUUID()),
    nombre: text("nombre").notNull(),
    apellido: text("apellido").notNull(),
    dni: text("dni"),
    fotoUrl: text("foto_url"),
    programaId: varchar("programa_id")
      .notNull()
      .references(() => programas.id),
    anio: integer("anio").notNull(),
    division: text("division").notNull(),
    estado: studentStatusEnum("estado").notNull().default("activo"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    programaAnioDivisionIdx: index("estudiantes_programa_anio_division_idx").on(
      table.programaId,
      table.anio,
      table.division
    ),
    nombreApellidoIdx: index("estudiantes_nombre_apellido_idx").on(table.nombre, table.apellido),
    dniIdx: index("estudiantes_dni_idx").on(table.dni),
  })
);

// Asistencia table
export const asistencia = pgTable(
  "asistencia",
  {
    id: varchar("id").primaryKey().notNull().$defaultFn(() => crypto.randomUUID()),
    estudianteId: varchar("estudiante_id")
      .notNull()
      .references(() => estudiantes.id),
    usuarioId: varchar("usuario_id")
      .notNull()
      .references(() => usuarios.id),
    materiaId: varchar("materia_id")
      .notNull()
      .references(() => materias.id),
    fecha: timestamp("fecha").notNull(),
    estado: attendanceStatusEnum("estado").notNull(),
    metodo: attendanceMethodEnum("metodo").notNull().default("swipe"),
    updatedBy: varchar("updated_by").references(() => usuarios.id),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => ({
    fechaMateriaIdx: index("asistencia_fecha_materia_idx").on(table.fecha, table.materiaId),
    estudianteIdx: index("asistencia_estudiante_idx").on(table.estudianteId),
    usuarioIdx: index("asistencia_usuario_idx").on(table.usuarioId),
    materiaIdx: index("asistencia_materia_idx").on(table.materiaId),
    uniqueIdx: index("asistencia_unique_idx").on(table.estudianteId, table.materiaId, table.fecha),
  })
);

// Logs auditoria table
export const logsAuditoria = pgTable(
  "logs_auditoria",
  {
    id: varchar("id").primaryKey().notNull().$defaultFn(() => crypto.randomUUID()),
    usuarioId: varchar("usuario_id").references(() => usuarios.id),
    accion: text("accion").notNull(),
    tablaAfectada: text("tabla_afectada").notNull(),
    registroId: varchar("registro_id"),
    detalles: text("detalles"),
    fecha: timestamp("fecha").notNull().defaultNow(),
  },
  (table) => ({
    fechaIdx: index("logs_fecha_idx").on(table.fecha),
    usuarioIdx: index("logs_usuario_idx").on(table.usuarioId),
    tablaIdx: index("logs_tabla_idx").on(table.tablaAfectada),
  })
);

// Storage archivos table
export const storageArchivos = pgTable(
  "storage_archivos",
  {
    id: varchar("id").primaryKey().notNull().$defaultFn(() => crypto.randomUUID()),
    tipo: text("tipo").notNull(),
    url: text("url").notNull(),
    metadata: text("metadata"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    tipoIdx: index("storage_tipo_idx").on(table.tipo),
  })
);
