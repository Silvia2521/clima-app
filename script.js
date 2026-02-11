// APIs de Open-Meteo
const GEOCODING_API = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_API = 'https://api.open-meteo.com/v1/forecast';

const searchInput = document.getElementById('searchInput');
const btnSearch = document.getElementById('btnSearch');
const loadingDiv = document.getElementById('loadingDiv');
const alertDiv = document.getElementById('alertDiv');
const alertText = document.getElementById('alertText');
const resultsDiv = document.getElementById('resultsDiv');
const weatherDiv = document.getElementById('weatherDiv');

btnSearch.addEventListener('click', function() {
    buscarCiudades();
});

searchInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        buscarCiudades();
    }
});

// ENDPOINT 1: Geocoding API - https://open-meteo.com/en/docs/geocoding-api
// Buscar ciudades por nombre
function buscarCiudades() {
    const ciudad = searchInput.value.trim();
    
    if (ciudad.length < 3) {
        mostrarAlerta('Por favor ingresa al menos 3 caracteres');
        return;
    }
    
    resultsDiv.innerHTML = '';
    weatherDiv.innerHTML = '';
    ocultarAlerta();
    mostrarLoading();
    
    const url = `${GEOCODING_API}?name=${encodeURIComponent(ciudad)}&count=10&language=es&format=json`;
    
    fetch(url)
        .then(response => response.json())
        .then(data => {
            ocultarLoading();
            
            if (data.results && data.results.length > 0) {
                mostrarCiudades(data.results);
                resultsDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            } else {
                mostrarAlerta('No se encontraron ciudades. Intenta con otro nombre');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            ocultarLoading();
            mostrarAlerta('Hubo un error al buscar');
        });
}

function mostrarCiudades(ciudades) {
    let html = '<h5 class="section-title">Resultados de busqueda:</h5>';
    html += '<div class="list-group mb-4">';
    
    ciudades.forEach(ciudad => {
        const pais = ciudad.country || 'Desconocido';
        const region = ciudad.admin1 || '';
        
        html += `
            <div class="list-group-item list-group-item-action city-card" 
                 onclick="obtenerClima(${ciudad.latitude}, ${ciudad.longitude}, '${ciudad.name}', '${pais}')">
                <div class="d-flex w-100 justify-content-between">
                    <h6 class="mb-1">${ciudad.name}</h6>
                    <small class="text-muted">${pais}</small>
                </div>
                ${region ? `<p class="mb-1 text-muted small">${region}</p>` : ''}
                <small class="text-muted">Lat: ${ciudad.latitude.toFixed(2)}, Lon: ${ciudad.longitude.toFixed(2)}</small>
            </div>
        `;
    });
    
    html += '</div>';
    resultsDiv.innerHTML = html;
}

// ENDPOINT 2: Weather Forecast API - https://open-meteo.com/en/docs
// Obtener datos del clima actual
function obtenerClima(lat, lon, nombreCiudad, pais) {
    weatherDiv.innerHTML = '';
    mostrarLoading();
    
    const url = `${FORECAST_API}?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto`;
    
    fetch(url)
        .then(response => response.json())
        .then(data => {
            ocultarLoading();
            
            if (data.current_weather) {
                mostrarDetalleClima(data.current_weather, nombreCiudad, pais);
                weatherDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } else {
                mostrarAlerta('No se pudieron obtener datos del clima');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            ocultarLoading();
            mostrarAlerta('Error al obtener el clima');
        });
}

function mostrarDetalleClima(clima, ciudad, pais) {
    const html = `
        <div class="weather-container">
            <h4 class="text-center mb-3">${ciudad}, ${pais}</h4>
            
            <div class="text-center mb-4">
                <div class="temp-display">${Math.round(clima.temperature)}°C</div>
                <p class="h5">Codigo clima: ${clima.weathercode}</p>
            </div>
            
            <div class="row">
                <div class="col-md-6 mb-3">
                    <div class="weather-detail-box">
                        <p class="mb-0"><strong>Viento</strong></p>
                        <p class="h4 mb-0">${clima.windspeed} km/h</p>
                    </div>
                </div>
                <div class="col-md-6 mb-3">
                    <div class="weather-detail-box">
                        <p class="mb-0"><strong>Direccion</strong></p>
                        <p class="h4 mb-0">${clima.winddirection}°</p>
                    </div>
                </div>
            </div>
            
            <div class="text-center mt-3">
                <small>Ultima actualizacion: ${clima.time}</small>
            </div>
        </div>
    `;
    
    weatherDiv.innerHTML = html;
}

function mostrarLoading() {
    loadingDiv.style.display = 'block';
}

function ocultarLoading() {
    loadingDiv.style.display = 'none';
}

function mostrarAlerta(mensaje) {
    alertText.textContent = mensaje;
    alertDiv.style.display = 'block';
}

function ocultarAlerta() {
    alertDiv.style.display = 'none';
}