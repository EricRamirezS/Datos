import Database from 'better-sqlite3';
import path from 'path';
import { runValidator } from './validator';

// Importar funciones de los estudiantes desde JS
const { readAricaCSV, readSantiagoTSV, readAysenHTML } = require('./tasks/01-extract');
const { normalizeArica, normalizeSantiago, normalizeAysen } = require('./tasks/02-transform');
const { loadToDatabase } = require('./tasks/03-load');

async function main() {
    console.log('🚀 Iniciando proceso ETL...\n');

    // Rutas a los archivos (considerando que src/ está a nivel de DatosSucursales)
    const aricaPath = path.resolve(__dirname, '../DatosSucursales/Tienda Arica.csv');
    const santiagoPath = path.resolve(__dirname, '../DatosSucursales/Tienda Santiago.tsv');
    const aysenPath = path.resolve(__dirname, '../DatosSucursales/Tienda Aysen.html');

    try {
        console.log('[1/3] 📂 Extrayendo datos...');
        const rawArica = await readAricaCSV(aricaPath) || [];
        const rawSantiago = await readSantiagoTSV(santiagoPath) || [];
        const rawAysen = await readAysenHTML(aysenPath) || [];

        console.log(`      -> Extracción parcial completada (A: ${rawArica.length}, S: ${rawSantiago.length}, Y: ${rawAysen.length})`);

        console.log('[2/3] ⚙️ Transformando y estandarizando datos...');
        const normArica = normalizeArica(rawArica) || [];
        const normSantiago = normalizeSantiago(rawSantiago) || [];
        const normAysen = normalizeAysen(rawAysen) || [];

        // Consolidar todos los arreglos
        const unifiedData = [...normArica, ...normSantiago, ...normAysen];
        console.log(`      -> Datos unificados totales listos para carga: ${unifiedData.length} registros`);

        console.log('[3/3] 💾 Cargando datos en Base de Datos SQLite (en memoria)...');
        // Instanciar BD en memoria usando better-sqlite3
        const db = new Database(':memory:');
        
        // Crear la tabla 'clientes' para que el estudiante no tenga que hacerlo
        db.exec(`
            CREATE TABLE IF NOT EXISTS clientes (
                rut TEXT,
                nombres TEXT,
                apellido_paterno TEXT,
                apellido_materno TEXT,
                fecha_registro TEXT,
                gasto REAL,
                sucursal TEXT
            )
        `);

        // Ejecutar carga de datos
        loadToDatabase(unifiedData, db);

        console.log('\n--- Proceso ETL Finalizado ---');
        console.log('🔍 Iniciando validador automático...\n');
        runValidator(db);

        // Cerrar BD
        db.close();

    } catch (error) {
        console.error('❌ Ocurrió un error en la ejecución:', error);
    }
}

main();
