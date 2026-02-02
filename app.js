// Initialize the character sheet
document.addEventListener('DOMContentLoaded', function() {
    generateSpellsList();
    generateBackpackGrid();
    generateExpGrid();
    generateEnemiesList();
    setupTabs();
    setupAutoSave();
    setupAttributeCalculations();
    setupCombatCalculations();
    setupMaxChecks();
    loadCharacter();
});

// Toggle options menu
function toggleMenu() {
    const dropdown = document.getElementById('actionsDropdown');
    dropdown.classList.toggle('show');
}

// Roll 1D10
let diceHistory = [];

function rollDice() {
    const resultEl = document.getElementById('diceResult');
    const historyEl = document.getElementById('diceHistory');
    resultEl.classList.remove('crit', 'fail');
    resultEl.classList.add('rolling');
    
    setTimeout(() => {
        const result = Math.floor(Math.random() * 10) + 1;
        
        // Update history with previous result
        const prevResult = resultEl.textContent;
        if (prevResult !== '-') {
            diceHistory.unshift(parseInt(prevResult));
            if (diceHistory.length > 3) {
                diceHistory.pop();
            }
            
            // Render history
            historyEl.innerHTML = diceHistory.map(val => {
                let cls = '';
                if (val === 10) cls = 'hist-crit';
                else if (val === 1) cls = 'hist-fail';
                return `<span class="${cls}">${val}</span>`;
            }).join('');
        }
        
        resultEl.textContent = result;
        resultEl.classList.remove('rolling');
        
        if (result === 10) {
            resultEl.classList.add('crit');
        } else if (result === 1) {
            resultEl.classList.add('fail');
        }
    }, 300);
}

// Close menu when clicking outside
document.addEventListener('click', function(e) {
    const menu = document.querySelector('.actions-menu');
    const dropdown = document.getElementById('actionsDropdown');
    if (!menu.contains(e.target) && dropdown.classList.contains('show')) {
        dropdown.classList.remove('show');
    }
});

// Check if value exceeds max and highlight
function setupMaxChecks() {
    const inputs = document.querySelectorAll('[data-max]');
    inputs.forEach(input => {
        const checkMax = () => {
            const value = parseInt(input.value) || 0;
            const max = parseInt(input.dataset.max);
            if (value > max) {
                input.classList.add('over-max');
            } else {
                input.classList.remove('over-max');
            }
        };
        input.addEventListener('input', checkMax);
        checkMax(); // Check on load
    });
}

// Tab navigation
function setupTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            document.getElementById(tab.dataset.tab).classList.add('active');
        });
    });
}

// Generate spells list (14 slots)
function generateSpellsList() {
    const container = document.getElementById('spellsList');
    for (let i = 1; i <= 14; i++) {
        container.innerHTML += `
            <div class="spell-row">
                <span class="spell-num">${i})</span>
                <input type="text" data-field="hechizo${i}Nombre" placeholder="Nombre">
                <input type="number" data-field="hechizo${i}Dif" placeholder="Dificultad">
            </div>
        `;
    }
}

// Generate backpack grid (12 slots)
function generateBackpackGrid() {
    const container = document.getElementById('backpackGrid');
    for (let i = 1; i <= 12; i++) {
        container.innerHTML += `
            <div class="inventory-slot">
                <span class="slot-num">${i})</span>
                <input type="text" data-field="mochila${i}">
            </div>
        `;
    }
}

// Generate experience grid (E001 to E140)
function generateExpGrid() {
    const container = document.getElementById('expGrid');
    for (let i = 1; i <= 140; i++) {
        const id = String(i).padStart(3, '0');
        container.innerHTML += `
            <div class="exp-cell" data-exp="${i}">E${id}</div>
        `;
    }
    
    // Add click handlers
    container.addEventListener('click', (e) => {
        if (e.target.classList.contains('exp-cell')) {
            e.target.classList.toggle('checked');
            saveCharacter();
        }
    });
}

// Generate enemies list (18 slots)
function generateEnemiesList() {
    const container = document.getElementById('enemiesList');
    for (let i = 1; i <= 18; i++) {
        container.innerHTML += `
            <div class="enemy-row">
                <span>${i})</span>
                <input type="text" data-field="enemigo${i}Nombre">
                <input type="number" data-field="enemigo${i}Vida">
                <input type="text" data-field="enemigo${i}Mod">
            </div>
        `;
    }
}

// Auto-calculate attribute totals
function setupAttributeCalculations() {
    const attrs = ['fue', 'agi', 'des', 'int', 'vol', 'con'];
    attrs.forEach(attr => {
        const baseInput = document.querySelector(`[data-field="${attr}Base"]`);
        const extraInput = document.querySelector(`[data-field="${attr}Extra"]`);
        const totalInput = document.querySelector(`[data-field="${attr}Total"]`);
        
        const calculate = () => {
            const base = parseInt(baseInput.value) || 0;
            const extra = parseInt(extraInput.value) || 0;
            totalInput.value = base + extra;
        };
        
        baseInput.addEventListener('input', calculate);
        extraInput.addEventListener('input', calculate);
    });
}

// Auto-calculate combat totals
function setupCombatCalculations() {
    // TC calculation
    const tcFields = ['tcAtrib', 'tcArma', 'tcEscudo'];
    const tcTotal = document.querySelector('[data-field="tcTotal"]');
    
    tcFields.forEach(field => {
        const input = document.querySelector(`[data-field="${field}"]`);
        input.addEventListener('input', () => {
            let total = 0;
            tcFields.forEach(f => {
                total += parseInt(document.querySelector(`[data-field="${f}"]`).value) || 0;
            });
            tcTotal.value = total;
        });
    });

    // Damage calculation
    const danoFields = ['danoFue', 'danoArma'];
    const danoTotal = document.querySelector('[data-field="danoTotal"]');
    
    danoFields.forEach(field => {
        const input = document.querySelector(`[data-field="${field}"]`);
        input.addEventListener('input', () => {
            let total = 0;
            danoFields.forEach(f => {
                total += parseInt(document.querySelector(`[data-field="${f}"]`).value) || 0;
            });
            danoTotal.value = total;
        });
    });
}

// Auto-save on any input change
function setupAutoSave() {
    document.querySelectorAll('input, textarea').forEach(el => {
        el.addEventListener('change', saveCharacter);
    });
}

// Save character to localStorage
function saveCharacter() {
    const data = {};
    
    // Save all inputs with data-field
    document.querySelectorAll('[data-field]').forEach(el => {
        const field = el.dataset.field;
        if (el.type === 'checkbox') {
            data[field] = el.checked;
        } else if (el.type === 'radio') {
            if (el.checked) {
                data[el.name] = el.value;
            }
        } else {
            data[field] = el.value;
        }
    });

    // Save experience grid
    data.experience = [];
    document.querySelectorAll('.exp-cell.checked').forEach(cell => {
        data.experience.push(parseInt(cell.dataset.exp));
    });

    localStorage.setItem('hojaPersonaje', JSON.stringify(data));
    showToast('Guardado ✓');
}

// Load character from localStorage
function loadCharacter() {
    const saved = localStorage.getItem('hojaPersonaje');
    if (!saved) return;

    try {
        const data = JSON.parse(saved);
        
        // Load all inputs
        document.querySelectorAll('[data-field]').forEach(el => {
            const field = el.dataset.field;
            if (el.type === 'checkbox') {
                el.checked = data[field] || false;
            } else if (el.type === 'radio') {
                el.checked = data[el.name] === el.value;
            } else if (data[field] !== undefined) {
                el.value = data[field];
            }
        });

        // Load experience grid
        if (data.experience) {
            data.experience.forEach(exp => {
                const cell = document.querySelector(`.exp-cell[data-exp="${exp}"]`);
                if (cell) cell.classList.add('checked');
            });
        }

        // Trigger calculations
        document.querySelectorAll('[data-field$="Base"], [data-field$="Extra"]').forEach(el => {
            el.dispatchEvent(new Event('input'));
        });
        ['tcAtrib', 'tcArma', 'tcEscudo', 'danoFue', 'danoArma'].forEach(field => {
            const el = document.querySelector(`[data-field="${field}"]`);
            if (el) el.dispatchEvent(new Event('input'));
        });

        // Trigger max checks
        document.querySelectorAll('[data-max]').forEach(el => {
            el.dispatchEvent(new Event('input'));
        });

    } catch (e) {
        console.error('Error loading character:', e);
    }
}

// Export character to JSON file
function exportCharacter() {
    saveCharacter();
    const data = localStorage.getItem('hojaPersonaje');
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `personaje_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    
    URL.revokeObjectURL(url);
    showToast('Exportado ✓');
}

// Import character from JSON file
function importCharacter(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            localStorage.setItem('hojaPersonaje', JSON.stringify(data));
            loadCharacter();
            showToast('Importado ✓');
        } catch (err) {
            showToast('Error al importar');
        }
    };
    reader.readAsText(file);
    event.target.value = '';
}

// Reset character
function resetCharacter() {
    if (confirm('¿Estás seguro de que quieres reiniciar la hoja? Se perderán todos los datos.')) {
        localStorage.removeItem('hojaPersonaje');
        location.reload();
    }
}

// Toast notification
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
}

// Register Service Worker for offline functionality
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
        .then(reg => console.log('Service Worker registered'))
        .catch(err => console.log('Service Worker registration failed:', err));
}
