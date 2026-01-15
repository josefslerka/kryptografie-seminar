// Monoalphabetic Substitution Cipher Simulator

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// Czech letter frequencies (CH counted as C+H separately)
// Original values + CH (1.171%) distributed to C and H
const CZECH_FREQ = {
    'E': 10.675, 'O': 8.698, 'A': 8.455, 'I': 7.623, 'N': 6.617,
    'T': 5.769, 'S': 5.321, 'R': 4.914, 'V': 4.662, 'U': 3.942,
    'L': 3.842, 'K': 3.737, 'D': 3.624, 'C': 3.727, 'P': 3.413,
    'M': 3.227, 'Z': 3.194, 'Y': 2.981, 'H': 2.442, 'J': 2.119,
    'B': 1.558, 'F': 0.273, 'G': 0.273, 'X': 0.075, 'W': 0.009,
    'Q': 0.001
};

// DOM Elements
const inputText = document.getElementById('inputText');
const outputText = document.getElementById('outputText');
const encryptBtn = document.getElementById('encryptBtn');
const decryptBtn = document.getElementById('decryptBtn');
const randomKeyBtn = document.getElementById('randomKeyBtn');
const originalAlphabet = document.getElementById('originalAlphabet');
const substitutionAlphabet = document.getElementById('substitutionAlphabet');
const freqTableBody = document.getElementById('freqTableBody');
const cipherRow = document.getElementById('cipherRow');
const plainRow = document.getElementById('plainRow');
const selectedLetter = document.getElementById('selectedLetter');
const decoderInput = document.getElementById('decoderInput');
const applyDecoder = document.getElementById('applyDecoder');
const resetDecoder = document.getElementById('resetDecoder');
const mappingsList = document.getElementById('mappingsList');

let mode = 'encrypt';
let substitutionKey = 'QWERTZUIOPASDFGHJKLYXCVBNM';
let selectedCipherLetter = null;
let decoderMap = {};
let editingKeyIndex = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    createAlphabetDisplays();
    processText();
    updateFrequencyChart();
    updateDecoderDisplay();
    
    // Event listeners
    inputText.addEventListener('input', () => {
        processText();
        updateFrequencyChart();
        updateDecoderDisplay();
    });
    
    encryptBtn.addEventListener('click', () => {
        mode = 'encrypt';
        encryptBtn.classList.add('active');
        decryptBtn.classList.remove('active');
        processText();
        updateDecoderDisplay();
    });
    
    decryptBtn.addEventListener('click', () => {
        mode = 'decrypt';
        decryptBtn.classList.add('active');
        encryptBtn.classList.remove('active');
        processText();
        updateDecoderDisplay();
    });
    
    randomKeyBtn.addEventListener('click', () => {
        generateRandomKey();
        updateSubstitutionDisplay();
        processText();
        updateFrequencyChart();
        // Reset decoder when key changes
        decoderMap = {};
        selectedCipherLetter = null;
        selectedLetter.textContent = '-';
        decoderInput.value = '';
        decoderInput.disabled = true;
        applyDecoder.disabled = true;
        updateDecoderDisplay();
    });
    
    
    decoderInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
    });
    
    applyDecoder.addEventListener('click', applyDecoderMapping);
    
    decoderInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            applyDecoderMapping();
        }
    });
    
    resetDecoder.addEventListener('click', () => {
        decoderMap = {};
        selectedCipherLetter = null;
        selectedLetter.textContent = '-';
        decoderInput.value = '';
        decoderInput.disabled = true;
        applyDecoder.disabled = true;
        updateDecoderDisplay();
    });
});

// Create alphabet displays
function createAlphabetDisplays() {
    originalAlphabet.innerHTML = '';
    substitutionAlphabet.innerHTML = '';
    
    for (let i = 0; i < 26; i++) {
        const origSpan = document.createElement('span');
        origSpan.textContent = ALPHABET[i];
        originalAlphabet.appendChild(origSpan);
        
        const subSpan = document.createElement('span');
        subSpan.textContent = substitutionKey[i];
        subSpan.dataset.index = i;
        subSpan.addEventListener('click', () => startEditingKey(i));
        substitutionAlphabet.appendChild(subSpan);
    }
    
    // Handle keyboard input for editing
    document.addEventListener('keydown', handleKeyEdit);
}

function startEditingKey(index) {
    // Clear previous editing state
    document.querySelectorAll('#substitutionAlphabet span').forEach(s => s.classList.remove('editing'));
    
    editingKeyIndex = index;
    substitutionAlphabet.children[index].classList.add('editing');
}

function handleKeyEdit(e) {
    if (editingKeyIndex === null) return;
    
    const key = e.key.toUpperCase();
    if (ALPHABET.includes(key)) {
        // Check if letter is already used elsewhere
        const existingIndex = substitutionKey.indexOf(key);
        if (existingIndex !== -1 && existingIndex !== editingKeyIndex) {
            // Swap the letters
            const currentLetter = substitutionKey[editingKeyIndex];
            substitutionKey = substitutionKey.substring(0, existingIndex) + currentLetter + substitutionKey.substring(existingIndex + 1);
            substitutionKey = substitutionKey.substring(0, editingKeyIndex) + key + substitutionKey.substring(editingKeyIndex + 1);
        } else {
            substitutionKey = substitutionKey.substring(0, editingKeyIndex) + key + substitutionKey.substring(editingKeyIndex + 1);
        }
        
        updateSubstitutionDisplay();
        processText();
        updateFrequencyChart();
        updateDecoderDisplay();
        
        // Move to next position
        document.querySelectorAll('#substitutionAlphabet span').forEach(s => s.classList.remove('editing'));
        editingKeyIndex = (editingKeyIndex + 1) % 26;
        substitutionAlphabet.children[editingKeyIndex].classList.add('editing');
    } else if (e.key === 'Escape') {
        document.querySelectorAll('#substitutionAlphabet span').forEach(s => s.classList.remove('editing'));
        editingKeyIndex = null;
    } else if (e.key === 'ArrowRight') {
        document.querySelectorAll('#substitutionAlphabet span').forEach(s => s.classList.remove('editing'));
        editingKeyIndex = (editingKeyIndex + 1) % 26;
        substitutionAlphabet.children[editingKeyIndex].classList.add('editing');
    } else if (e.key === 'ArrowLeft') {
        document.querySelectorAll('#substitutionAlphabet span').forEach(s => s.classList.remove('editing'));
        editingKeyIndex = (editingKeyIndex - 1 + 26) % 26;
        substitutionAlphabet.children[editingKeyIndex].classList.add('editing');
    }
}

function updateSubstitutionDisplay() {
    for (let i = 0; i < 26; i++) {
        substitutionAlphabet.children[i].textContent = substitutionKey[i];
    }
}

// Generate random substitution key
function generateRandomKey() {
    const shuffled = ALPHABET.split('').sort(() => Math.random() - 0.5);
    substitutionKey = shuffled.join('');
}

// Encrypt/decrypt text
function processText() {
    const text = inputText.value.toUpperCase();
    let result = '';
    
    for (const char of text) {
        if (ALPHABET.includes(char)) {
            if (mode === 'encrypt') {
                const index = ALPHABET.indexOf(char);
                result += substitutionKey[index];
            } else {
                const index = substitutionKey.indexOf(char);
                result += ALPHABET[index];
            }
        } else {
            result += char;
        }
    }
    
    outputText.value = result;
}

// Calculate letter frequencies
function calculateFrequencies(text) {
    const freq = {};
    let total = 0;
    
    for (const char of ALPHABET) {
        freq[char] = 0;
    }
    
    for (const char of text.toUpperCase()) {
        if (ALPHABET.includes(char)) {
            freq[char]++;
            total++;
        }
    }
    
    // Convert to percentages
    if (total > 0) {
        for (const char of ALPHABET) {
            freq[char] = (freq[char] / total) * 100;
        }
    }
    
    return freq;
}

// Update frequency table - comparing cipher text with Czech reference
function updateFrequencyChart() {
    const cipherFreq = calculateFrequencies(outputText.value);
    
    // Sort letters by frequency
    const cipherSorted = Object.entries(cipherFreq)
        .filter(([_, freq]) => freq > 0)
        .sort((a, b) => b[1] - a[1]);
    
    const czechSorted = Object.entries(CZECH_FREQ)
        .sort((a, b) => b[1] - a[1]);
    
    freqTableBody.innerHTML = '';
    
    // Show top 15 or all with frequency > 0
    const rowCount = Math.max(cipherSorted.length, 10);
    
    for (let i = 0; i < rowCount; i++) {
        const row = document.createElement('tr');
        
        // Highlight top 3
        if (i < 3) {
            row.classList.add('top3');
        }
        
        const cipherLetter = cipherSorted[i] ? cipherSorted[i][0] : '-';
        const cipherPercent = cipherSorted[i] ? cipherSorted[i][1].toFixed(1) : '-';
        const czechLetter = czechSorted[i] ? czechSorted[i][0] : '-';
        const czechPercent = czechSorted[i] ? czechSorted[i][1].toFixed(1) : '-';
        
        row.innerHTML = `
            <td class="rank">${i + 1}.</td>
            <td class="col-cipher">
                <span class="letter">${cipherLetter}</span>
                <span class="percent">${cipherPercent}%</span>
            </td>
            <td class="col-czech">
                <span class="letter">${czechLetter}</span>
                <span class="percent">${czechPercent}%</span>
            </td>
        `;
        
        freqTableBody.appendChild(row);
    }
}

// Decoder display - two synchronized rows
function updateDecoderDisplay() {
    const cipherText = outputText.value;
    
    cipherRow.innerHTML = '';
    plainRow.innerHTML = '';
    
    for (const char of cipherText) {
        // Cipher row (top)
        const cipherSpan = document.createElement('span');
        cipherSpan.className = 'char';
        cipherSpan.textContent = char;
        
        // Plain row (bottom)
        const plainSpan = document.createElement('span');
        plainSpan.className = 'char';
        
        if (ALPHABET.includes(char)) {
            // Cipher character - clickable
            cipherSpan.addEventListener('click', () => selectCipherLetter(char));
            if (char === selectedCipherLetter) {
                cipherSpan.classList.add('selected');
            }
            
            // Plain character - show guess or ?
            if (decoderMap[char]) {
                plainSpan.textContent = decoderMap[char];
            } else {
                plainSpan.textContent = '?';
                plainSpan.classList.add('unknown');
            }
        } else {
            // Space or punctuation
            cipherSpan.classList.add('space');
            plainSpan.classList.add('space');
            plainSpan.textContent = char;
        }
        
        cipherRow.appendChild(cipherSpan);
        plainRow.appendChild(plainSpan);
    }
    
    updateMappingsList();
}

function selectCipherLetter(letter) {
    selectedCipherLetter = letter;
    selectedLetter.textContent = letter;
    decoderInput.disabled = false;
    decoderInput.value = decoderMap[letter] || '';
    decoderInput.focus();
    applyDecoder.disabled = false;
    
    // Update highlighting
    updateDecoderDisplay();
}

function applyDecoderMapping() {
    if (!selectedCipherLetter) return;
    
    const plainLetter = decoderInput.value.toUpperCase();
    
    if (plainLetter === '') {
        // Empty input = remove mapping
        delete decoderMap[selectedCipherLetter];
    } else if (ALPHABET.includes(plainLetter)) {
        // Remove any existing mapping to this plain letter
        for (const key in decoderMap) {
            if (decoderMap[key] === plainLetter) {
                delete decoderMap[key];
            }
        }
        decoderMap[selectedCipherLetter] = plainLetter;
    }
    
    selectedCipherLetter = null;
    selectedLetter.textContent = '-';
    decoderInput.value = '';
    decoderInput.disabled = true;
    applyDecoder.disabled = true;
    
    updateDecoderDisplay();
}

function updateMappingsList() {
    mappingsList.innerHTML = '';
    
    const sortedKeys = Object.keys(decoderMap).sort();
    
    if (sortedKeys.length === 0) {
        mappingsList.innerHTML = '<span style="color: #bdc3c7; font-style: italic;">zatím žádná</span>';
        return;
    }
    
    for (const cipher of sortedKeys) {
        const plain = decoderMap[cipher];
        const item = document.createElement('span');
        item.className = 'mapping-item';
        item.innerHTML = `<span class="cipher">${cipher}</span>→<span class="plain">${plain}</span>`;
        item.title = 'Klikni pro smazání';
        item.addEventListener('click', () => {
            delete decoderMap[cipher];
            updateDecoderDisplay();
        });
        mappingsList.appendChild(item);
    }
}
