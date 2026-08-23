# Mis Finanzas

# API Specification

## Categories

**Archivo:** `docs/04-api/categories.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define el contrato técnico para crear, consultar, editar, desactivar y reordenar categorías.

Asume las convenciones generales de `docs/04-api/authentication.md` (sección 3).

---

# 2. Recursos

```text
GET    /api/v1/categories
POST   /api/v1/categories
PATCH  /api/v1/categories/{categoryId}
POST   /api/v1/categories/{categoryId}/deactivate
POST   /api/v1/categories/{categoryId}/activate
POST   /api/v1/categories/reorder
```

Todos requieren sesión válida.

---

# 3. `GET /api/v1/categories`

Devuelve el árbol completo de categorías del usuario, agrupado por tipo.

**Query params**

| Parámetro | Tipo   | Descripción                        |
| --------- | ------ | ---------------------------------- |
| `type`    | string | `INCOME` \| `EXPENSE` (opcional).  |
| `status`  | string | `ACTIVE` \| `INACTIVE` (opcional). |

**Respuesta 200**

```json
{
  "data": [
    {
      "categoryId": "c1a2...",
      "name": "Alimentación",
      "categoryType": "EXPENSE",
      "parentCategoryId": null,
      "icon": "utensils",
      "color": "#E07A5F",
      "displayOrder": 1,
      "status": "ACTIVE",
      "children": [
        {
          "categoryId": "c1a3...",
          "name": "Supermercado",
          "categoryType": "EXPENSE",
          "parentCategoryId": "c1a2...",
          "displayOrder": 1,
          "status": "ACTIVE",
          "children": []
        }
      ]
    }
  ]
}
```

---

# 4. `POST /api/v1/categories`

Crea una categoría raíz o una subcategoría.

**Entrada**

```json
{
  "name": "Supermercado",
  "categoryType": "EXPENSE",
  "parentCategoryId": "c1a2...",
  "icon": null,
  "color": null
}
```

**Errores**

| Código | `error.code`           | Caso                                                      |
| ------ | ---------------------- | --------------------------------------------------------- |
| 400    | `VALIDATION_ERROR`     | Falta `name` o `categoryType`.                            |
| 422    | `PARENT_TYPE_MISMATCH` | La categoría padre tiene un tipo distinto (RN-CAT-003).   |
| 422    | `MAX_DEPTH_EXCEEDED`   | Se intenta crear un tercer nivel (RN-CAT-004).            |
| 404    | `PARENT_NOT_FOUND`     | `parentCategoryId` no existe o pertenece a otro usuario.  |
| 409    | `DUPLICATE_NAME`       | Ya existe una categoría con el mismo nombre en ese nivel. |

---

# 5. `PATCH /api/v1/categories/{categoryId}`

Edita nombre, ícono, color u orden. No permite cambiar `categoryType` si la categoría ya tiene transacciones asociadas.

**Errores**

| Código | `error.code`              | Caso                                                    |
| ------ | ------------------------- | ------------------------------------------------------- |
| 404    | `NOT_FOUND`               | Categoría inexistente o ajena.                          |
| 422    | `TYPE_CHANGE_NOT_ALLOWED` | Se intenta cambiar el tipo con transacciones asociadas. |

---

# 6. `POST /api/v1/categories/{categoryId}/deactivate`

Desactiva una categoría (RN-CAT-007). No la elimina; conserva el historial (RN-CAT-008).

---

# 7. `POST /api/v1/categories/{categoryId}/activate`

Reactiva una categoría previamente desactivada.

---

# 8. `POST /api/v1/categories/reorder`

Actualiza el `displayOrder` de un conjunto de categorías del mismo nivel.

**Entrada**

```json
{
  "categoryIds": ["c1a3...", "c1a4...", "c1a5..."]
}
```

El orden del arreglo determina el nuevo `displayOrder`.

---

# 9. Server Actions equivalentes

| Server Action              | Endpoint equivalente                              |
| -------------------------- | ------------------------------------------------- |
| `createCategoryAction`     | `POST /api/v1/categories`                         |
| `updateCategoryAction`     | `PATCH /api/v1/categories/{categoryId}`           |
| `deactivateCategoryAction` | `POST /api/v1/categories/{categoryId}/deactivate` |
| `reorderCategoriesAction`  | `POST /api/v1/categories/reorder`                 |

---

# 10. Reglas de negocio aplicadas

Aplica RN-CAT-001 a RN-CAT-011 de `docs/03-features/categories.md`, en particular la restricción de profundidad (RN-CAT-004) y la coincidencia de tipo entre padre e hijo (RN-CAT-003), ambas validadas en el dominio, no solo en el esquema de entrada.

---

# 11. Documentos relacionados

- `docs/03-features/categories.md`
- `docs/01-domain/categories.md`
- `docs/04-api/authentication.md`
- `docs/04-api/transactions.md`
- `docs/05-ui/categories.md`

---

# 12. Impacto en el producto

Este contrato mantiene la jerarquía de categorías consistente en el servidor, evitando que la interfaz pueda construir árboles inválidos (tipos mezclados o profundidad excesiva) que luego contaminen presupuestos y reportes.
