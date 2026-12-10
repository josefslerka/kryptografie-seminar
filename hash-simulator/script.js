'use strict';

const byId = id => document.getElementById(id);
const sides = ['a', 'b'];
const encoder = new TextEncoder();
const format = new Intl.NumberFormat('cs-CZ');
let revision = 0;

function fileMode() {
    return location.hash === '#soubory';
}

function bitDifferences(a, b) {
    let count = 0;
    for (let i = 0; i < a.length; i++) {
        let different = a[i] ^ b[i];
        while (different !== 0) {
            different &= different - 1;
            count++;
        }
    }
    return count;
}

function status(title, detail = '') {
    byId('comparison').textContent = title;
    byId('comparison-detail').textContent = detail;
}

async function update() {
    const current = ++revision;
    const files = fileMode();
    status('Počítám otisky…');
    const inputs = sides.map(side => files ? byId('file-' + side).files[0] : encoder.encode(byId('text-' + side).value));
    const jobs = inputs.map(async (input, i) => {
        const side = sides[i];
        const field = byId('digest-' + side);
        const size = byId('size-' + side);
        if (!input) {
            field.textContent = 'Zatím bez souboru';
            size.textContent = '';
            return null;
        }
        size.textContent = 'Délka v bajtech · ' + format.format(files ? input.size : input.byteLength);
        field.textContent = 'Počítám…';
        try {
            const bytes = files ? await input.arrayBuffer() : input;
            const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
            if (current === revision) {
                field.textContent = Array.from(digest, value => value.toString(16).padStart(2, '0')).join('');
            }
            return digest;
        } catch {
            if (current === revision) field.textContent = 'Otisk se nepodařilo spočítat.';
            throw new Error('digest unavailable');
        }
    });
    try {
        const [left, right] = await Promise.all(jobs);
        if (current !== revision) return;
        if (!left || !right) {
            status('Vyberte oba soubory pro porovnání.', 'Každý vybraný soubor dostane vlastní otisk.');
            return;
        }
        const differences = bitDifferences(left, right);
        const detail = 'Odlišných bitů v otisku je ' + differences + ' z 256.';
        if (differences === 0) {
            status('Otisky se shodují.', detail + ' Stejná data dávají stejný otisk.');
        } else {
            status('Otisky se liší.', detail + ' Máme důkaz, že se liší i vstupní data.');
        }
    } catch {
        if (current !== revision) return;
        const help = globalThis.crypto?.subtle ? 'Zkuste znovu vybrat soubor nebo upravit text.' : 'Otevřete tuto stránku přes HTTPS nebo na localhostu, aby prohlížeč zpřístupnil SHA-256.';
        status('Výpočet se nezdařil.', help);
    }
}

function showMode() {
    const files = fileMode();
    const active = byId(files ? 'file-link' : 'text-link');
    const inactive = byId(files ? 'text-link' : 'file-link');
    active.setAttribute('aria-current', 'page');
    inactive.removeAttribute('aria-current');
    byId('mode-title').textContent = files ? 'Otisky dvou souborů' : 'Dvě zprávy o stipendiu';
    byId('mode-help').textContent = files
        ? 'Vyberte dvě kopie souboru, třeba rozhodnutí v PDF. Prohlížeč přečte jejich obsah přímo na vašem zařízení. Přejmenování souboru se do otisku nepromítne.'
        : 'Upravte jeden z textů. SHA-256 spočítá otisk z přesných bajtů zápisu UTF-8 včetně mezer a odřádkování.';
    byId('text-actions').hidden = files;
    for (const side of sides) {
        const first = side === 'a';
        byId('label-' + side).htmlFor = (files ? 'file-' : 'text-') + side;
        byId('label-' + side).textContent = files ? (first ? 'První soubor' : 'Druhý soubor') : (first ? 'První zpráva' : 'Druhá zpráva');
        byId('text-' + side).hidden = files;
        byId('file-' + side).hidden = !files;
    }
    update();
}

for (const side of sides) {
    byId('text-' + side).addEventListener('input', update);
    byId('file-' + side).addEventListener('change', update);
}
byId('same').addEventListener('click', () => {
    byId('text-b').value = byId('text-a').value;
    update();
});
byId('space').addEventListener('click', () => {
    byId('text-b').value = byId('text-a').value + ' ';
    update();
});
byId('restore').addEventListener('click', () => {
    for (const side of sides) {
        const input = byId('text-' + side);
        input.value = input.defaultValue;
    }
    update();
});
window.addEventListener('hashchange', showMode);
showMode();
