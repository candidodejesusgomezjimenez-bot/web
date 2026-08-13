








// ============================================================
//  Script.js - Rick y Morty Personajes
// ============================================================

(function() {
    // Elementos del DOM
    const pokedexContainer = document.getElementById('pokedex');
    const searchInput = document.getElementById('searchInput');
    const statusFilter = document.getElementById('statusFilter');
    const searchBtn = document.getElementById('searchBtn');

    // Estado global
    let allCharacters = [];          // todos los personajes (página 1)
    let filteredCharacters = [];

    // -------------------- FUNCIONES PRINCIPALES --------------------

    // Obtener personajes desde la API (página 1)
    async function fetchCharacters() {
        try {
            const response = await fetch('https://rickandmortyapi.com/api/character');
            if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
            const data = await response.json();
            allCharacters = data.results || [];
            // Aplicar filtros iniciales (sin búsqueda, estado "all")
            applyFilters();
        } catch (error) {
            console.error('Error al cargar personajes:', error);
            pokedexContainer.innerHTML = `
                <div class="no-results">
                    ⚠️ No se pudieron cargar los personajes.<br>
                    <span style="font-size: 1rem; color: #8f9bb5;">Intenta de nuevo más tarde</span>
                </div>
            `;
        }
    }

    // Filtrar por estado y búsqueda por nombre
    function applyFilters() {
        const searchTerm = searchInput.value.trim().toLowerCase();
        const selectedStatus = statusFilter.value;

        // Primero filtramos por estado
        let statusFiltered = [];
        if (selectedStatus === 'all') {
            statusFiltered = allCharacters.slice();
        } else {
            statusFiltered = allCharacters.filter(char => {
                const charStatus = char.status || 'unknown';
                if (selectedStatus === 'unknown') {
                    return charStatus.toLowerCase() === 'unknown';
                }
                return charStatus.toLowerCase() === selectedStatus.toLowerCase();
            });
        }

        // Luego filtramos por nombre (si hay término de búsqueda)
        if (searchTerm === '') {
            filteredCharacters = statusFiltered;
        } else {
            filteredCharacters = statusFiltered.filter(char =>
                char.name.toLowerCase().includes(searchTerm)
            );
        }

        renderCharacters(filteredCharacters);
    }

    // Renderizar personajes en el contenedor
    function renderCharacters(characters) {
        if (!characters || characters.length === 0) {
            pokedexContainer.innerHTML = `
                <div class="no-results">
                    🧪 No hay personajes que coincidan con los filtros
                </div>
            `;
            return;
        }

        let html = '';
        for (const char of characters) {
            // Determinar clase de estado
            let statusClass = 'unknown';
            const statusText = char.status || 'unknown';
            if (statusText.toLowerCase() === 'alive') statusClass = 'alive';
            else if (statusText.toLowerCase() === 'dead') statusClass = 'dead';
            else statusClass = 'unknown';

            const imageUrl = char.image || 'https://rickandmortyapi.com/api/character/avatar/placeholder.jpeg';

            html += `
                <div class="character-card">
                    <img src="${imageUrl}" alt="${char.name}" loading="lazy">
                    <div class="card-body">
                        <h2>${char.name}</h2>
                        <span class="status-badge ${statusClass}">
                            <span class="dot"></span> ${statusText}
                        </span>
                        <div class="card-footer">
                            <span class="species">${char.species || 'Desconocida'}</span>
                            <span>${char.gender || '—'}</span>
                        </div>
                    </div>
                </div>
            `;
        }
        pokedexContainer.innerHTML = html;
    }

    // -------------------- EVENTOS --------------------

    // Botón de búsqueda
    searchBtn.addEventListener('click', applyFilters);

    // Enter en el input de búsqueda
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            applyFilters();
        }
    });

    // Cambio en el filtro de estado
    statusFilter.addEventListener('change', applyFilters);

    // -------------------- INICIALIZAR --------------------

    // Cargar personajes al iniciar
    fetchCharacters();

})();