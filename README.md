# ˗ˏˋ ⌞Inkvoice⌝ ˎˊ˗
**Gestión profesional de facturas para autónomos y freelancers.**

Inkvoice es una aplicación web completa que resuelve un problema real: los autónomos necesitan una herramienta sencilla, profesional y gratuita para gestionar sus facturas, clientes y albaranes, sin tener que pagar por costosas soluciones SaaS ni lidiar con plantillas de Word.

---

# El Problema
Los autónomos y freelancers se enfrentan a una experiencia de facturación fragmentada:
 
- **Demasiado caro**: herramientas como Holded o Facturadirecta cobran cuotas mensuales
- **Demasiado básico**: las plantillas de Word o PDF se vuelven confusas y difíciles de gestionar
- **Demasiado complejo**: el software empresarial es excesivo para un negocio unipersonal

Inkvoice viene a cubrir esa necesidad: una herramienta de facturación sencilla, moderna y totalmente funcional, diseñada para los profesionales autónomos.

---

## Características
 
- 🔐 **Autenticación** — Inicio de sesión y registro seguros con NextAuth.js
- 🧾 **Gestión de facturas** — Crea, edita, elimina y realiza un seguimiento de las facturas con numeración automática
- 📋 **Albaranes** — Genera albaranes y conviértelos en facturas con un solo clic
- 👥 **Gestión de clientes** — Directorio completo de clientes con datos de contacto
- 💼 **Plantillas de servicios** — Guarda servicios recurrentes para agilizar la creación de facturas
- 📊 **Panel de control** — Resumen visual con gráficos de ingresos, pagos pendientes y métricas clave
- 📄 **Generación de PDF** — Descarga al instante facturas y albaranes en formato PDF profesional
- ⚙️ **Configuración** — Configura los datos de la empresa, los tipos impositivos, el prefijo de las facturas y las condiciones predeterminadas
- 📱 **Responsive** — Totalmente optimizado para ordenador y móvil

---

## Stack Tecnológico
 
| Capa | Tecnología | Motivo |
|---|---|---|
| Framework | Next.js 15 (App Router) | Componentes de servidor, rutas API, enrutamiento basado en archivos |
| Lenguaje | TypeScript | Seguridad de tipos en todo el stack |
| Estilo | Tailwind CSS | Sistema de diseño coherente y centrado en la utilidad |
| Base de datos | PostgreSQL (Supabase) | Gestionada, escalable |
| ORM | Prisma 7 | Consultas de base de datos con seguridad de tipos, tipos generados automáticamente |
| Autenticación | NextAuth.js | Gestión de sesiones, proveedor de credenciales |
| PDF | React-PDF | Plantillas PDF basadas en JSX |
| Gráficos | Recharts | Visualizaciones de datos adaptativas |
| Validación | Zod | Validación de esquemas tanto en el cliente como en el servidor |

---

## Decisiones de arquitectura
 
### ¿Por qué el App Router en lugar del Pages Router?
El App Router permite el uso de React Server Components, lo que significa que la obtención de datos se realiza en el servidor sin necesdad de JavaScript del lado del cliente para las operaciones de lectura. Esto mejora el rendimiento y simplifica el flujo de datos.
 
### ¿Por qué Prisma en lugar de SQL sin procesar?
Prisma genera tipos de TypeScript directamente a partir del esquema de la base de datos. Esto significa que, si cambia una columna de la base de datos, TypeScript detectará todas las consultas afectadas en tiempo de compilación, y no en tiempo de ejecución en producción.
 
### ¿Por qué Zod para la validación?
Los esquemas de validación se definen una sola vez en `lib/validations.ts` y se reutilizan tanto en el frontend (validación de formularios) como en el backend (validación de rutas API). Sin lógica duplicada, sin inconsistencias.
 
### ¿Por qué archivos `route.ts` separados por recurso?
Cada recurso de la API tiene su propia carpeta (`/api/invoices`, `/api/clients`) siguiendo las convenciones REST. Esto hace que el código sea predecible: cualquier desarrollador sabe exactamente dónde encontrar los puntos finales de las facturas.

---

## Estructura del proyecto
 
```
inkvoice/
├── app/
│   ├── (auth)/              # Páginas de inicio de sesión y registro
│   ├── dashboard/           # Rutas protegidas del panel de control
│   │   ├── invoices/        # Lista de facturas, creación y edición
│   │   ├── delivery-notes/  # Gestión de albaranes
│   │   ├── clients/         # Directorio de clientes
│   │   ├── services/        # Configuraciones predefinidas de servicios
│   │   └── settings/        # Configuraciones de usuario y empresa
│   └── api/                 # Rutas de la API REST
├── components/
│   ├── graficas/            # Visualizaciones de datos de Recharts
│   ├── invoices/            # Componentes específicos de facturas
│   ├── delivery-notes/      # Componentes de albaranes
│   ├── pdf/                 # Plantillas de React-PDF
│   ├── layout/              # Barra lateral, barra de navegación
│   └── ui/                  # Componentes básicos reutilizables
├── lib/
│   ├── prisma.ts            # Cliente singleton de Prisma
│   ├── auth.ts              # Configuración de NextAuth
│   ├── validations.ts       # Esquemas Zod
│   └── queries.ts           # Consultas centralizadas a la base de datos
├── types/                   # Definiciones de tipos de TypeScript
├── utils/                   # Funciones auxiliares puras
├── constants/               # Constantes para toda la aplicación
└── prisma/
    └── schema.prisma         # Esquema de la base de datos
```
 
---

## Modelo de datos
 
```
Usuario ──────┬──── Factura ────── Línea de factura
              ├──── Cliente
              ├──── Servicio
              └──── Albarán ── Línea de albarán
                       │
                       └──── Factura (al convertir)
```
 
Decisión clave de diseño: `Albarán` tiene una clave externa opcional `idFactura`. Al convertirse, el estado del albarán cambia a `CONVERTIDO` y se vincula a la factura generada, todo ello en una única transacción de Prisma para garantizar la coherencia de los datos.
 
---

## Lo que he aprendido
 
Desarrollar Inkvoice desde cero me ha permitido reforzar varias habilidades clave:
 
- **TypeScript full-stack**: mantener la seguridad de tipos desde el esquema de la base de datos hasta los componentes de la interfaz de usuario
- **Patrones del enrutador de aplicaciones de Next.js**: componentes de servidor, grupos de rutas, estados de carga y rutas de API
- **Prisma con Supabase**: gestión del pool de conexiones frente a las conexiones directas, transacciones y migraciones de esquemas
- **Generación de PDF**: creación de plantillas de documentos con precisión de píxeles con React-PDF
- **Lógica de negocio real**: numeración de facturas, cálculos de impuestos, transiciones de estado y flujos de trabajo de conversión de documentos
 
---

> ⭐ **Si te gusta este proyecto, puedes darle una estrellita en GitHub (✿◡‿◡)**
