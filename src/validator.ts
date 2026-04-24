import Database from 'better-sqlite3';

export function runValidator(db: Database.Database) {
    let passed = true;

    function check(condition: boolean, message: string) {
        if (condition) {
            console.log(`✅ ${message}`);
        } else {
            console.log(`❌ ${message}`);
            passed = false;
        }
    }

    try {
        // 1. Validar que la tabla fue creada
        const countResult = db.prepare("SELECT count(*) as count FROM sqlite_master WHERE type='table' AND name='clientes'").get() as any;
        if (countResult.count === 0) {
            check(false, "La tabla 'clientes' no ha sido creada.");
            return;
        } else {
            check(true, "La tabla 'clientes' fue creada correctamente.");
        }

        // 2. Validar que existan registros
        const countQuery = db.prepare("SELECT count(*) as total FROM clientes").get() as any;
        check(countQuery.total > 0, `Existen registros insertados en la base de datos (${countQuery.total} registros encontrados).`);

        if (countQuery.total === 0) {
            console.log("⚠️ No se puede continuar validando porque no hay registros.");
            return;
        }

        // 3. Validar las 7 columnas solicitadas
        const tableInfo = db.prepare("PRAGMA table_info(clientes)").all() as any[];
        const expectedColumns = ["rut", "nombres", "apellido_paterno", "apellido_materno", "fecha_registro", "gasto", "sucursal"];
        const actualColumns = tableInfo.map(col => col.name);
        
        const hasAllColumns = expectedColumns.every(col => actualColumns.includes(col)) && expectedColumns.length === actualColumns.length;
        check(hasAllColumns, `Las columnas son exactamente las 7 solicitadas: ${expectedColumns.join(', ')}.`);

        // 4. Validar que los gastos sean numéricos y no nulos
        const allGastosResult = db.prepare("SELECT gasto FROM clientes").all() as any[];
        const hasInvalidGasto = allGastosResult.some(row => row.gasto === null || row.gasto === undefined || typeof row.gasto !== 'number');
        check(!hasInvalidGasto, "Todos los gastos son valores numéricos y no nulos.");

        // 5. Validar que los RUTs tienen formato o dicen "SIN_RUT"
        const allRutsResult = db.prepare("SELECT rut FROM clientes").all() as any[];
        const hasInvalidRut = allRutsResult.some(row => row.rut !== "SIN_RUT" && typeof row.rut === 'string' && !row.rut.includes("-"));
        check(!hasInvalidRut, "Los RUTs tienen un formato válido (contienen guión) o indican 'SIN_RUT'.");

        // 6. Validar deduplicación de RUTs (excepto 55555555-5)
        const duplicatesQuery = db.prepare(`
            SELECT rut, COUNT(*) as count 
            FROM clientes 
            WHERE rut != '55555555-5' 
            GROUP BY rut 
            HAVING COUNT(*) > 1
        `).all() as any[];
        check(duplicatesQuery.length === 0, "No existen RUTs repetidos en la base de datos (se aplicó deduplicación/consolidación correctamente).");

        // Verificar la excepción del RUT genérico si aplica
        const genRutsQuery = db.prepare(`
            SELECT COUNT(*) as count 
            FROM clientes 
            WHERE rut = '55555555-5'
        `).get() as any;
        
        if (genRutsQuery.count > 0) {
            check(true, `Excepción del RUT 55555555-5 funcionando (se insertaron ${genRutsQuery.count} registros sin consolidar).`);
        }

    } catch (error: any) {
        check(false, `Error inesperado durante la ejecución del validador: ${error.message}`);
        passed = false;
    }

    console.log("\n------------------------------------------------");
    if (passed) {
        console.log("🎉 ¡FELICITACIONES! Todas las validaciones pasaron exitosamente. ETL completado.");
    } else {
        console.log("⚠️ Hay errores que debes corregir. Revisa la consola para más detalles.");
    }
    console.log("------------------------------------------------\n");
}
