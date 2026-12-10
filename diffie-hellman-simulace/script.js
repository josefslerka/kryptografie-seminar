// Modulární umocňování (aby nedošlo k přetečení u velkých čísel)
function modPow(base, exp, mod) {
    let result = 1n;
    base = BigInt(base) % BigInt(mod);
    exp = BigInt(exp);
    mod = BigInt(mod);
    
    while (exp > 0n) {
        if (exp % 2n === 1n) {
            result = (result * base) % mod;
        }
        exp = exp / 2n;
        base = (base * base) % mod;
    }
    return Number(result);
}

function runSimulation() {
    const p = document.getElementById('param-p').valueAsNumber;
    const g = document.getElementById('param-g').valueAsNumber;
    const a = document.getElementById('alice-secret').valueAsNumber;
    const b = document.getElementById('bob-secret').valueAsNumber;
    
    // Validace
    if (![p, g, a, b].every(Number.isSafeInteger) || p < 2 || g < 2 || a < 1 || b < 1) {
        alert('Zadejte kladná celá čísla. Pro p a g použijte alespoň 2.');
        return;
    }
    
    // Krok 1: Výpočet veřejných hodnot
    const A = modPow(g, a, p);
    const B = modPow(g, b, p);
    
    // Krok 2: Výpočet sdílených klíčů
    const K_alice = modPow(B, a, p);
    const K_bob = modPow(A, b, p);
    
    // Zobrazení výpočtů Alice
    document.getElementById('alice-A').innerHTML = `<strong>${A}</strong>`;
    document.getElementById('alice-K').innerHTML = `<strong>${K_alice}</strong>`;
    document.getElementById('alice-result').textContent = `🔑 Klíč: ${K_alice}`;
    
    // Zobrazení výpočtů Bob
    document.getElementById('bob-B').innerHTML = `<strong>${B}</strong>`;
    document.getElementById('bob-K').innerHTML = `<strong>${K_bob}</strong>`;
    document.getElementById('bob-result').textContent = `🔑 Klíč: ${K_bob}`;
    
    // Aktivace výměny
    const exchangeBox = document.getElementById('exchange-box');
    exchangeBox.classList.add('active');
    document.getElementById('ex-A').textContent = A;
    document.getElementById('ex-B').textContent = B;
    
    // Aktivace finálního výsledku
    const finalResult = document.getElementById('final-result');
    finalResult.classList.add('active');
    document.getElementById('final-alice').textContent = K_alice;
    document.getElementById('final-bob').textContent = K_bob;
    
    // Status
    const matchStatus = document.getElementById('match-status');
    if (K_alice === K_bob) {
        matchStatus.className = 'match-status success';
        matchStatus.textContent = `✅ Klíče se shodují! Společný klíč: ${K_alice}`;
    } else {
        matchStatus.className = 'match-status error';
        matchStatus.textContent = '❌ Chyba – klíče se neshodují!';
    }
    
    showEvasView(p, g, A, B);
}

function showEvasView(p, g, alicePublic, bobPublic) {
    const values = { p, g, A: alicePublic, B: bobPublic };
    for (const [label, value] of Object.entries(values)) {
        document.getElementById('att-' + label).textContent = value;
    }
    for (const label of ['g', 'p', 'A']) {
        document.getElementById('equation-' + label).textContent = values[label];
    }
}

function resetSimulation() {
    // Reset výpočtů
    document.getElementById('alice-A').textContent = '?';
    document.getElementById('alice-K').textContent = '?';
    document.getElementById('alice-result').textContent = 'Klíč: ?';
    
    document.getElementById('bob-B').textContent = '?';
    document.getElementById('bob-K').textContent = '?';
    document.getElementById('bob-result').textContent = 'Klíč: ?';
    
    // Reset výměny
    document.getElementById('exchange-box').classList.remove('active');
    document.getElementById('ex-A').textContent = '?';
    document.getElementById('ex-B').textContent = '?';
    
    // Reset finálního výsledku
    document.getElementById('final-result').classList.remove('active');
    document.getElementById('final-alice').textContent = '?';
    document.getElementById('final-bob').textContent = '?';
    
    const matchStatus = document.getElementById('match-status');
    matchStatus.className = 'match-status waiting';
    matchStatus.textContent = 'Čeká na výpočet...';
    
    const p = document.getElementById('param-p').value || '?';
    const g = document.getElementById('param-g').value || '?';
    showEvasView(p, g, '?', '?');
}

// Event listeners
document.getElementById('runBtn').addEventListener('click', runSimulation);
document.getElementById('resetBtn').addEventListener('click', resetSimulation);

// Změněné zadání ještě nemá vypočtený výsledek.
for (const id of ['param-p', 'param-g', 'alice-secret', 'bob-secret']) {
    document.getElementById(id).addEventListener('input', resetSimulation);
}
