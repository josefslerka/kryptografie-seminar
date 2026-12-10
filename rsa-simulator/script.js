'use strict';

const p = 11;
const q = 17;
const modulus = p * q;
const publicExponent = 7;
const privateExponent = 23;
const firstMessage = 'A'.charCodeAt(0);
const secondEnvelope = 86;
const byId = id => document.getElementById(id);
const fmt = value => value.toLocaleString('cs-CZ');
const power = (base, exponent) => `${base}<sup>${exponent}</sup>`;
const equation = expression => `<p class="equation">${expression}</p>`;

// Všechny součiny v této ukázce jsou nejvýše 186 × 186.
function calculate(base, exponent) {
    const rows = [{ power: 1, remainder: base % modulus }];
    for (let count = 2; count <= exponent; count *= 2) {
        const previous = rows[rows.length - 1].remainder;
        const product = previous * previous;
        rows.push({ power: count, previous, product, quotient: Math.floor(product / modulus), remainder: product % modulus });
    }
    const selected = rows.filter(row => (exponent & row.power) !== 0).reverse();
    let value = selected[0].remainder;
    const products = [];
    for (const row of selected.slice(1)) {
        const product = value * row.remainder;
        products.push({ left: value, right: row.remainder, product, quotient: Math.floor(product / modulus), remainder: product % modulus });
        value = product % modulus;
    }
    return { rows, selected, products, value };
}

function powersTable(rows) {
    const body = rows.map(row => {
        const operation = row.power === 1 ? 'Výchozí číslo' : `${row.previous} × ${row.previous} = ${fmt(row.product)}`;
        return `<tr><td>${row.power}</td><td>${operation}</td><td><strong>${row.remainder}</strong></td></tr>`;
    }).join('');
    return `<table aria-label="Tabulka mocnin a zbytků"><thead><tr><th>Počet činitelů</th><th>Výpočet</th><th>Zbytek</th></tr></thead><tbody>${body}</tbody></table>`;
}

function productTable(calculation) {
    const body = calculation.products.map(row => `<tr><td>${row.left} × ${row.right} = ${fmt(row.product)}</td><td>${fmt(row.product)} − ${row.quotient} × ${modulus} = <strong>${row.remainder}</strong></td></tr>`).join('');
    return `<table aria-label="Spojení vybraných zbytků"><thead><tr><th>Co násobíme</th><th>Co zbude po odečtení celých skupin</th></tr></thead><tbody>${body}</tbody></table>`;
}

const bob = calculate(firstMessage, publicExponent);
const alice = calculate(bob.value, privateExponent);

function squareStep(person, calculation, index) {
    const row = calculation.rows[index];
    let cue = `V minulém řádku byl zbytek <strong>${row.previous}</strong>. Když ho vynásobíme sebou samým, máme dvakrát tolik činitelů.`;
    if (index === 1) cue = `První dvojice jsou dvě stejná čísla. Do součinu ${fmt(row.product)} se vejde ${row.quotient} celých skupin po 187. Odečteme je.`;
    if (row.power === 8) cue += ' Tento řádek ještě potřebujeme, abychom v příštím kroku získali šestnáctku.';
    return {
        label: `${person} · řádek ${row.power}`,
        title: `${person} počítá zbytek pro ${row.power} ${row.power <= 4 ? 'činitele' : 'činitelů'}`,
        phase: person === 'Bob' ? 'number' : 'opening',
        html: `<p>${cue}</p>${equation(`${fmt(row.product)} − ${row.quotient} × 187 = ${row.remainder}`)}${powersTable(calculation.rows.slice(0, index + 1))}`
    };
}

const steps = [
    {
        label: 'Alice připraví klíče', title: 'Komu patří oba klíče?', phase: 'keys',
        html: `<p>Oba jsou Aliciny. Bobovi pošle veřejný klíč k vložení dopisu do schránky. Soukromý si nechá k jejímu otevření.</p>
            <table><thead><tr><th>Alicin klíč</th><th>Čísla</th><th>Kdo ho použije</th></tr></thead><tbody>
            <tr><td>Veřejný</td><td>(187, 7)</td><td>Bob při šifrování pro Alici</td></tr>
            <tr><td>Soukromý</td><td>(187, 23)</td><td>Alice při otevírání</td></tr></tbody></table>
            <details><summary>Odkud se vzala tahle čísla?</summary><p>Alice vybrala prvočísla 11 a 17. Jejich součin je 187. Pomocné číslo pro tvorbu klíčů je (11 − 1) × (17 − 1) = 160. Čísla 7 a 23 k sobě pasují, protože 7 × 23 = 161 a po dělení 160 zůstává jedna. Se zprávou už počítáme zbytky po dělení 187.</p></details>`
    },
    {
        label: 'A jako číslo', title: 'Jak vložíme písmeno do výpočtu?', phase: 'number',
        html: `<p>Bob v tabulce znaků ASCII najde velké A. Stejnou tabulku má i Alice.</p>${equation('A → 65 → 01000001')}<p>Číslo 65 je zápis písmene. V osmi bitech ho vidíte vpravo. K šifrování teď Bob vezme Alicin veřejný klíč.</p>`
    },
    {
        label: 'Sedm činitelů', title: 'Co s číslem 65 udělá Bob?', phase: 'number',
        html: `<p>Ve veřejném klíči <strong>(187, 7)</strong> říká sedmička, kolik pětašedesátek vynásobit. Číslo 187 udává, po jak velkých skupinách budeme počítat zbytek.</p>${equation(`${power(65,7)} mod 187 = ?`)}<p>Sedm si rozdělíme na <strong>4 + 2 + 1</strong>. Nejdřív si připravíme zbytek pro dvě pětašedesátky, z něj dostaneme čtyři. Jednu už máme.</p>`
    },
    squareStep('Bob', bob, 1),
    squareStep('Bob', bob, 2),
    {
        label: 'Bob odešle číslo', title: 'Co pojede v obálce?', phase: 'sent',
        html: `<p>Pro <strong>4 + 2 + 1</strong> si Bob vezme zbytky <strong>${bob.selected.map(r=>r.remainder).join(', ')}</strong>. Po každém násobení opět stačí zbytek.</p>${productTable(bob)}${equation(`${power(65,7)} mod 187 = ${bob.value}`)}<p>Bob pošle Alici <strong>${bob.value}</strong>. Jeho tabulka s mezivýpočty zůstává doma.</p>`
    },
    {
        label: 'Alice otevírá obálku', title: 'Teď je na řadě Alice', phase: 'opening',
        html: `<p>Alice dostala číslo <strong>${bob.value}</strong>. Vezme si svůj soukromý klíč <strong>(187, 23)</strong>.</p>${equation(`${power(bob.value,23)} mod 187 = ?`)}<p>Třiadvacet činitelů sestavíme jako <strong>16 + 4 + 2 + 1</strong>. Zbytky získáme postupným zdvojováním počtu činitelů.</p>`
    },
    ...alice.rows.slice(1).map((_, i) => squareStep('Alice', alice, i + 1)),
    {
        label: 'Alice složí součin', title: 'Které zbytky má Alice vynásobit?', phase: 'opening',
        html: `<p>Počty činitelů sečteme jako <strong>16 + 4 + 2 + 1</strong>. Jejich zbytky <strong>${alice.selected.map(r=>r.remainder).join(', ')}</strong> mezi sebou vynásobíme. Osmičku jsme potřebovali cestou k šestnáctce.</p>${productTable(alice)}${equation(`${power(bob.value,23)} mod 187 = ${alice.value}`)}`
    },
    {
        label: 'Přečtený dopis', title: 'Co se Alice z obálky dozvěděla?', phase: 'read',
        html: `<p>Z výpočtu vyšlo <strong>${alice.value}</strong>. Alice se vrátí do tabulky ASCII a přečte <strong>A</strong>.</p>${equation(`A → ${firstMessage} → ${bob.value} → ${alice.value} → A`)}<p>Přes síť šlo jen prostřední číslo. Alicin veřejný klíč mohl použít i jiný odesílatel. K tvrzení, že dopis poslal právě Bob, by Alice potřebovala další doklad.</p><p class="small">Počítali jsme s malými klíči jako na papíře. Skutečné šifrovací schéma RSA zpracuje zprávu s náhodnou hodnotou a používá velké klíče.</p>`
    }
];

let stepIndex = 0;
const jump = byId('jump');
for (const [index, step] of steps.entries()) jump.add(new Option(`${index + 1}. ${step.label}`, String(index)));
function showStep(index) {
    stepIndex = index;
    const step = steps[index];
    jump.value = String(index);
    byId('counter').textContent = `Krok ${index + 1} z ${steps.length}`;
    byId('progress').max = steps.length;
    byId('progress').value = index + 1;
    byId('route-bob').textContent = step.phase === 'keys' ? 'Písmeno A' : 'A jako číslo 65';
    const sent = ['sent','opening','read'].includes(step.phase);
    byId('route-mail').textContent = sent ? String(bob.value) : 'Zatím nic';
    byId('route-alice').textContent = step.phase === 'read' ? 'Čte písmeno A' : sent ? 'Obálka ' + bob.value : 'Má oba klíče';
    byId('stage').innerHTML = `<h2>${step.title}</h2>${step.html}`;
    byId('back').disabled = index === 0;
    byId('next').textContent = index === steps.length - 1 ? 'Přejít k vlastnímu dopisu →' : 'Další krok →';
}
byId('back').addEventListener('click', () => showStep(stepIndex - 1));
byId('next').addEventListener('click', () => {
    if (stepIndex === steps.length - 1) location.hash = 'uloha';
    else showStep(stepIndex + 1);
});
jump.addEventListener('change', () => showStep(Number(jump.value)));

const form = byId('answer');
const fields = form.elements;
const choice = () => Number(fields.namedItem('exponent').value);
function feedback(id, text, retry = false) {
    const el = byId(id);
    el.textContent = text;
    el.dataset.state = retry ? 'retry' : 'ok';
}
function refreshAttempt() {
    const exponent = choice();
    byId('attempt-equation').innerHTML = `${power(secondEnvelope,exponent || '?')} mod ${modulus} = ?`;
    if (exponent) {
        const c = calculate(secondEnvelope, exponent);
        const counts = c.selected.map(row => row.power).join(' + ');
        byId('hint-table').innerHTML = powersTable(c.rows) + `<p>Pro ${exponent} vyberte řádky <strong>${counts}</strong>. Vynásobte jejich zbytky a po každém násobení můžete znovu vzít zbytek.</p>`;
    } else {
        byId('hint-table').textContent = 'Nejdřív zvolte klíč. Pak si tu můžete porovnat řádky vašeho výpočtu.';
    }
    feedback('attempt-result','');
    feedback('reverse-result','');
    byId('reverse').hidden = true;
    byId('coincidence').open = false;
    byId('coincidence').hidden = true;
}
form.addEventListener('input',refreshAttempt);
form.addEventListener('submit',event => {
    event.preventDefault();
    refreshAttempt();
    const result = calculate(secondEnvelope, choice()).value;
    if (fields.namedItem('number').valueAsNumber !== result) {
        feedback('attempt-result','Pro zvolený klíč vychází jiný zbytek. Otevřete nápovědu s tabulkou a najděte první řádek, kde se vaše čísla rozcházejí.', true);
        return;
    }
    if (fields.namedItem('letter').value !== String.fromCharCode(result)) {
        feedback('attempt-result','Zbytek pro zvolený klíč sedí. Zkontrolujte písmeno podle řádku ASCII včetně jeho velikosti.',true);
        return;
    }
    feedback('attempt-result','Výpočet i čtení ASCII pro zvolený klíč sedí. Teď ověřte, jestli by Bob z vašeho písmene opravdu odeslal 86.');
    byId('reverse').hidden = false;
});
byId('reverse').addEventListener('click', () => {
    const value = fields.namedItem('number').valueAsNumber;
    const back = calculate(value,publicExponent).value;
    if (back !== secondEnvelope) {
        feedback('reverse-result',`${value}⁷ mod 187 = ${back}. Na obálce bylo 86. Veřejný klíč používá Bob při odesílání. Který klíč drží Alice, když dopis otevírá? Změňte volbu a zkuste výpočet znovu.`,true);
    } else {
        feedback('reverse-result',`${value}⁷ mod 187 = ${back}. To je číslo z obálky. Alice svým soukromým klíčem přečetla písmeno ${String.fromCharCode(value)}.`);
        const bPrivate = calculate(110,privateExponent).value;
        const bPublic = calculate(110,publicExponent).value;
        byId('coincidence-body').textContent = `U této obálky oba pokusy dají B. Platí 110²³ mod 187 = ${bPrivate} i 110⁷ mod 187 = ${bPublic}. Alice vybírá svůj soukromý klíč podle toho, že právě otevírá dopis určený pro ni.`;
        byId('coincidence').hidden = false;
    }
    byId('reverse').hidden = true;
});
byId('retry').addEventListener('click',()=>{
    form.reset();
    byId('hint-one').open = false;
    byId('hint-two').open = false;
    refreshAttempt();
    form.querySelector('input').focus();
});
function showMode() {
    const exercise = location.hash === '#uloha';
    byId('guide-panel').hidden = exercise;
    byId('exercise-panel').hidden = !exercise;
    const active = byId(exercise ? 'exercise-link' : 'guide-link');
    const inactive = byId(exercise ? 'guide-link' : 'exercise-link');
    active.setAttribute('aria-current','page');
    inactive.removeAttribute('aria-current');
}
window.addEventListener('hashchange', showMode);
showStep(0);
refreshAttempt();
showMode();
