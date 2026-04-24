// TODO: Implementar la carga de datos en SQLite
// Exporta la función loadToDatabase.

function loadToDatabase(unifiedData, db) {
    // NOTA: La tabla "clientes" ya fue creada automáticamente con las siguientes columnas:
    // rut, nombres, apellido_paterno, apellido_materno, fecha_registro, gasto, sucursal

    // TODO: 1. Aplicar la lógica de deduplicación:
    // - Si un RUT se repite, consolidar en un solo registro sumando su gasto.
    // - EXCEPCIÓN: Si el RUT es '55555555-5', insertarlo como registro distinto sin consolidar.
    
    // TODO: 2. Insertar los datos resultantes en la tabla "clientes" de la base de datos `db`.
    
}

module.exports = {
    loadToDatabase
};
