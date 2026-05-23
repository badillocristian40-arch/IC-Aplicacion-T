// ===== DOM Ready =====
document.addEventListener('DOMContentLoaded', () => {
    initParticles();
    initNavbar();
    initScrollObserver();
    initRoiCalculator();
    initRouteSimulator();
    initRpaSandbox();
    initSecuritySimulator();
    initRoadmapTimeline();
    initSectionAnimations();
});

// ===== PARTICLES BACKGROUND (HERO) =====
function initParticles() {
    const container = document.getElementById('particles');
    if (!container) return;
    const count = 25;
    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        const size = Math.random() * 80 + 20; // 20px to 100px glow circles
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;

        // Random float animations
        const animDuration = Math.random() * 15 + 10; // 10s to 25s
        const animDelay = Math.random() * -20; // negative delay to start immediately
        particle.style.animation = `float ${animDuration}s ease-in-out infinite`;
        particle.style.animationDelay = `${animDelay}s`;

        container.appendChild(particle);
    }
}

// ===== NAVIGATION BAR SYSTEM =====
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const toggle = document.getElementById('navToggle');
    const links = document.getElementById('navLinks');

    // Add scrolled class on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 40) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Toggle menu
    toggle.addEventListener('click', () => {
        toggle.classList.toggle('active');
        links.classList.toggle('open');
    });

    // Close menu when clicking link
    links.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => {
            toggle.classList.remove('active');
            links.classList.remove('open');
        });
    });

    // Responsive Navbar menu styling on mobile
    const styleMobileMenu = document.createElement('style');
    styleMobileMenu.innerHTML = `
        @media (max-width: 768px) {
            .nav-links {
                position: fixed;
                top: 80px; left: 0; right: 0;
                background: rgba(3, 7, 18, 0.95);
                backdrop-filter: blur(20px);
                flex-direction: column;
                padding: 30px 24px;
                gap: 16px;
                transform: translateY(-120%);
                transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
                border-bottom: 1px solid var(--border);
                box-shadow: var(--shadow);
            }
            .nav-links.open {
                transform: translateY(0);
            }
            .nav-toggle {
                display: flex;
            }
        }
    `;
    document.head.appendChild(styleMobileMenu);
}

// ===== SCROLL ACTIVE LINK SPY =====
function initScrollObserver() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links a');

    window.addEventListener('scroll', () => {
        let current = '';
        const scrollPosition = window.scrollY + 120;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}

// ===== SECTION ANIMATIONS (INTERSECTION OBSERVER) =====
function initSectionAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Trigger comparing bars animations once visible
                if (entry.target.id === 'beneficios') {
                    animateBenefitBars();
                }
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll('.fade-in-observe').forEach(el => observer.observe(el));
}

function animateBenefitBars() {
    document.querySelectorAll('.compare-fill').forEach(fill => {
        const targetWidth = fill.style.width;
        fill.style.width = '0';
        setTimeout(() => {
            fill.style.width = targetWidth;
        }, 100);
    });
}

// ===== SIMULADOR 1: ROI Y AHORRO OPERATIVO =====
let roiChartInstance = null;

function initRoiCalculator() {
    const sliderShipments = document.getElementById('sliderShipments');
    const sliderTime = document.getElementById('sliderTime');
    const sliderCost = document.getElementById('sliderCost');

    const valShipments = document.getElementById('valShipments');
    const valTime = document.getElementById('valTime');
    const valCost = document.getElementById('valCost');

    const metricManualHours = document.getElementById('metricManualHours');
    const metricRpaHours = document.getElementById('metricRpaHours');
    const metricManualCost = document.getElementById('metricManualCost');
    const metricSavings = document.getElementById('metricSavings');

    const summaryParagraph = document.querySelector('.roi-summary p');

    function formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }

    function formatCOP(num) {
        if (num >= 1000000) {
            return `$${(num / 1000000).toFixed(1)}M COP`;
        }
        return `$${formatNumber(num)} COP`;
    }

    function calculateROI() {
        const shipments = parseInt(sliderShipments.value);
        const mins = parseInt(sliderTime.value);
        const costPerHour = parseInt(sliderCost.value);

        // Update sliders visual text
        valShipments.textContent = formatNumber(shipments);
        valTime.textContent = `${mins} min`;
        valCost.textContent = `$${formatNumber(costPerHour)}`;

        // Formulations
        const workingDays = 300; // anual
        const manualHoursYear = Math.round(shipments * (mins / 60) * workingDays);
        const rpaHoursYear = Math.round(manualHoursYear * 0.10); // 90% reduction
        const manualCostYear = manualHoursYear * costPerHour;
        const rpaCostYear = rpaHoursYear * (costPerHour * 0.3); // RPA operational cost is cheaper (license + hosting)
        const savingsYear = manualCostYear - rpaCostYear;

        // Update DOM metrics
        metricManualHours.textContent = `${formatNumber(manualHoursYear)}h`;
        metricRpaHours.textContent = `${formatNumber(rpaHoursYear)}h`;
        metricManualCost.textContent = formatCOP(manualCostYear);
        metricSavings.textContent = formatCOP(savingsYear);

        // Payback Calculation
        const implementationCost = 45000000; // 45 Millones de pesos COP
        const paybackMonths = (implementationCost / savingsYear) * 12;
        const formattedPayback = paybackMonths < 1 ? "Menos de 1 mes" : `${paybackMonths.toFixed(1)} meses`;

        if (summaryParagraph) {
            summaryParagraph.innerHTML = `<i class="fas fa-info-circle text-accent"></i> Con el volumen actual de despachos (${formatNumber(shipments)} envíos diarios), automatizar el ingreso de guías reduce el tiempo operativo anual de <strong>${formatNumber(manualHoursYear)}h</strong> a solo <strong>${formatNumber(rpaHoursYear)}h</strong>. La inversión estimada de $45M COP se recupera en <strong>${formattedPayback}</strong>.`;
        }

        updateRoiChart(manualCostYear, rpaCostYear);
    }

    // Sliders event listeners
    [sliderShipments, sliderTime, sliderCost].forEach(slider => {
        if (slider) {
            slider.addEventListener('input', calculateROI);
        }
    });

    // Initialize Chart
    initRoiChart();
    calculateROI(); // Initial run
}

function initRoiChart() {
    const canvas = document.getElementById('roiChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    roiChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Tradicional (Manual)', 'Optimizado (RPA)'],
            datasets: [{
                label: 'Costo Anual Operativo',
                data: [0, 0],
                backgroundColor: [
                    'rgba(239, 68, 68, 0.75)',  // Red for manual
                    'rgba(234, 179, 8, 0.85)'   // Yellow for RPA
                ],
                borderColor: [
                    '#ef4444',
                    '#eab308'
                ],
                borderWidth: 1.5,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            if (context.parsed.y !== null) {
                                label += new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(context.parsed.y);
                            }
                            return label;
                        }
                    }
                }
            },
            scales: {
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: {
                        color: '#9ca3af',
                        font: { family: 'Outfit' },
                        callback: function (value) {
                            return '$' + (value / 1000000) + 'M';
                        }
                    }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#9ca3af', font: { family: 'Outfit', weight: 'bold' } }
                }
            }
        }
    });
}

function updateRoiChart(manualCost, rpaCost) {
    if (roiChartInstance) {
        roiChartInstance.data.datasets[0].data = [manualCost, rpaCost];
        roiChartInstance.update();
    }
}

// ===== SIMULADOR 2: LOGÍSTICA DE IA (MAPA) =====
function initRouteSimulator() {
    const canvas = document.getElementById('mapCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const btnManual = document.getElementById('btnModeManual');
    const btnAI = document.getElementById('btnModeAI');

    // Elements for metrics
    const valDeliveryTime = document.getElementById('valDeliveryTime');
    const valRouteEfficiency = document.getElementById('valRouteEfficiency');
    const valFuelSavings = document.getElementById('valFuelSavings');

    const barDeliveryTime = document.getElementById('barDeliveryTime');
    const barRouteEfficiency = document.getElementById('barRouteEfficiency');
    const barFuelSavings = document.getElementById('barFuelSavings');

    const overlay = document.getElementById('mapOverlay');
    const overlayPulse = document.getElementById('overlayPulse');
    const overlayText = document.getElementById('overlayText');

    let isAIMode = false;
    let animationFrameId = null;

    // Cities coordinates
    const cities = {
        'Bogotá': { x: 0.50, y: 0.65, color: '#3b82f6' },
        'Medellín': { x: 0.38, y: 0.48, color: '#3b82f6' },
        'Cali': { x: 0.34, y: 0.72, color: '#3b82f6' },
        'Barranquilla': { x: 0.44, y: 0.16, color: '#3b82f6' },
        'Bucaramanga': { x: 0.58, y: 0.42, color: '#3b82f6' }
    };

    // Vehicles on transit
    let vehicles = [];

    function initVehicles() {
        vehicles = [];
        const routes = [
            { from: 'Cali', to: 'Bogotá' },
            { from: 'Medellín', to: 'Bogotá' },
            { from: 'Bogotá', to: 'Bucaramanga' },
            { from: 'Bucaramanga', to: 'Barranquilla' },
            { from: 'Medellín', to: 'Barranquilla' }
        ];

        routes.forEach((route, idx) => {
            vehicles.push({
                from: route.from,
                to: route.to,
                progress: Math.random(), // start at random positions
                speed: 0.003 + Math.random() * 0.002,
                color: isAIMode ? '#06b6d4' : '#ef4444',
                size: 5 + Math.random() * 3
            });
        });
    }

    function drawMap() {
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const w = canvas.width;
        const h = canvas.height;

        // Draw grid lines (High-tech layout background)
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.03)';
        ctx.lineWidth = 1;
        for (let i = 0; i < w; i += 30) {
            ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
        }
        for (let j = 0; j < h; j += 30) {
            ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(w, j); ctx.stroke();
        }

        // Draw logistics path connections
        const routes = [
            ['Cali', 'Bogotá'],
            ['Medellín', 'Bogotá'],
            ['Bogotá', 'Bucaramanga'],
            ['Bucaramanga', 'Barranquilla'],
            ['Medellín', 'Barranquilla']
        ];

        routes.forEach(([c1, c2]) => {
            const node1 = cities[c1];
            const node2 = cities[c2];

            ctx.beginPath();
            if (isAIMode) {
                // AI Mode: Sleek, direct, glowing cyan lines
                ctx.strokeStyle = 'rgba(6, 182, 212, 0.25)';
                ctx.lineWidth = 2;
                ctx.moveTo(node1.x * w, node1.y * h);
                ctx.lineTo(node2.x * w, node2.y * h);
                ctx.stroke();
            } else {
                // Manual Mode: Messy, zig-zagging/wavy orange-red routes
                ctx.strokeStyle = 'rgba(239, 68, 68, 0.2)';
                ctx.lineWidth = 1.5;
                const startX = node1.x * w;
                const startY = node1.y * h;
                const endX = node2.x * w;
                const endY = node2.y * h;

                // Draw a curved line to represent sub-optimal routing
                ctx.moveTo(startX, startY);
                const cpX = (startX + endX) / 2 + (Math.sin(startX) * 30);
                const cpY = (startY + endY) / 2 + (Math.cos(startY) * 30);
                ctx.quadraticCurveTo(cpX, cpY, endX, endY);
                ctx.stroke();
            }
        });

        // Update and draw vehicles
        vehicles.forEach(vehicle => {
            const node1 = cities[vehicle.from];
            const node2 = cities[vehicle.to];

            // Advance progress
            vehicle.progress += isAIMode ? vehicle.speed * 1.8 : vehicle.speed;
            if (vehicle.progress > 1) {
                vehicle.progress = 0; // loop route
            }

            let vx, vy;
            const startX = node1.x * w;
            const startY = node1.y * h;
            const endX = node2.x * w;
            const endY = node2.y * h;

            if (isAIMode) {
                // Direct interpolation
                vx = startX + (endX - startX) * vehicle.progress;
                vy = startY + (endY - startY) * vehicle.progress;
            } else {
                // Curved interpolation (wavy path)
                const cpX = (startX + endX) / 2 + (Math.sin(startX) * 30);
                const cpY = (startY + endY) / 2 + (Math.cos(startY) * 30);

                const t = vehicle.progress;
                vx = (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * cpX + t * t * endX;
                vy = (1 - t) * (1 - t) * startY + 2 * (1 - t) * t * cpY + t * t * endY;
            }

            // Draw vehicle package particle
            ctx.beginPath();
            ctx.arc(vx, vy, vehicle.size, 0, Math.PI * 2);
            ctx.fillStyle = isAIMode ? '#06b6d4' : '#ef4444';

            // Glow effect
            ctx.shadowBlur = isAIMode ? 10 : 0;
            ctx.shadowColor = isAIMode ? '#06b6d4' : 'transparent';

            ctx.fill();
            ctx.shadowBlur = 0; // reset shadow
        });

        // Draw City Nodes
        Object.entries(cities).forEach(([name, coords]) => {
            const nx = coords.x * w;
            const ny = coords.y * h;

            // Node base circle
            ctx.beginPath();
            ctx.arc(nx, ny, 8, 0, Math.PI * 2);
            ctx.fillStyle = '#0f172a';
            ctx.strokeStyle = isAIMode ? '#06b6d4' : '#3b82f6';
            ctx.lineWidth = 3;
            ctx.fill();
            ctx.stroke();

            // Pulsing visual ring
            if (isAIMode) {
                ctx.beginPath();
                ctx.arc(nx, ny, 14 + Math.sin(Date.now() / 200) * 3, 0, Math.PI * 2);
                ctx.strokeStyle = 'rgba(6, 182, 212, 0.15)';
                ctx.stroke();
            }

            // Label text
            ctx.font = 'bold 11px Outfit';
            ctx.fillStyle = '#f3f4f6';
            ctx.textAlign = 'center';
            ctx.fillText(name, nx, ny - 16);
        });

        animationFrameId = requestAnimationFrame(drawMap);
    }

    function resizeCanvas() {
        const parent = canvas.parentElement;
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
        initVehicles();
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas(); // Initial call to size canvas
    drawMap(); // Start loop

    // Toggles logic
    function setManualMode() {
        isAIMode = false;
        btnManual.classList.add('active-manual');
        btnAI.classList.remove('active-ai');

        // Update metrics text
        valDeliveryTime.textContent = "32.4 Horas";
        valRouteEfficiency.textContent = "52%";
        valFuelSavings.textContent = "0%";

        // Update progress fills
        barDeliveryTime.style.width = "85%";
        barDeliveryTime.style.background = "#ef4444";

        barRouteEfficiency.style.width = "52%";
        barRouteEfficiency.style.background = "#ef4444";

        barFuelSavings.style.width = "0%";
        barFuelSavings.style.background = "#ef4444";

        // Update overlay tag
        overlay.className = "map-overlay-info manual-overlay";
        overlayPulse.className = "pulse-dot red";
        overlayText.textContent = "Monitoreando Envío Manual";

        initVehicles();
    }

    function setAIMode() {
        isAIMode = true;
        btnAI.classList.add('active-ai');
        btnManual.classList.remove('active-manual');

        // Update metrics text
        valDeliveryTime.textContent = "14.2 Horas";
        valRouteEfficiency.textContent = "96%";
        valFuelSavings.textContent = "42%";

        // Update progress fills
        barDeliveryTime.style.width = "37%"; // Less time is better
        barDeliveryTime.style.background = "var(--accent)";

        barRouteEfficiency.style.width = "96%";
        barRouteEfficiency.style.background = "var(--accent)";

        barFuelSavings.style.width = "42%";
        barFuelSavings.style.background = "var(--accent)";

        // Update overlay tag
        overlay.className = "map-overlay-info ai-overlay";
        overlayPulse.className = "pulse-dot cyan";
        overlayText.textContent = "Algoritmo IA Trazando Rutas";

        initVehicles();
    }

    btnManual.addEventListener('click', setManualMode);
    btnAI.addEventListener('click', setAIMode);

    // Trigger scroll spy to start visual
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Auto trigger animation demo sequence
                setTimeout(() => {
                    if (!isAIMode) setAIMode();
                }, 2000);
                observer.disconnect();
            }
        });
    }, { threshold: 0.3 });
    observer.observe(document.getElementById('simulador-ia'));
}

// ===== SIMULADOR 3: BOT RPA SANDBOX =====
function initRpaSandbox() {
    const btnRun = document.getElementById('btnRunRpa');
    const terminal = document.getElementById('rpaTerminal');
    const tableRows = document.querySelectorAll('#rpaTable tbody tr');

    const erpGuid = document.getElementById('erpGuid');
    const erpClient = document.getElementById('erpClient');
    const erpCity = document.getElementById('erpCity');
    const erpWeight = document.getElementById('erpWeight');
    const erpDbList = document.getElementById('erpDbList');

    const robotData = [
        { id: 'CO-9081', client: 'M. Rodríguez', city: 'Bogotá', weight: '5.2 kg' },
        { id: 'CO-9082', client: 'S. Gómez', city: 'Medellín', weight: '12.0 kg' },
        { id: 'CO-9083', client: 'F. Morales', city: 'Cali', weight: '1.8 kg' },
        { id: 'CO-9084', client: 'A. Patiño', city: 'Barranquilla', weight: '8.5 kg' },
        { id: 'CO-9085', client: 'C. Pardo', city: 'Bucaramanga', weight: '3.1 kg' }
    ];

    function logTerminal(message, type = 'info') {
        const time = new Date().toLocaleTimeString();
        const line = document.createElement('div');
        line.className = `terminal-line ${type}`;
        line.textContent = `[${time}] ${message}`;
        terminal.appendChild(line);
        terminal.scrollTop = terminal.scrollHeight;
    }

    async function runBot() {
        btnRun.disabled = true;
        btnRun.innerHTML = `<i class="fas fa-spinner fa-spin"></i> <span>Digitalizando...</span>`;

        // Reset ERP DB Preview
        erpDbList.innerHTML = '';

        // Reset rows status
        tableRows.forEach((row, i) => {
            row.className = '';
            const badge = document.getElementById(`status-${i}`);
            badge.className = 'status-badge pending';
            badge.textContent = 'Pendiente';
        });

        logTerminal("BOT: Iniciando digitalización de guías pendientes...", "info");

        for (let i = 0; i < robotData.length; i++) {
            const data = robotData[i];
            const row = document.getElementById(`rpa-row-${i}`);
            const badge = document.getElementById(`status-${i}`);

            // Step 1: Select row in spreadsheet
            row.className = 'active-row';
            badge.className = 'status-badge processing';
            badge.textContent = 'Leyendo';
            logTerminal(`Leyendo datos de Fila ${i + 1}: Guía ${data.id}...`, 'info');
            await delay(800);

            // Step 2: Write into form fields on right ERP (simulate human typing speed)
            logTerminal(`Escribiendo en ERP: ${data.client} -> ${data.city}...`, 'info');

            // Highlight inputs briefly as values populate
            [erpGuid, erpClient, erpCity, erpWeight].forEach(inp => inp.classList.add('success-flash'));
            erpGuid.value = data.id;
            erpClient.value = data.client;
            erpCity.value = data.city;
            erpWeight.value = data.weight;

            await delay(700);
            [erpGuid, erpClient, erpCity, erpWeight].forEach(inp => inp.classList.remove('success-flash'));

            // Step 3: Insert into Destination ERP DB
            const dbItem = document.createElement('div');
            dbItem.className = 'erp-db-item new-entry';
            dbItem.innerHTML = `<span>${data.id} - ${data.client}</span> <span>${data.city} (OK)</span>`;
            erpDbList.insertBefore(dbItem, erpDbList.firstChild);

            logTerminal(`Inserción completa para Guía ${data.id}. Status: HTTP 201 OK`, 'success');

            // Step 4: Mark row as done in sheet
            row.className = 'processed-row';
            badge.className = 'status-badge done';
            badge.textContent = 'Digitalizado';

            await delay(500);
        }

        logTerminal("BOT: Proceso finalizado. 5 guías procesadas con éxito (Ahorro: 15 minutos).", "success");
        btnRun.disabled = false;
        btnRun.innerHTML = `<i class="fas fa-play"></i> <span>Ejecutar Bot RPA</span>`;
    }

    function delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    btnRun.addEventListener('click', runBot);
}

// ===== SIMULADOR 4: SEGURIDAD Y CENTRALIZACIÓN =====
function initSecuritySimulator() {
    const btnEncrypt = document.getElementById('btnEncrypt');
    const container = document.getElementById('secVisualContainer');
    const shield = document.getElementById('secShield');
    const shieldText = document.getElementById('shieldText');
    const destIcon = document.getElementById('destDbIcon');

    const statusTitle = document.getElementById('secStatusTitle');
    const statusDesc = document.getElementById('secStatusDesc');

    let isAnimating = false;

    function startSecurityFlow() {
        if (isAnimating) return;
        isAnimating = true;
        btnEncrypt.disabled = true;
        btnEncrypt.innerHTML = `<i class="fas fa-spinner fa-spin"></i> <span>Encriptando...</span>`;

        // Reset states
        shield.classList.remove('active');
        shieldText.textContent = "Activando Cortafuegos...";
        destIcon.classList.remove('active');

        // Spawn flowing particles
        const particleCount = 18;
        const sourceOffsets = [20, 50, 80]; // percentage X positions for 3 nodes

        for (let i = 0; i < particleCount; i++) {
            setTimeout(() => {
                const p = document.createElement('div');
                p.className = 'security-particle';

                // Randomize source node origins
                const startX = sourceOffsets[Math.floor(Math.random() * 3)];
                p.style.left = `${startX}%`;
                p.style.top = '70px'; // close to node bottom
                container.appendChild(p);

                // Animate downward movement
                animateSecurityParticle(p, startX);
            }, i * 180);
        }

        // Timeline transitions
        setTimeout(() => {
            shield.classList.add('active');
            shieldText.textContent = "SSL/TLS & AES-256 Activo";
            statusTitle.textContent = "Encriptación en Proceso...";
            statusDesc.textContent = "Los paquetes de datos están pasando por el túnel de encriptación segura.";
        }, 600);

        setTimeout(() => {
            destIcon.classList.add('active');
            statusTitle.textContent = "Centralización Exitosa y Segura";
            statusDesc.textContent = "Base de datos cloud consolidada. Datos encriptados en reposo y tránsito con respaldos activos.";

            btnEncrypt.disabled = false;
            btnEncrypt.innerHTML = `<i class="fas fa-check-double"></i> <span>Base de Datos Segura</span>`;
            isAnimating = false;
        }, 4200);
    }

    function animateSecurityParticle(p, startX) {
        const startY = 70;
        const shieldY = 185;
        const destY = 270;
        const destX = 50; // Centralized target X %

        let currentY = startY;
        let currentX = startX;
        let isEncrypted = false;

        const speed = 2.5;

        function step() {
            if (currentY < shieldY) {
                // Move straight down to shield
                currentY += speed;
            } else if (currentY >= shieldY && currentY < destY) {
                // Change color once shield passed
                if (!isEncrypted) {
                    isEncrypted = true;
                    p.style.background = 'var(--accent)';
                    p.style.boxShadow = '0 0 8px var(--accent)';
                }

                // Move towards central target bottom database
                currentY += speed;
                const diffX = destX - startX;
                // linear slide in X as it descends from shield to target
                const pct = (currentY - shieldY) / (destY - shieldY);
                currentX = startX + diffX * pct;
            } else {
                // Hit target DB: destroy particle
                p.remove();
                return;
            }

            p.style.top = `${currentY}px`;
            p.style.left = `${currentX}%`;
            requestAnimationFrame(step);
        }

        requestAnimationFrame(step);
    }

    btnEncrypt.addEventListener('click', startSecurityFlow);
}

// ===== PLAN DE IMPLEMENTACIÓN ROADMAP =====
function initRoadmapTimeline() {
    const cards = [
        document.getElementById('roadmap-card-0'),
        document.getElementById('roadmap-card-1'),
        document.getElementById('roadmap-card-2'),
        document.getElementById('roadmap-card-3')
    ];

    const progressFill = document.getElementById('roadmapProgress');
    const detailsContainer = document.getElementById('roadmapDetails');

    const roadmapDetailsData = [
        {
            title: 'Fase 1: Preparación',
            badge: 'Activa',
            badgeClass: 'phase-label-blue',
            desc: 'Consiste en el diagnóstico profundo de la operación, modelado de la arquitectura de la base de datos cloud y diseño inicial de los bots RPA.',
            tasks: [
                'Levantamiento de diagramas de flujo manual.',
                'Configuración del entorno Azure Database centralizado.',
                'Creación de políticas de encriptación e identificadores de red.',
                'Definición de requerimientos del Bot de carga de guías.'
            ]
        },
        {
            title: 'Fase 2: Revisión',
            badge: 'Planificada',
            badgeClass: 'phase-label-yellow',
            desc: 'Pruebas piloto para el bot de RPA en una sede seleccionada, calibración del motor de ruteo inteligente por IA con datos históricos y auditorías de seguridad.',
            tasks: [
                'Pruebas del RPA ingresando guías simuladas en lote.',
                'Validación del modelo de IA con rutas de Bogotá y Medellín.',
                'Auditoría y pentesting del túnel de encriptación.',
                'Ajustes de latencia de bases de datos centralizadas.'
            ]
        },
        {
            title: 'Fase 3: Puesta en Marcha',
            badge: 'Planificada',
            badgeClass: 'phase-label-yellow',
            desc: 'Migración masiva de bases de datos locales heredadas, despliegue global de bots RPA en terminales de facturación nacional y arranque del ruteo por IA.',
            tasks: [
                'Migración de datos de CRM viejos al servidor Azure.',
                'Instalación del Bot en el 100% de terminales de envíos.',
                'Activación de las API dinámicas de ruteo de flotas.',
                'Establecimiento de redundancias de seguridad activas.'
            ]
        },
        {
            title: 'Fase 4: Capacitación',
            badge: 'Soporte',
            badgeClass: 'phase-label-blue',
            desc: 'Formación exhaustiva a operarios de facturación, despachadores y conductores. Monitoreo del sistema y soporte continuo para optimizar el ROI.',
            tasks: [
                'Manuales de usuario interactivos para el personal.',
                'Talleres presenciales sobre monitoreo del RPA.',
                'Entrenamiento a conductores en uso de rutas de IA.',
                'Apertura de canal de soporte técnico 24/7.'
            ]
        }
    ];

    function activatePhase(idx) {
        cards.forEach((card, i) => {
            if (card) {
                card.classList.remove('active', 'active-yellow');
                if (i === idx) {
                    const isActiveYellow = idx === 1 || idx === 2;
                    card.classList.add(isActiveYellow ? 'active-yellow' : 'active');
                }
            }
        });

        // Adjust progress bar percentage
        if (progressFill) {
            const widthPercent = ((idx + 1) / cards.length) * 100;
            progressFill.style.width = `${widthPercent}%`;
            // Change color profile of progress bar
            if (idx === 1 || idx === 2) {
                progressFill.style.background = 'linear-gradient(90deg, var(--yellow), var(--yellow-dark))';
            } else {
                progressFill.style.background = 'linear-gradient(90deg, var(--yellow), var(--primary-light))';
            }
        }

        // Update details layout
        const data = roadmapDetailsData[idx];
        if (detailsContainer) {
            let taskListHTML = '';
            data.tasks.forEach(task => {
                taskListHTML += `<div class="details-task-item"><i class="fas fa-check-circle"></i> ${task}</div>`;
            });

            detailsContainer.innerHTML = `
                <div class="details-content">
                    <h3>${data.title} <span class="${data.badgeClass}">${data.badge}</span></h3>
                    <p>${data.desc}</p>
                    <div class="details-tasks-grid">
                        ${taskListHTML}
                    </div>
                </div>
            `;
        }
    }

    // Add Click events
    cards.forEach((card, idx) => {
        if (card) {
            card.addEventListener('click', () => activatePhase(idx));
        }
    });

    // Initialize first card active
    activatePhase(0);
}
