/**
 * script.js
 * Archivo principal de lógica de la aplicación web Multiverso X.
 * Gestiona el DOM, eventos, filtros, paginación, modal, tema y efecto de fondo.
 */

// --- Variables de Estado de la Aplicación ---
let allSuperheroes = []; // Todos los héroes cargados de la API
let filteredSuperheroes = []; // Héroes que cumplen con los filtros actuales
let currentPage = 1; // Página actual
const itemsPerPage = 20; // Cantidad de héroes por página
const publishersSet = new Set(); // Set para almacenar editoriales únicas (filtros dinámicos)
let isDarkMode = true; // Estado inicial del tema (oscuro por defecto)
let isLoginMode = true; // Empieza en modo Login

// --- Referencias a Elementos del DOM (Nombres en Inglés) ---
const themeToggleBtn = document.getElementById('themeToggleBtn');
const moonIcon = document.getElementById('moonIcon');
const sunIcon = document.getElementById('sunIcon');

// --- Auth DOM Elements ---
const authSection = document.getElementById('authSection');
const appContent = document.getElementById('appContent');
const authForm = document.getElementById('authForm');
const authTitle = document.getElementById('authTitle');
const authToggleBtn = document.getElementById('authToggleBtn');
const authToggleText = document.getElementById('authToggleText');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const nameGroup = document.getElementById('nameGroup');
const charGroup = document.getElementById('charGroup');
const authErrorMsg = document.getElementById('authErrorMsg');

const authName = document.getElementById('authName');
const authEmail = document.getElementById('authEmail');
const authPassword = document.getElementById('authPassword');
const authFavoriteChar = document.getElementById('authFavoriteChar');

const logoutBtn = document.getElementById('logoutBtn');
const userInfo = document.getElementById('userInfo');
const headerUserName = document.getElementById('headerUserName');
const headerUserChar = document.getElementById('headerUserChar');


const searchInput = document.getElementById('searchInput');
const publisherFilter = document.getElementById('publisherFilter');
const alignmentFilter = document.getElementById('alignmentFilter');
const sortOrder = document.getElementById('sortOrder');

const loadingSpinner = document.getElementById('loadingSpinner');
const emptyState = document.getElementById('emptyState');
const superheroesGrid = document.getElementById('superheroesGrid');
const resultsCounter = document.getElementById('resultsCounter');

const paginationNav = document.getElementById('paginationNav');
const firstPageBtn = document.getElementById('firstPageBtn');
const prevPageBtn = document.getElementById('prevPageBtn');
const nextPageBtn = document.getElementById('nextPageBtn');
const lastPageBtn = document.getElementById('lastPageBtn');
const currentPageSpan = document.getElementById('currentPageSpan');
const totalPagesSpan = document.getElementById('totalPagesSpan');
const pageJumpInput = document.getElementById('pageJumpInput');

const superheroModal = document.getElementById('superheroModal');



/**
 * Función para inicializar la aplicación.
 */
async function initializeApp() {
    // Configurar tema inicial y escuchadores
    initializeTheme();
    initializeEventListeners();

    // Comprobar estado de autenticación
    if (checkAuthStatus()) {
        showApp();
        await loadData();
    } else {
        showAuth();
    }
}

async function loadData() {
    // Mostrar spinner de carga
    loadingSpinner.classList.remove('hidden');

    // Cargar datos de la API
    allSuperheroes = await fetchSuperheroes();

    // Ocultar spinner
    loadingSpinner.classList.add('hidden');

    // Si los datos se cargaron correctamente, procesar
    if (allSuperheroes) {
        processInitialData();
    } else {
        resultsCounter.textContent = "❌ Error de conexión interdimensional.";
        emptyState.querySelector('h3').textContent = "⚠️ Fallo Neuronal";
        emptyState.querySelector('p').textContent = "El Multiverso X ha colapsado. Revisa la conexión con tu realidad o inténtalo más tarde.";
        emptyState.classList.remove('hidden');
    }
}

// --- Funciones de Autenticación ---
function checkAuthStatus() {
    const userStr = localStorage.getItem('multiverso_currentUser');
    if (userStr) {
        const user = JSON.parse(userStr);
        headerUserName.textContent = user.name;
        headerUserChar.textContent = `Favorito: ${user.favoriteChar}`;
        return true;
    }
    return false;
}

function showAuth() {
    authSection.classList.remove('hidden');
    authSection.classList.add('flex');
    appContent.classList.add('hidden');
    appContent.classList.remove('flex');
    userInfo.classList.add('hidden');
    logoutBtn.classList.add('hidden');
}

function showApp() {
    authSection.classList.add('hidden');
    authSection.classList.remove('flex');
    appContent.classList.remove('hidden');
    appContent.classList.add('flex');
    userInfo.classList.remove('hidden');
    logoutBtn.classList.remove('hidden');
}

function toggleAuthMode() {
    isLoginMode = !isLoginMode;
    authErrorMsg.classList.add('hidden');
    authForm.reset();

    if (isLoginMode) {
        authTitle.textContent = "Acceso Multiversal";
        authSubmitBtn.textContent = "Entrar al Multiverso";
        authToggleText.textContent = "¿No tienes acceso?";
        authToggleBtn.textContent = "Regístrate";
        nameGroup.classList.add('hidden');
        charGroup.classList.add('hidden');
        authName.required = false;
        authFavoriteChar.required = false;
    } else {
        authTitle.textContent = "Registro Interdimensional";
        authSubmitBtn.textContent = "Crear Identidad";
        authToggleText.textContent = "¿Ya eres miembro?";
        authToggleBtn.textContent = "Inicia Sesión";
        nameGroup.classList.remove('hidden');
        charGroup.classList.remove('hidden');
        authName.required = true;
        authFavoriteChar.required = true;
    }
}

function handleAuthSubmit(e) {
    e.preventDefault();
    authErrorMsg.classList.add('hidden');

    const email = authEmail.value.trim();
    const password = authPassword.value;
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showAuthError("Formato de correo inválido.");
        return;
    }

    if (password.length < 6) {
        showAuthError("La contraseña debe tener al menos 6 caracteres.");
        return;
    }

    let users = JSON.parse(localStorage.getItem('multiverso_users') || '[]');

    if (isLoginMode) {
        const user = users.find(u => u.email === email && u.password === password);
        if (user) {
            localStorage.setItem('multiverso_currentUser', JSON.stringify(user));
            headerUserName.textContent = user.name;
            headerUserChar.textContent = `Favorito: ${user.favoriteChar}`;
            
            Swal.fire({
                title: '¡Acceso Concedido!',
                text: 'Bienvenido al multiverso X, elegí tu personaje favorito..',
                icon: 'success',
                background: '#111111',
                color: '#00ff00',
                confirmButtonColor: '#ff00ff',
                confirmButtonText: 'Explorar'
            }).then(() => {
                showApp();
                if (allSuperheroes.length === 0) loadData();
            });
        } else {
            showAuthError("Credenciales incorrectas o usuario no registrado.");
        }
    } else {
        const name = authName.value.trim();
        const favoriteChar = authFavoriteChar.value.trim();

        if (!name || !favoriteChar) {
            showAuthError("Todos los campos son obligatorios.");
            return;
        }

        if (users.some(u => u.email === email)) {
            showAuthError("Este correo ya está registrado.");
            return;
        }

        const newUser = { name, email, password, favoriteChar };
        users.push(newUser);
        localStorage.setItem('multiverso_users', JSON.stringify(users));
        localStorage.setItem('multiverso_currentUser', JSON.stringify(newUser));
        
        headerUserName.textContent = name;
        headerUserChar.textContent = `Favorito: ${favoriteChar}`;
        
        Swal.fire({
            title: '¡Identidad Creada!',
            text: 'Bienvenido al multiverso X, elegí tu personaje favorito..',
            icon: 'success',
            background: '#111111',
            color: '#00ff00',
            confirmButtonColor: '#ff00ff',
            confirmButtonText: 'Explorar'
        }).then(() => {
            showApp();
            if (allSuperheroes.length === 0) loadData();
        });
    }
}

function showAuthError(msg) {
    authErrorMsg.textContent = msg;
    authErrorMsg.classList.remove('hidden');
}

function logout() {
    Swal.fire({
        title: '¿Desconexión del Multiverso?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ff00ff',
        cancelButtonColor: '#111111',
        confirmButtonText: 'Sí',
        cancelButtonText: 'No',
        background: '#111111',
        color: '#00ff00',
        customClass: {
            cancelButton: 'border border-neon-green text-neon-green'
        }
    }).then((result) => {
        if (result.isConfirmed) {
            Swal.fire({
                title: 'Desconexión exitosa',
                icon: 'success',
                timer: 2000,
                timerProgressBar: true,
                showConfirmButton: false,
                background: '#111111',
                color: '#00ff00'
            }).then(() => {
                localStorage.removeItem('multiverso_currentUser');
                authForm.reset();
                isLoginMode = false; 
                toggleAuthMode();
                window.location.reload();
            });
        }
    });
}

/**
 * Función para procesar los datos iniciales tras cargarse.
 */
function processInitialData() {
    // Generar filtros de editorial dinámicamente
    allSuperheroes.forEach(hero => {
        if (hero.biography && hero.biography.publisher && hero.biography.publisher.trim()) {
            publishersSet.add(hero.biography.publisher.trim());
        }
    });

    // Rellenar el select de editorial
    populatePublisherFilter();

    // Clonar para el primer renderizado sin filtros
    filteredSuperheroes = [...allSuperheroes];

    // Mostrar el primer resultado
    updateUI();
}

// --- Funciones de Interfaz de Usuario (UI) ---
/**
 * Función para actualizar la UI según los datos filtrados y la página actual.
 */
function updateUI() {
    superheroesGrid.innerHTML = '';
    const totalResults = filteredSuperheroes.length;

    // Actualizar contador
    resultsCounter.innerHTML = `Detectadas <span class="text-neon-fuchsia font-bold text-2xl">${totalResults}</span> Entidades Multiversales`;

    // Manejar estado vacío si no hay resultados
    if (totalResults === 0) {
        emptyState.classList.remove('hidden');
        paginationNav.classList.add('hidden');
        return;
    } else {
        emptyState.classList.add('hidden');
    }

    // Calcular índice de inicio y fin para la página actual
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageHeroes = filteredSuperheroes.slice(startIndex, endIndex);

    // Renderizar tarjetas de héroes
    pageHeroes.forEach(hero => createSuperheroCard(hero));

    // Actualizar paginación
    updatePaginationControls();
}

/**
 * Función para crear y añadir una tarjeta de héroe a la grilla.
 * @param {Object} hero - Objeto del superhéroe.
 */
function createSuperheroCard(hero) {
    // Obtener imagen de calidad (md o lg)
    const imageUrl = hero.images.lg || hero.images.md || 'https://via.placeholder.com/300x400/000000/ff00ff?text=No+Data';

    // Determinar bando para el borde de la tarjeta
    let borderClass = 'border-dark-gray shadow-none';
    if (hero.biography.alignment === 'good') borderClass = 'border-neon-green shadow-neon-green';
    if (hero.biography.alignment === 'bad') borderClass = 'border-neon-fuchsia shadow-neon-fuchsia';

    const cardHtml = `
        <article class="hero-card bg-dark-gray rounded-2xl overflow-hidden shadow-none hover:shadow-neon-fuchsia border-2 ${borderClass} transition-all duration-300 group cursor-pointer transform hover:-translate-y-2 hover:scale-105" data-hero-id="${hero.id}">
            <!-- Contenedor de Imagen -->
            <div class="relative pt-[133.33%] w-full overflow-hidden">
                <img src="${imageUrl}" alt="${hero.name}" class="absolute top-0 left-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" loading="lazy">
            </div>
            <!-- Contenedor de Texto -->
            <div class="p-5 flex flex-col gap-2">
                <h3 class="text-2xl font-black tracking-tighter text-neon-green group-hover:text-neon-fuchsia transition-colors duration-300">${hero.name}</h3>
                <p class="text-sm font-medium text-white/70 italic">${hero.biography.fullName || 'Identidad X'}</p>
                <p class="text-xs font-semibold text-white/50 uppercase tracking-wider">${hero.biography.publisher || 'Sin Registro interdimensional'}</p>
            </div>
        </article>
    `;

    superheroesGrid.insertAdjacentHTML('beforeend', cardHtml);
}

// --- Funciones de Filtrado y Orden ---
/**
 * Función para aplicar los filtros de búsqueda, editorial y alineación, y el orden.
 */
function applyFiltersAndSort() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedPublisher = publisherFilter.value;
    const selectedAlignment = alignmentFilter.value;
    const sortOrderValue = sortOrder.value;

    // Reiniciar a la primera página tras filtrar
    currentPage = 1;

    // Filtrar
    filteredSuperheroes = allSuperheroes.filter(hero => {
        const matchesName = hero.name.toLowerCase().includes(searchTerm);
        const matchesPublisher = selectedPublisher === '' || hero.biography.publisher === selectedPublisher;
        const matchesAlignment = selectedAlignment === '' || hero.biography.alignment === selectedAlignment;
        return matchesName && matchesPublisher && matchesAlignment;
    });

    // Ordenar alfabéticamente
    filteredSuperheroes.sort((a, b) => {
        const nameA = a.name.toLowerCase();
        const nameB = b.name.toLowerCase();
        if (sortOrderValue === 'asc') return nameA.localeCompare(nameB);
        return nameB.localeCompare(nameA);
    });

    // Actualizar UI
    updateUI();
}

/**
 * Función para rellenar el select de editoriales dinámicamente.
 */
function populatePublisherFilter() {
    const sortedPublishers = Array.from(publishersSet).sort((a, b) => a.localeCompare(b));
    sortedPublishers.forEach(publisher => {
        const option = document.createElement('option');
        option.value = publisher;
        option.textContent = publisher;
        publisherFilter.appendChild(option);
    });
}

// --- Funciones de Paginación ---
/**
 * Función para actualizar los controles y la información de la paginación.
 */
function updatePaginationControls() {
    const totalPages = Math.ceil(filteredSuperheroes.length / itemsPerPage) || 1;

    // Actualizar textos
    currentPageSpan.textContent = currentPage;
    totalPagesSpan.textContent = totalPages;
    pageJumpInput.value = currentPage;
    pageJumpInput.max = totalPages;

    // Habilitar / Deshabilitar botones
    firstPageBtn.disabled = currentPage === 1;
    prevPageBtn.disabled = currentPage === 1;
    nextPageBtn.disabled = currentPage === totalPages;
    lastPageBtn.disabled = currentPage === totalPages;

    // Mostrar / Ocultar paginación según resultados
    if (filteredSuperheroes.length > 0) {
        paginationNav.classList.remove('hidden');
    } else {
        paginationNav.classList.add('hidden');
    }
}

/**
 * Función para cambiar a una página específica.
 * @param {string|number} action - Acción de paginación ('first', 'prev', 'next', 'last') o número de página.
 */
function handlePagination(action) {
    const totalPages = Math.ceil(filteredSuperheroes.length / itemsPerPage);

    if (typeof action === 'number') {
        currentPage = Math.max(1, Math.min(action, totalPages));
    } else {
        switch (action) {
            case 'first': currentPage = 1; break;
            case 'prev': currentPage = Math.max(1, currentPage - 1); break;
            case 'next': currentPage = Math.min(totalPages, currentPage + 1); break;
            case 'last': currentPage = totalPages; break;
        }
    }

    // Actualizar UI tras cambio de página
    updateUI();
    // Scroll suave hacia arriba
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// --- Funciones del Modal ---
/**
 * Función para abrir el modal de detalles del héroe.
 * @param {number} heroId - ID del superhéroe.
 */
function openModal(heroId) {
    const hero = allSuperheroes.find(h => h.id === parseInt(heroId));
    if (!hero) return;

    // Determinar bando para el borde y degradado del modal
    let bandoInfo = { text: 'Neutral', bg: 'border-neon-green/30' };
    if (hero.biography.alignment === 'good') bandoInfo = { text: 'Bueno', bg: 'border-neon-green shadow-neon-green' };
    if (hero.biography.alignment === 'bad') bandoInfo = { text: 'Malvado', bg: 'border-neon-fuchsia shadow-neon-fuchsia' };

    const imageUrl = hero.images.lg || hero.images.md || 'https://via.placeholder.com/500x700/000000/ff00ff?text=No+Data';

    // Función auxiliar para renderizar barras de poder
    const renderPowerBar = (stat, value) => {
        const valNum = value === null || isNaN(value) ? 0 : parseInt(value);
        return `
            <div>
                <div class="flex items-center justify-between text-xs font-semibold text-white/70 uppercase tracking-wider mb-1">
                    <span>${stat}</span>
                    <span>${valNum}%</span>
                </div>
                <div class="w-full bg-deep-black rounded-full h-2 overflow-hidden border border-white/10">
                    <div class="h-full rounded-full ${hero.biography.alignment === 'good' ? 'bg-neon-green' : 'bg-neon-fuchsia'} power-bar-fill-animation shadow-neon-green" style="--power-width: ${valNum}%;"></div>
                </div>
            </div>
        `;
    };

    const modalHtml = `
        <div class="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <!-- Overlay con cierre al hacer click -->
            <div id="modalOverlay" class="absolute inset-0 bg-deep-black/90 backdrop-blur-sm"></div>

            <!-- Contenedor del Modal Semántico -->
            <article class="bg-dark-gray text-white p-8 rounded-3xl border-2 transition-all duration-500 transform scale-100 opacity-100 z-10 w-full max-w-7xl h-full max-h-[90vh] overflow-y-auto ${bandoInfo.bg}">
                <!-- Cabecera Modal -->
                <div class="flex items-start justify-between gap-6 border-b border-white/10 pb-6 mb-8">
                    <div>
                        <span class="inline-block text-xs font-extrabold uppercase tracking-widest text-neon-green bg-deep-black px-3 py-1 rounded-full mb-3 shadow-neon-green">${bandoInfo.text}</span>
                        <h2 class="text-6xl font-black tracking-tighter text-neon-green">${hero.name}</h2>
                        <p class="text-xl font-bold text-white/70 italic mt-1.5">${hero.biography.fullName || 'Identidad Multiversal X'}</p>
                        <p class="text-sm font-semibold text-white/50 uppercase tracking-widest mt-1">${hero.biography.publisher || 'Sin Registro interdimensional'}</p>
                    </div>
                    <!-- Botón de Cierre 'X' -->
                    <button id="closeModalBtn" aria-label="Cerrar modal de detalles" class="p-3 rounded-full bg-deep-black hover:bg-neon-fuchsia group border border-neon-fuchsia transition-all duration-300">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-7 h-7 text-neon-fuchsia group-hover:text-white transition-colors duration-300">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <!-- Contenido Modal en 2 columnas -->
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1fr,2fr] gap-10">
                    <!-- Columna Imagen -->
                    <aside class="flex flex-col gap-6">
                        <div class="rounded-3xl border border-white/10 overflow-hidden shadow-none ${hero.biography.alignment === 'bad' ? 'hover:shadow-neon-fuchsia' : 'hover:shadow-neon-green'} transition-shadow duration-300">
                            <img src="${imageUrl}" alt="${hero.name}" class="w-full h-full object-cover">
                        </div>
                        <p class="text-xs font-mono text-center text-white/30 p-2 bg-deep-black rounded-lg">Entidad ID Multiversal: ${hero.id}</p>
                    </aside>

                    <!-- Columna Datos -->
                    <section class="flex flex-col gap-8">
                        <!-- Powerstats -->
                        <div>
                            <h3 class="text-sm font-extrabold text-neon-green uppercase tracking-widest mb-3">Estadísticas de Poder de Multiverso X</h3>
                            <div class="grid grid-cols-2 sm:grid-cols-3 gap-5 bg-deep-black p-6 rounded-2xl border border-white/10">
                                ${renderPowerBar('Inteligencia', hero.powerstats.intelligence)}
                                ${renderPowerBar('Fuerza', hero.powerstats.strength)}
                                ${renderPowerBar('Velocidad', hero.powerstats.speed)}
                                ${renderPowerBar('Durabilidad', hero.powerstats.durability)}
                                ${renderPowerBar('Poder', hero.powerstats.power)}
                                ${renderPowerBar('Combate', hero.powerstats.combat)}
                            </div>
                        </div>

                        <!-- Datos Biográficos -->
                        <div class="grid grid-cols-2 gap-x-8 gap-y-5 text-base">
                            <p class="text-white/70"><b>Nombre Real:</b> ${hero.biography.fullName || 'Identidad Multiversal X'}</p>
                            <p class="text-white/70"><b>Lugar de Nacimiento:</b> ${hero.biography.placeOfBirth || 'Ubicación Desconocida'}</p>
                            <p class="text-white/70"><b>Primera Aparición:</b> ${hero.biography.firstAppearance || 'Sin Registro de Origen'}</p>
                            <p class="text-white/70"><b>Ocupación Actual:</b> ${hero.work.occupation || 'Sin Ocupación Registrada'}</p>
                            <p class="text-white/70"><b>Altura:</b> ${hero.appearance.height ? hero.appearance.height.join(' / ') : 'Sin Datos'}</p>
                            <p class="text-white/70"><b>Peso:</b> ${hero.appearance.weight ? hero.appearance.weight.join(' / ') : 'Sin Datos'}</p>
                        </div>

                        <!-- Alias y Afiliaciones -->
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
                            <!-- Alias -->
                            <div>
                                <h3 class="text-sm font-extrabold text-neon-green uppercase tracking-widest mb-3">Alias Detectados</h3>
                                <div class="flex flex-wrap gap-2.5">
                                    ${hero.biography.aliases && hero.biography.aliases.length > 0
                                        ? hero.biography.aliases.map(alias => `<span class="bg-deep-black text-white/80 font-mono text-xs px-3.5 py-1.5 rounded-full border border-white/10">${alias}</span>`).join('')
                                        : '<span class="text-white/50 italic">Sin alias multiversales registrados.</span>'}
                                </div>
                            </div>
                            <!-- Afiliaciones -->
                            <div>
                                <h3 class="text-sm font-extrabold text-neon-green uppercase tracking-widest mb-3">Afiliaciones Grupales</h3>
                                <p class="text-white/70 bg-deep-black p-4 rounded-xl border border-white/10">
                                    ${hero.connections.groupAffiliation || 'Registro de afiliaciones grupal de Multiverso X vacío.'}
                                </p>
                                <p class="text-xs text-white/50 mt-2"><b>Parientes Conocidos:</b> ${hero.connections.relatives || 'Sin parientes interdimensionales registrados.'}</p>
                            </div>
                        </div>
                    </section>
                </div>
            </article>
        </div>
    `;

    superheroModal.innerHTML = modalHtml;

    // Mostrar el modal nativamente con showModal
    superheroModal.showModal();

    // Bloquear scroll del body
    document.body.classList.add('overflow-hidden');

    // Escuchadores internos del modal
    document.getElementById('closeModalBtn').addEventListener('click', closeModal);
    document.getElementById('modalOverlay').addEventListener('click', closeModal);
}

/**
 * Función para cerrar el modal de detalles.
 */
function closeModal() {
    superheroModal.close();
    superheroModal.innerHTML = '';
    // Restaurar scroll del body
    document.body.classList.remove('overflow-hidden');
}

// --- Funciones de Tema (Modo Oscuro) ---
/**
 * Función para inicializar el tema según preferencias del sistema o localStorage.
 */
function initializeTheme() {
    // Verificar si hay un tema guardado o preferencia del sistema
    if (localStorage.getItem('theme') === 'light' || (!localStorage.getItem('theme') && !window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        isDarkMode = false;
        document.documentElement.classList.remove('dark');
        moonIcon.classList.remove('hidden');
        sunIcon.classList.add('hidden');
    } else {
        isDarkMode = true;
        document.documentElement.classList.add('dark');
        sunIcon.classList.remove('hidden');
        moonIcon.classList.add('hidden');
    }
}

/**
 * Función para cambiar entre modo oscuro y claro.
 */
function toggleTheme() {
    isDarkMode = !isDarkMode;
    document.documentElement.classList.toggle('dark');
    moonIcon.classList.toggle('hidden');
    sunIcon.classList.toggle('hidden');

    // Guardar preferencia
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
}

// --- Escuchadores de Eventos (Nombres en Inglés) ---
function initializeEventListeners() {
    // Tema
    themeToggleBtn.addEventListener('click', toggleTheme);

    // Auth
    authToggleBtn.addEventListener('click', toggleAuthMode);
    authForm.addEventListener('submit', handleAuthSubmit);
    logoutBtn.addEventListener('click', logout);

    // Controles: Búsqueda (con debounce implícito por evento input)
    searchInput.addEventListener('input', applyFiltersAndSort);
    publisherFilter.addEventListener('change', applyFiltersAndSort);
    alignmentFilter.addEventListener('change', applyFiltersAndSort);
    sortOrder.addEventListener('change', applyFiltersAndSort);

    // Paginación
    firstPageBtn.addEventListener('click', () => handlePagination('first'));
    prevPageBtn.addEventListener('click', () => handlePagination('prev'));
    nextPageBtn.addEventListener('click', () => handlePagination('next'));
    lastPageBtn.addEventListener('click', () => handlePagination('last'));
    pageJumpInput.addEventListener('change', (e) => handlePagination(parseInt(e.target.value, 10)));

    // Delegación de eventos para las tarjetas de héroes (Grilla)
    superheroesGrid.addEventListener('click', (e) => {
        const card = e.target.closest('.hero-card');
        if (card) {
            const heroId = card.getAttribute('data-hero-id');
            openModal(heroId);
        }
    });

    // Cerrar modal con tecla Escape nativamente por showModal, pero añadir un extra por seguridad
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && superheroModal.open) {
            closeModal();
        }
    });
}

// --- Arrancar Aplicación tras Cargar el DOM ---
document.addEventListener('DOMContentLoaded', initializeApp);