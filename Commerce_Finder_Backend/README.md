# Lead Finder API

API personal para encontrar comercios locales sin sitio web usando Google Maps, organizarlos en directorios y gestionar un pipeline de ventas.

## Stack

- **NestJS 11** + TypeScript strict
- **TypeORM** + **PostgreSQL 16** (Docker)
- **Google Places API v1** + Geocoding API
- **Swagger UI** en `/api`

## Requisitos

- Node.js 20+
- Docker
- Google Cloud project con **Places API (New)** y **Geocoding API** habilitadas

## Setup

**1. Instalar dependencias**

```bash
npm install
```

**2. Variables de entorno**

```bash
cp .env.example .env
```

Editar `.env`:

```env
DATABASE_URL=postgresql://leaduser:leadpass@localhost:9999/lead_finder
GOOGLE_PLACES_API_KEY=tu_api_key_aqui
NODE_ENV=development
```

**3. Levantar base de datos**

```bash
docker compose up -d
```

PostgreSQL corre en el puerto **9999**. TypeORM crea las tablas automáticamente al arrancar.

**4. Arrancar la app**

```bash
npm run start:dev
```

La API queda disponible en `http://localhost:3000`.
Swagger UI en `http://localhost:3000/api`.

---

## Endpoints

### Búsqueda

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/search` | Busca comercios sin web en Google Maps y retorna resultados con score |

**Body:**
```json
{
  "query": "ferretería",
  "zone": "José C. Paz",
  "min_reviews": 100,
  "min_rating": 4.0,
  "radius_km": 5
}
```

### Directorios

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/directories` | Lista todos con conteo de targets por status |
| `GET` | `/directories/:id` | Detalle + lista de targets |
| `POST` | `/directories` | Crear directorio |
| `PATCH` | `/directories/:id` | Editar nombre/descripción |
| `DELETE` | `/directories/:id` | Eliminar (cascade elimina targets) |

### Targets

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/targets` | Lista con filtros: `?directory_id=&status=&zone=` |
| `GET` | `/targets/:id` | Detalle |
| `POST` | `/targets` | Crear desde un place o manualmente |
| `PATCH` | `/targets/:id` | Actualizar status, notas, monto, etc. |
| `DELETE` | `/targets/:id` | Eliminar |

**Crear desde place** (copia los datos automáticamente):
```json
{ "directory_id": "uuid", "place_id": "uuid-del-place" }
```

**Crear manual:**
```json
{
  "directory_id": "uuid",
  "name": "Ferretería López",
  "phone": "011-4444-5555",
  "zone": "San Miguel",
  "category": "ferretería"
}
```

**Actualizar pipeline:**
```json
{
  "status": "contactado",
  "notes": "Hablé con el dueño, pide demo el viernes",
  "agreed_amount": 250
}
```

---

## Estados del pipeline

| Valor | Descripción |
|-------|-------------|
| `identificado` | Lead encontrado, sin contacto |
| `demo_en_progreso` | Demo en curso |
| `contactado` | Primer contacto realizado |
| `en_negociacion` | Negociando condiciones |
| `cerrado_ganado` | Venta cerrada |
| `cerrado_perdido` | No hubo trato |
| `pausado` | En pausa |

---

## Sistema de scoring

Score de 0 a 100 calculado al momento de buscar, para priorizar leads con mayor potencial:

| Factor | Peso | Lógica |
|--------|------|--------|
| Cantidad de reseñas | 35% | Lineal hasta 300 reseñas = 100 pts |
| Rating | 30% | Rating 5.0 = 100 pts, rating 3.0 = 0 pts |
| Tiene teléfono | 20% | 100 si tiene, 0 si no |
| Tiene fotos | 15% | 100 si tiene fotos, 0 si no |

---

## Tests

```bash
# Unit tests
npm test

# Con coverage
npm run test:cov
```

---

## Arquitectura

Módulos feature con Repository Pattern (hexagonal light). Los services dependen de interfaces `IRepository`, nunca de TypeORM directamente.

```
src/
├── config/                    # Validación de env vars y config de DB
├── shared/
│   ├── entities/              # Place, Directory, Target
│   ├── repositories/          # Interfaces + implementaciones TypeORM
│   └── google-maps/           # Geocoding + Places API (módulo global)
└── modules/
    ├── search/                # POST /search
    ├── directories/           # CRUD /directories
    └── targets/               # CRUD /targets
```
