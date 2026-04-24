# Ejercicio Práctico: ETL de Clientes (Restaurantes)

## Contexto del Proyecto

Nuestra cadena de restaurantes se encuentra en plena expansión y necesita unificar la base de datos de clientes proveniente de 3 de nuestras sucursales: **Arica**, **Santiago** y **Aysen**. Actualmente, cada sucursal guarda la información en formatos distintos (CSV, TSV y HTML respectivamente).

Tu misión es crear un pipeline **ETL (Extract, Transform, Load)** que lea esta información, la estandarice y la cargue en una base de datos unificada en memoria (SQLite).

---

## Formato Estandarizado Esperado

El objetivo es transformar la data variada a un único formato estandarizado. Cada cliente debe representarse como un objeto con la siguiente estructura **exacta**:

```javascript
{
  rut: "12345678-9",          // String: Formato con guión o "SIN_RUT"
  nombres: "Juan",            // String
  apellido_paterno: "Pérez",  // String
  apellido_materno: "Soto",   // String
  fecha_registro: "2023-01-15", // String
  gasto: 15000,               // Number (debe ser un valor numérico)
  sucursal: "Arica"           // String (nombre de la sucursal de origen)
}
```

---

## Reglas de Negocio a Implementar en la Fase Load

Al insertar los datos en la base de datos `clientes`, debes respetar las siguientes reglas para evitar duplicidad:

1. **Consolidación de RUTs:** Si un `rut` se repite entre las diferentes sucursales, el registro debe **consolidarse** en un solo cliente (sobreescribir/actualizar) y **sus gastos deben sumarse** en el campo `gasto`.
2. **EXCEPCIÓN - Cliente Extranjero Genérico:** Si el `rut` es exactamente **`55555555-5`**, representa a un cliente extranjero que no posee RUT. Estos registros **NO deben consolidarse**. Cada uno de ellos debe tratarse e insertarse como un cliente distinto (puedes crear un nuevo ID autoincremental si lo requieres o simplemente insertarlos sin clave única en el RUT).

---

## Instrucciones de Instalación y Ejecución

En la raíz del proyecto se incluye un instalador `nvm-setup.exe` (Node Version Manager) en caso de que necesites gestionar las versiones de Node en tu equipo Windows.

Para asegurar un entorno compatible, te recomendamos usar Node.js 20:
```bash
nvm install 20
nvm use 20
```

### 1. Instalar dependencias
```bash
npm install
```

### 2. Ejecutar el proyecto
```bash
npm start
```
*Este comando ejecutará el motor en TypeScript y al finalizar mostrará un reporte de validación.*

---

## Restricciones Importantes

⚠️ **SOLO DEBES MODIFICAR LOS ARCHIVOS DENTRO DE `src/tasks/`** ⚠️

- `src/tasks/01-extract.js`: Extracción de datos crudos.
- `src/tasks/02-transform.js`: Transformación y estandarización.
- `src/tasks/03-load.js`: Lógica de base de datos e inserción/deduplicación.

Los archivos en la raíz de `src/` (como `index.ts` y `validator.ts`) y la carpeta `DatosSucursales/` son el núcleo de ejecución del profesor y **no deben ser alterados**.
