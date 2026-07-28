/**
 * api.js
 * Módulo encargado de gestionar las conexiones con la API de SuperHéroes.
 */

// URL base del endpoint que devuelve el listado completo de héroes en formato JSON
const BASE_URL = 'https://akabab.github.io/superhero-api/api/all.json';

// Caché en memoria para almacenar los datos obtenidos y evitar peticiones duplicadas
let superheroesCache = null;

/**
 * Función asíncrona para obtener la lista completa de superhéroes de la API.
 * Implementa un mecanismo de caché en memoria.
 *
 * @returns {Promise<Array|null>} Promesa que resuelve en el array de héroes, o null en caso de error.
 */
async function fetchSuperheroes() {
    // Verificar si ya tenemos los datos en caché
    if (superheroesCache) {
        console.log('✅ Obteniendo datos de SuperHéroes de Multiverso X (caché)...');
        return superheroesCache;
    }

    console.log('🌐 Conectando con la Red Neuronal X de Multiverso X (API URL)...');

    try {
        const response = await fetch(BASE_URL);

        // Verificar si la petición fue exitosa (status 200)
        if (!response.ok) {
            throw new Error(`HTTP Error! Status: ${response.status}`);
        }

        // Parsear la respuesta JSON
        const data = await response.json();

        // Almacenar los datos en la caché para futuras llamadas
        superheroesCache = data;

        console.log(`✅ Base de datos neuronal Multiverso X cargada. Se detectaron ${data.length} Entidades.`);
        return data;

    } catch (error) {
        // Loguear el error y retornar null
        console.error('❌ Error fatal al conectar con la Red Neuronal X Multiverso X:', error);
        return null;
    }
}