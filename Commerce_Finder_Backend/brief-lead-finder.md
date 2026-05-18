# Brief — Lead Finder API
**Para:** Claude Code  
**Stack:** NestJS + TypeORM + PostgreSQL  
**Propósito:** Herramienta personal para encontrar comercios locales sin página web, organizarlos en directorios y gestionar el pipeline de ventas.

---

## Contexto

Esta API permite buscar negocios en Google Maps filtrados por zona y rubro, detectar automáticamente cuáles no tienen sitio web, calcular un score de potencial como lead, y organizarlos en directorios con seguimiento de estado.

---

## Stack técnico

- **Framework:** NestJS con TypeScript estricto
- **ORM:** TypeORM
- **Base de datos:** PostgreSQL
- **HTTP Client:** axios (para Google Places API)
- **Variables de entorno:** @nestjs/config con archivo `.env`
- **No se requiere autenticación** — uso personal

---

## Variables de entorno requeridas

```env
DATABASE_URL=postgresql://user:password@localhost:5432/lead_finder
GOOGLE_PLACES_API_KEY=your_api_key_here
```

---

## Modelo de datos

### Entidad: `Place`
Cache de resultados de Google Places. Solo se escribe desde el módulo de búsqueda. Nunca se edita a mano.

```typescript
@Entity('places')
export class Place {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  google_place_id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  website: string; // null = sin web

  @Column('float', { nullable: true })
  rating: number;

  @Column('int', { nullable: true })
  review_count: number;

  @Column('float', { nullable: true })
  score: number; // calculado al momento de guardar

  @Column({ nullable: true })
  zone: string; // zona buscada (ej: "José C. Paz")

  @Column({ nullable: true })
  category: string; // rubro buscado (ej: "ferretería")

  @Column('float', { nullable: true })
  lat: number;

  @Column('float', { nullable: true })
  lng: number;

  @Column({ nullable: true })
  google_maps_url: string;

  @Column({ nullable: true })
  photos_count: number;

  @CreateDateColumn()
  created_at: Date;

  @OneToMany(() => Target, target => target.place)
  targets: Target[];
}
```

### Entidad: `Directory`
Carpetas para organizar los targets.

```typescript
@Entity('directories')
export class Directory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToMany(() => Target, target => target.directory)
  targets: Target[];
}
```

### Entidad: `Target`
El objeto de trabajo principal. Vive dentro de un directorio. Puede venir de un `Place` (place_id FK nullable) o ser cargado a mano. Contiene sus propios campos de datos del negocio para operar sin joins obligatorios.

```typescript
export enum TargetStatus {
  IDENTIFIED = 'identificado',
  DEMO_IN_PROGRESS = 'demo_en_progreso',
  CONTACTED = 'contactado',
  NEGOTIATING = 'en_negociacion',
  WON = 'cerrado_ganado',
  LOST = 'cerrado_perdido',
  PAUSED = 'pausado',
}

@Entity('targets')
export class Target {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Directory, directory => directory.targets, { onDelete: 'CASCADE' })
  directory: Directory;

  @Column()
  directory_id: string;

  @ManyToOne(() => Place, place => place.targets, { nullable: true, onDelete: 'SET NULL' })
  place: Place;

  @Column({ nullable: true })
  place_id: string; // nullable — si fue cargado a mano

  // Datos del negocio (desnormalizados para no depender del join con places)
  @Column()
  name: string;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  zone: string;

  @Column({ nullable: true })
  category: string;

  @Column('float', { nullable: true })
  rating: number;

  @Column('int', { nullable: true })
  review_count: number;

  @Column({ nullable: true })
  google_maps_url: string;

  @Column('float', { nullable: true })
  score: number;

  // Campos operativos
  @Column({ type: 'enum', enum: TargetStatus, default: TargetStatus.IDENTIFIED })
  status: TargetStatus;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column('decimal', { nullable: true, precision: 10, scale: 2 })
  agreed_amount: number;

  @Column({ nullable: true })
  contacted_at: Date;

  @Column({ nullable: true })
  closed_at: Date;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
```

---

## Módulos y endpoints

### Módulo: `search`

**Responsabilidad:** Consultar Google Places API, filtrar resultados sin web, calcular scores, devolver resultados. También guarda los places en la DB (upsert por `google_place_id`) para no repetir llamadas a Google.

#### `POST /search`

**Request body:**
```json
{
  "query": "ferretería",
  "zone": "José C. Paz",
  "min_reviews": 100,
  "min_rating": 4.0,
  "radius_km": 5
}
```

**Lógica interna:**
1. Llamar a Google Places API v1 Text Search con el query `"{query} {zone}"`.
2. Usar el header `X-Goog-FieldMask` con los campos necesarios (ver sección de integración Google).
3. Filtrar resultados que tengan `websiteUri` presente — esos se descartan.
4. Filtrar por `min_reviews` y `min_rating`.
5. Calcular score para cada resultado (ver sección Scoring).
6. Hacer upsert en la tabla `places` por `google_place_id`.
7. Retornar la lista de places con score, ordenada de mayor a menor score.

**Response:**
```json
{
  "total": 8,
  "results": [
    {
      "id": "uuid-from-db",
      "google_place_id": "ChIJ...",
      "name": "Ferretería El Martillo",
      "address": "Av. Presidente Perón 1234, José C. Paz",
      "phone": "+5411...",
      "rating": 4.6,
      "review_count": 187,
      "score": 82,
      "zone": "José C. Paz",
      "category": "ferretería",
      "google_maps_url": "https://maps.google.com/?cid=...",
      "has_website": false
    }
  ]
}
```

---

### Módulo: `directories`

CRUD completo.

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/directories` | Lista todos los directorios con conteo de targets |
| `GET` | `/directories/:id` | Detalle del directorio + lista de targets |
| `POST` | `/directories` | Crear directorio |
| `PATCH` | `/directories/:id` | Editar nombre/descripción |
| `DELETE` | `/directories/:id` | Eliminar directorio (cascade elimina targets) |

**Body para POST/PATCH:**
```json
{
  "name": "José C. Paz",
  "description": "Comercios zona norte"
}
```

**GET /directories response:**
```json
[
  {
    "id": "uuid",
    "name": "José C. Paz",
    "description": "Comercios zona norte",
    "target_count": 12,
    "targets_by_status": {
      "identificado": 5,
      "contactado": 4,
      "cerrado_ganado": 1,
      "cerrado_perdido": 2
    },
    "created_at": "..."
  }
]
```

---

### Módulo: `targets`

#### Crear target desde un place (viene de una búsqueda)
`POST /targets`
```json
{
  "directory_id": "uuid",
  "place_id": "uuid-del-place-en-db"
}
```
El sistema copia los datos del place al target automáticamente.

#### Crear target manual (sin búsqueda previa)
`POST /targets`
```json
{
  "directory_id": "uuid",
  "name": "Ferretería López",
  "phone": "011-4444-5555",
  "address": "Av. Ejemplo 123, San Miguel",
  "zone": "San Miguel",
  "category": "ferretería"
}
```
En este caso `place_id` queda null.

#### Otros endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/targets` | Lista targets con filtros opcionales: `?directory_id=&status=&zone=` |
| `GET` | `/targets/:id` | Detalle de un target |
| `PATCH` | `/targets/:id` | Editar cualquier campo operativo |
| `DELETE` | `/targets/:id` | Eliminar target |

**Body para PATCH (todos los campos opcionales):**
```json
{
  "status": "contactado",
  "notes": "Hablé con el dueño, pide demo para el viernes",
  "agreed_amount": 250,
  "contacted_at": "2025-04-01T10:00:00Z"
}
```

---

## Integración Google Places API v1

### Endpoint de Google
```
POST https://places.googleapis.com/v1/places:searchText
```

### Headers requeridos
```
Content-Type: application/json
X-Goog-Api-Key: {GOOGLE_PLACES_API_KEY}
X-Goog-FieldMask: places.id,places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.rating,places.userRatingCount,places.websiteUri,places.location,places.googleMapsUri,places.photos
```

### Request body a Google
```json
{
  "textQuery": "ferretería José C. Paz",
  "languageCode": "es",
  "regionCode": "AR",
  "maxResultCount": 20
}
```

### Nota importante sobre websiteUri
Si el campo `websiteUri` **no aparece** en el objeto del resultado, el negocio no tiene web cargada en Google Maps. Esos son los que nos interesan. Filtrar los que sí tienen `websiteUri`.

### Mapeo de campos de Google a entidad Place
```
places[].id                    → google_place_id
places[].displayName.text      → name
places[].formattedAddress      → address
places[].nationalPhoneNumber   → phone
places[].websiteUri            → website (null si no está presente)
places[].rating                → rating
places[].userRatingCount       → review_count
places[].location.latitude     → lat
places[].location.longitude    → lng
places[].googleMapsUri         → google_maps_url
places[].photos.length         → photos_count
```

---

## Sistema de scoring

El score es un número de 0 a 100 calculado para cada resultado. Está pensado para priorizar leads con alta probabilidad de conversión.

### Factores y pesos

| Factor | Peso | Lógica |
|--------|------|--------|
| Cantidad de reseñas | 35% | Normalizado. 300+ reseñas = 100 puntos. Escala lineal hasta 300. |
| Rating | 30% | (rating - 3.0) / 2.0 × 100. Rating 5.0 = 100, rating 3.0 = 0. |
| Tiene teléfono | 20% | 100 si tiene phone, 0 si no. |
| Tiene fotos en Maps | 15% | 100 si photos_count > 0, 0 si no. |

### Fórmula
```typescript
function calculateScore(place: Partial<Place>): number {
  const reviewScore = Math.min((place.review_count / 300) * 100, 100);
  const ratingScore = Math.max(((place.rating - 3.0) / 2.0) * 100, 0);
  const phoneScore = place.phone ? 100 : 0;
  const photoScore = place.photos_count > 0 ? 100 : 0;

  return Math.round(
    reviewScore * 0.35 +
    ratingScore * 0.30 +
    phoneScore * 0.20 +
    photoScore * 0.15
  );
}
```

---

## Estructura de módulos NestJS

```
src/
├── app.module.ts
├── config/
│   └── database.config.ts
├── search/
│   ├── search.module.ts
│   ├── search.controller.ts
│   ├── search.service.ts
│   └── dto/
│       └── search.dto.ts
├── directories/
│   ├── directories.module.ts
│   ├── directories.controller.ts
│   ├── directories.service.ts
│   └── dto/
│       ├── create-directory.dto.ts
│       └── update-directory.dto.ts
├── targets/
│   ├── targets.module.ts
│   ├── targets.controller.ts
│   ├── targets.service.ts
│   └── dto/
│       ├── create-target.dto.ts
│       └── update-target.dto.ts
└── entities/
    ├── place.entity.ts
    ├── directory.entity.ts
    └── target.entity.ts
```

---

## Comportamiento esperado del upsert de places

Cuando el módulo de búsqueda recibe resultados de Google, debe hacer upsert por `google_place_id`:
- Si el place ya existe en DB → actualizar rating, review_count, photos_count y recalcular score.
- Si no existe → insertar con todos los campos.

Usar `save()` de TypeORM con el campo unique o `createQueryBuilder().insert().orUpdate()`.

---

## Validaciones

Usar `class-validator` en todos los DTOs.

- `query`: string, requerido, mínimo 2 caracteres
- `zone`: string, requerido
- `min_reviews`: número entero, opcional, default 0
- `min_rating`: número float, opcional, default 0, entre 0 y 5
- `radius_km`: número, opcional, default 5, entre 1 y 50
- `name` en targets: string, requerido si no viene `place_id`
- `status` en targets: debe ser uno de los valores del enum `TargetStatus`

---

## Notas adicionales

- Activar `synchronize: true` en TypeORM solo para desarrollo. Documentar que en producción se debe usar migrations.
- Todos los endpoints devuelven errores con el formato estándar de NestJS (`statusCode`, `message`, `error`).
- Usar `@nestjs/config` con validación de variables de entorno al arrancar. Si falta `GOOGLE_PLACES_API_KEY` o `DATABASE_URL`, la app no debe iniciar.
- La API de Google tiene un límite de 20 resultados por llamada en el plan básico. Documentarlo en un comentario en el service.
- No implementar paginación en esta primera versión.
