// Vigenère Cipher Simulator

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// DOM Elements
const keyInput = document.getElementById('key');
const inputText = document.getElementById('inputText');
const outputText = document.getElementById('outputText');
const encryptBtn = document.getElementById('encryptBtn');
const decryptBtn = document.getElementById('decryptBtn');
const stepByStep = document.getElementById('stepByStep');
const tabulaRecta = document.getElementById('tabulaRecta');

let mode = 'encrypt';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    createTabulaRecta();
    processText();
    
    // Event listeners
    keyInput.addEventListener('input', processText);
    inputText.addEventListener('input', processText);
    
    encryptBtn.addEventListener('click', () => {
        mode = 'encrypt';
        encryptBtn.classList.add('active');
        decryptBtn.classList.remove('active');
        processText();
    });
    
    decryptBtn.addEventListener('click', () => {
        mode = 'decrypt';
        decryptBtn.classList.add('active');
        encryptBtn.classList.remove('active');
        processText();
    });
});

// Create Tabula Recta (Vigenère Square)
function createTabulaRecta() {
    let html = '<table><tr><th></th>';
    
    // Header row
    for (let i = 0; i < 26; i++) {
        html += `<th>${ALPHABET[i]}</th>`;
    }
    html += '</tr>';
    
    // Data rows
    for (let row = 0; row < 26; row++) {
        html += `<tr><th>${ALPHABET[row]}</th>`;
        for (let col = 0; col < 26; col++) {
            const char = ALPHABET[(row + col) % 26];
            html += `<td data-row="${row}" data-col="${col}">${char}</td>`;
        }
        html += '</tr>';
    }
    
    html += '</table>';
    tabulaRecta.innerHTML = html;
}

// Highlight cell in Tabula Recta
function highlightTabulaRecta(keyChar, plainChar, cipherChar) {
    // Clear previous highlights
    document.querySelectorAll('.tabula-recta td').forEach(td => {
        td.classList.remove('highlight-row', 'highlight-col', 'highlight-cell');
    });
    
    if (!keyChar || !plainChar) return;
    
    const keyIndex = ALPHABET.indexOf(keyChar.toUpperCase());
    const plainIndex = ALPHABET.indexOf(plainChar.toUpperCase());
    
    if (keyIndex === -1 || plainIndex === -1) return;
    
    // Highlight row and column
    document.querySelectorAll('.tabula-recta td').forEach(td => {
        const row = parseInt(td.dataset.row);
        const col = parseInt(td.dataset.col);
        
        if (row === keyIndex) {
            td.classList.add('highlight-row');
        }
        if (col === plainIndex) {
            td.classList.add('highlight-col');
        }
        if (row === keyIndex && col === plainIndex) {
            td.classList.add('highlight-cell');
        }
    });
}

// Vigenère cipher function
function vigenere(text, key, encrypt = true) {
    if (!key) return { result: '', steps: [] };
    
    const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, '');
    if (cleanKey.length === 0) return { result: '', steps: [] };
    
    let result = '';
    let steps = [];
    let keyIndex = 0;
    
    for (let i = 0; i < text.length; i++) {
        const char = text[i].toUpperCase();
        
        if (ALPHABET.includes(char)) {
            const keyChar = cleanKey[keyIndex % cleanKey.length];
            const shift = ALPHABET.indexOf(keyChar);
            const charIndex = ALPHABET.indexOf(char);
            
            let newIndex;
            if (encrypt) {
                newIndex = (charIndex + shift) % 26;
            } else {
                newIndex = (charIndex - shift + 26) % 26;
            }
            
            const newChar = ALPHABET[newIndex];
            result += newChar;
            
            steps.push({
                original: char,
                keyChar: keyChar,
                shift: shift,
                result: newChar,
                isLetter: true
            });
            
            keyIndex++;
        } else {
            result += char;
            steps.push({
                original: char,
                keyChar: '',
                shift: 0,
                result: char,
                isLetter: false
            });
        }
    }
    
    return { result, steps };
}

// Process and display results
function processText() {
    const text = inputText.value;
    const key = keyInput.value;
    
    const { result, steps } = vigenere(text, key, mode === 'encrypt');
    outputText.value = result;
    
    // Display step by step
    displaySteps(steps);
    
    // Highlight first letter in tabula recta
    if (steps.length > 0 && steps[0].isLetter) {
        const step = steps[0];
        if (mode === 'encrypt') {
            highlightTabulaRecta(step.keyChar, step.original, step.result);
        } else {
            highlightTabulaRecta(step.keyChar, step.result, step.original);
        }
    }
}

// Display step-by-step visualization
function displaySteps(steps) {
    stepByStep.innerHTML = '';
    
    steps.forEach((step, index) => {
        const div = document.createElement('div');
        div.className = 'step' + (step.isLetter ? '' : ' space');
        
        if (step.isLetter) {
            const sign = mode === 'encrypt' ? '+' : '−';
            const displayedShift = step.shift === 0 ? '0' : sign + step.shift;
            div.innerHTML = `
                <span class="original">${step.original}</span>
                <span class="key-char">${step.keyChar}</span>
                <span class="shift">${displayedShift}</span>
                <span class="result">${step.result}</span>
            `;
            
            // Add hover effect for tabula recta
            div.addEventListener('mouseenter', () => {
                if (mode === 'encrypt') {
                    highlightTabulaRecta(step.keyChar, step.original, step.result);
                } else {
                    highlightTabulaRecta(step.keyChar, step.result, step.original);
                }
            });
        } else {
            div.innerHTML = `
                <span class="original">${step.original || '␣'}</span>
                <span class="key-char">-</span>
                <span class="shift">-</span>
                <span class="result">${step.result || '␣'}</span>
            `;
        }
        
        stepByStep.appendChild(div);
    });
}
