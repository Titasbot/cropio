/*=============== SHOW MENU ===============*/
const navMenu = document.getElementById('nav-menu'),
    navToggle = document.getElementById('nav-toggle'),
    navClose = document.getElementById('nav-close')

const OPENWEATHER_API_KEY = 'ce2019549ae6feb97ea6c52a23dc35a0'; // TODO: Replace with your actual OpenWeatherMap API key


// Form Location Widgets Setup
const setupLocationWidget = (prefix, soilSelectId, seasonSelectId, weatherInfoValueId) => {
    const radioAuto = document.querySelectorAll(`input[name="loc-type-${prefix}"][value="auto"]`);
    const radioManual = document.querySelectorAll(`input[name="loc-type-${prefix}"][value="manual"]`);
    const locationInput = document.getElementById(prefix === 'comm' ? 'location-commercial' : 'location-personal');
    const locationSuggestions = document.getElementById(`suggestions-${prefix}`);
    const statusDiv = document.getElementById(`status-${prefix}`);
    const soilSelect = document.getElementById(soilSelectId);
    const seasonSelect = document.getElementById(seasonSelectId);
    const weatherInfoValue = document.getElementById(weatherInfoValueId);

    if (!locationInput || !soilSelect || !seasonSelect || !weatherInfoValue) return;

    const mapSoilToValue = (soilStr) => {
        if (soilStr === "Black Soil") return "black";
        if (soilStr === "Alluvial Soil") return "alluvium";
        if (soilStr === "Laterite Soil") return "laterite";
        if (soilStr === "Desert Soil") return "sandy";
        if (soilStr === "Mountain Soil") return "mountain";
        if (soilStr === "Red Soil") return "red";
        return "";
    };

    const mapWRBToCategory = (wrbClass) => {
        if (!wrbClass) return "Unknown";
        const wrb = wrbClass.toLowerCase();
        if (wrb.includes("vertisol")) return "Black Soil";
        if (wrb.includes("fluvisol") || wrb.includes("gleysol")) return "Alluvial Soil";
        if (wrb.includes("ferralsol") || wrb.includes("plinthosol")) return "Laterite Soil";
        if (wrb.includes("arenosol") || wrb.includes("calcisol") || wrb.includes("gypsisol") || wrb.includes("solonchak") || wrb.includes("solonetz")) return "Desert Soil";
        if (wrb.includes("leptosol") || wrb.includes("cambisol") || wrb.includes("andosol") || wrb.includes("podzol") || wrb.includes("histosol") || wrb.includes("cryosol") || wrb.includes("umbrisol")) return "Mountain Soil";
        if (wrb.includes("acrisol") || wrb.includes("lixisol") || wrb.includes("nitisol") || wrb.includes("alisol") || wrb.includes("luvisol") || wrb.includes("planosol")) return "Red Soil";
        return "Unknown / Other";
    };

    const fetchLocationData = async (lat, lon, placeName) => {
        statusDiv.innerHTML = 'Fetching weather and soil data...';
        try {
            const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric`);
            const data = await response.json();

            let soilTypeStr = "Unknown";
            try {
                const soilResponse = await fetch(`https://rest.isric.org/soilgrids/v2.0/classification/query?lon=${lon}&lat=${lat}&number_classes=1`);
                const soilData = await soilResponse.json();
                if (soilData && soilData.wrb_class_name) {
                    soilTypeStr = mapWRBToCategory(soilData.wrb_class_name);
                }
            } catch (err) {
                console.error("Error fetching soil data:", err);
            }

            if (response.ok) {
                const temp = data.main.temp;
                const humidity = data.main.humidity;
                const name = placeName || data.name;
                
                const currentMonth = new Date().getMonth();
                const isNorthern = lat >= 0;
                let season = "";
                
                if (isNorthern) {
                    if (currentMonth >= 2 && currentMonth <= 4) season = "Spring";
                    else if (currentMonth >= 5 && currentMonth <= 7) season = "Summer";
                    else if (currentMonth >= 8 && currentMonth <= 9) season = "Rainy";
                    else season = "Fall";
                } else {
                    if (currentMonth >= 8 && currentMonth <= 10) season = "Spring";
                    else if (currentMonth === 11 || currentMonth <= 1) season = "Summer";
                    else if (currentMonth >= 2 && currentMonth <= 3) season = "Rainy";
                    else season = "Fall";
                }
                
                if (temp >= 32) season = "Summer";
                else if (temp <= 15) season = "Fall";

                statusDiv.innerHTML = `<span style="color: green;">Data loaded successfully.</span>`;
                
                const soilVal = mapSoilToValue(soilTypeStr);
                if (soilVal) soilSelect.value = soilVal;
                
                if (season) seasonSelect.value = season.toLowerCase();
                weatherInfoValue.textContent = `${Math.round(temp)}°C, ${humidity}%`;
                
                if (name) locationInput.value = name;
            } else {
                statusDiv.innerHTML = `Weather API error: ${data.message}`;
                weatherInfoValue.textContent = '--';
            }
        } catch (error) {
            statusDiv.innerHTML = `Error fetching data.`;
            weatherInfoValue.textContent = '--';
            console.error(error);
        }
    };

    const handleAutoDetect = () => {
        // Keep the same visible location box as manual mode, but lock edits in auto mode.
        locationInput.style.display = 'block';
        locationInput.readOnly = true;
        locationInput.placeholder = 'Detecting your location...';
        locationInput.value = '';
        locationSuggestions.style.display = 'none';
        statusDiv.innerHTML = 'Detecting location...';
        
        const cachedLat = sessionStorage.getItem('cachedLat');
        const cachedLon = sessionStorage.getItem('cachedLon');
        if (cachedLat && cachedLon) {
            fetchLocationData(parseFloat(cachedLat), parseFloat(cachedLon));
            return;
        }

        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    sessionStorage.setItem('cachedLat', position.coords.latitude);
                    sessionStorage.setItem('cachedLon', position.coords.longitude);
                    fetchLocationData(position.coords.latitude, position.coords.longitude);
                },
                (error) => {
                    statusDiv.innerHTML = 'Geolocation error. Please try manual input.';
                    locationInput.readOnly = false;
                    locationInput.placeholder = 'Enter your location';
                }
            );
        } else {
            statusDiv.innerHTML = 'Geolocation not supported.';
            locationInput.readOnly = false;
            locationInput.placeholder = 'Enter your location';
        }
    };

    radioAuto.forEach(r => r.addEventListener('change', () => {
        if (r.checked) handleAutoDetect();
    }));

    radioManual.forEach(r => r.addEventListener('change', () => {
        if (r.checked) {
            locationInput.style.display = 'block';
            locationInput.readOnly = false;
            locationInput.placeholder = 'Enter your location';
            locationInput.value = '';
            statusDiv.innerHTML = '';
            weatherInfoValue.textContent = '--';
        }
    }));

    let timeoutId;
    locationInput.addEventListener('input', (e) => {
        clearTimeout(timeoutId);
        const query = e.target.value.trim();
        if (!query) {
            locationSuggestions.style.display = 'none';
            return;
        }
        
        timeoutId = setTimeout(async () => {
            try {
                const response = await fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${OPENWEATHER_API_KEY}`);
                const data = await response.json();
                
                if (data && data.length > 0) {
                    locationSuggestions.innerHTML = '';
                    data.forEach(place => {
                        const li = document.createElement('li');
                        li.style.padding = '.5rem';
                        li.style.cursor = 'pointer';
                        li.style.borderBottom = '1px solid var(--text-color-light)';
                        li.textContent = `${place.name}${place.state ? ', ' + place.state : ''}, ${place.country}`;
                        
                        li.addEventListener('mouseenter', () => { li.style.backgroundColor = 'var(--first-color-light)'; });
                        li.addEventListener('mouseleave', () => { li.style.backgroundColor = 'transparent'; });
                        li.addEventListener('click', () => {
                            locationInput.value = li.textContent;
                            locationSuggestions.style.display = 'none';
                            fetchLocationData(place.lat, place.lon, place.name);
                        });
                        locationSuggestions.appendChild(li);
                    });
                    locationSuggestions.style.display = 'block';
                } else {
                    locationSuggestions.style.display = 'none';
                }
            } catch (error) {
                console.error('Error fetching geocoding data:', error);
            }
        }, 500);
    });

    document.addEventListener('click', (e) => {
        if (locationInput && !locationInput.contains(e.target) && !locationSuggestions.contains(e.target)) {
            locationSuggestions.style.display = 'none';
        }
    });
};

setupLocationWidget('comm', 'soil-type-commercial', 'season-commercial', 'weather-info-commercial');
setupLocationWidget('pers', 'soil-type', 'season', 'weather-info-personal');

/*===== MENU SHOW =====*/
/* Validate if constant exists */
if (navToggle) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.add('show-menu')
    })
}

/*===== MENU HIDDEN =====*/
/* Validate if constant exists */
if (navClose) {
    navClose.addEventListener('click', () => {
        navMenu.classList.remove('show-menu')
    })
}

/*=============== REMOVE MENU MOBILE ===============*/
const navLink = document.querySelectorAll('.nav__link')

function linkAction() {
    const navMenu = document.getElementById('nav-menu')
    // When we click on each nav__link, we remove the show-menu class
    navMenu.classList.remove('show-menu')
}
navLink.forEach(n => n.addEventListener('click', linkAction))

/*=============== CHANGE BACKGROUND HEADER ===============*/
function scrollHeader() {
    const header = document.getElementById('header')
    // When the scroll is greater than 80 viewport height, add the scroll-header class to the header tag
    if (this.scrollY >= 80) header.classList.add('scroll-header'); else header.classList.remove('scroll-header')
}
window.addEventListener('scroll', scrollHeader)

/*=============== QUESTIONS ACCORDION ===============*/
function setAccordionState(item, shouldOpen) {
    const accordionContent = item?.querySelector('.questions__content')
    if (!accordionContent) return

    if (shouldOpen) {
        item.classList.add('accordion-open')
        accordionContent.style.height = `${accordionContent.scrollHeight}px`
    } else {
        item.classList.remove('accordion-open')
        accordionContent.style.height = '0px'
    }
}

function initQuestionsAccordion() {
    const questionsContainer = document.querySelector('.questions__container')
    if (!questionsContainer) return

    // Event delegation keeps the accordion working even if the DOM structure changes.
    questionsContainer.addEventListener('click', (event) => {
        const header = event.target.closest('.questions__header')
        if (!header || !questionsContainer.contains(header)) return

        const item = header.closest('.questions__item')
        if (!item) return

        const openItem = questionsContainer.querySelector('.questions__item.accordion-open')
        const shouldOpen = !item.classList.contains('accordion-open')

        if (openItem && openItem !== item) {
            setAccordionState(openItem, false)
        }

        setAccordionState(item, shouldOpen)
    })

    // Keep opened panel height in sync on resize.
    window.addEventListener('resize', () => {
        const openItem = questionsContainer.querySelector('.questions__item.accordion-open')
        if (!openItem) return
        const openContent = openItem.querySelector('.questions__content')
        if (openContent) {
            openContent.style.height = `${openContent.scrollHeight}px`
        }
    })
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initQuestionsAccordion)
} else {
    initQuestionsAccordion()
}

/*=============== SCROLL SECTIONS ACTIVE LINK ===============*/
const sections = document.querySelectorAll('section[id]')

function scrollActive() {
    const scrollY = window.pageYOffset

    sections.forEach(current => {
        const sectionHeight = current.offsetHeight,
            sectionTop = current.offsetTop - 58,
            sectionId = current.getAttribute('id')

        const navSectionLink = document.querySelector('.nav__menu a[href*=' + sectionId + ']')
        if (!navSectionLink) return

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            navSectionLink.classList.add('active-link')
        } else {
            navSectionLink.classList.remove('active-link')
        }
    })
}
window.addEventListener('scroll', scrollActive)

/*=============== SHOW SCROLL UP ===============*/
function scrollUp() {
    const scrollUp = document.getElementById('scroll-up');
    // When the scroll is higher than 400 viewport height, add the show-scroll class to the a tag with the scroll-top class
    if (this.scrollY >= 400) scrollUp.classList.add('show-scroll'); else scrollUp.classList.remove('show-scroll')
}
window.addEventListener('scroll', scrollUp)
const signUp = document.getElementById('sign-up'),
    signIn = document.getElementById('sign-in'),
    loginIn = document.getElementById('login-in'),
    loginUp = document.getElementById('login-up')


if (signUp && signIn && loginIn && loginUp) {
    signUp.addEventListener('click', () => {
        // Remove classes first if they exist
        loginIn.classList.remove('block')
        loginUp.classList.remove('none')

        // Add classes
        loginIn.classList.toggle('none')
        loginUp.classList.toggle('block')
    })

    signIn.addEventListener('click', () => {
        // Remove classes first if they exist
        loginIn.classList.remove('none')
        loginUp.classList.remove('block')

        // Add classes
        loginIn.classList.toggle('block')
        loginUp.classList.toggle('none')
    })
}

// ==================== DARK MODE ====================
const themeButton = document.getElementById('theme-button');
const darkThemeClass = 'dark-theme';

// Load saved theme
const savedTheme = localStorage.getItem('selected-theme');
if (savedTheme === 'dark' && document.body.classList) {
    document.body.classList.add(darkThemeClass);
} else {
    document.body.classList.remove(darkThemeClass);
}

// Toggle theme on button click
if (themeButton) {
    themeButton.addEventListener('click', () => {
        document.body.classList.toggle(darkThemeClass);
        const currentTheme = document.body.classList.contains(darkThemeClass) ? 'dark' : 'light';
        localStorage.setItem('selected-theme', currentTheme);
    });
}

/*=============== SCROLL REVEAL ANIMATION ===============*/
if (typeof ScrollReveal === 'function') {
    const sr = ScrollReveal({
        origin: 'top',
        distance: '60px',
        duration: 2500,
        delay: 400,
        // reset: true
    })

    sr.reveal(`.home__data`)
    sr.reveal(`.home__img`, { delay: 500 })
    sr.reveal(`.home__social`, { delay: 600 })
    sr.reveal(`.about__img, .contact__box`, { origin: 'left' })
    sr.reveal(`.about__data, .contact__form`, { origin: 'right' })
    sr.reveal(`.steps__card, .product__card, .questions__group, .login__img, .footer`, { interval: 100 })
}
