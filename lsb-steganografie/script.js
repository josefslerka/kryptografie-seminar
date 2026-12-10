// DOM Elements
const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');

// Encode tab elements
const imageInputEncode = document.getElementById('image-input-encode');
const uploadAreaEncode = document.getElementById('upload-area-encode');
const previewEncode = document.getElementById('preview-encode');
const canvasOriginal = document.getElementById('canvas-original');
const imageInfoEncode = document.getElementById('image-info-encode');
const secretMessage = document.getElementById('secret-message');
const capacitySpan = document.getElementById('capacity');
const usedSpan = document.getElementById('used');
const encodeBtn = document.getElementById('encode-btn');
const resultSection = document.getElementById('result-section');
const canvasCompareOriginal = document.getElementById('canvas-compare-original');
const canvasEncoded = document.getElementById('canvas-encoded');
const downloadBtn = document.getElementById('download-btn');
const showDiffBtn = document.getElementById('show-diff-btn');
const diffSection = document.getElementById('diff-section');
const canvasDiff = document.getElementById('canvas-diff');

// Decode tab elements
const imageInputDecode = document.getElementById('image-input-decode');
const uploadAreaDecode = document.getElementById('upload-area-decode');
const previewDecode = document.getElementById('preview-decode');
const canvasDecode = document.getElementById('canvas-decode');
const imageInfoDecode = document.getElementById('image-info-decode');
const decodeBtn = document.getElementById('decode-btn');
const decodedSection = document.getElementById('decoded-section');
const decodedMessage = document.getElementById('decoded-message');

// State
let originalImageData = null;
let encodedImageData = null;

// Tab switching
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const targetTab = tab.dataset.tab;
        
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        tabContents.forEach(content => {
            content.classList.remove('active');
            if (content.id === targetTab) {
                content.classList.add('active');
            }
        });
    });
});

// Drag and drop for encode
setupDragDrop(uploadAreaEncode, imageInputEncode);
setupDragDrop(uploadAreaDecode, imageInputDecode);

function setupDragDrop(area, input) {
    area.addEventListener('dragover', (e) => {
        e.preventDefault();
        area.classList.add('dragover');
    });
    
    area.addEventListener('dragleave', () => {
        area.classList.remove('dragover');
    });
    
    area.addEventListener('drop', (e) => {
        e.preventDefault();
        area.classList.remove('dragover');
        if (e.dataTransfer.files.length) {
            input.files = e.dataTransfer.files;
            input.dispatchEvent(new Event('change'));
        }
    });
}

// Image loading for encode
imageInputEncode.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        loadImage(file, canvasOriginal, previewEncode, imageInfoEncode, (imageData) => {
            originalImageData = imageData;
            updateCapacity();
            encodeBtn.disabled = false;
            resultSection.style.display = 'none';
        });
    }
});

// Image loading for decode
imageInputDecode.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        loadImage(file, canvasDecode, previewDecode, imageInfoDecode, () => {
            decodeBtn.disabled = false;
            decodedSection.style.display = 'none';
        });
    }
});

function loadImage(file, canvas, preview, info, callback) {
    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            // Limit size for performance
            const maxSize = 800;
            let width = img.width;
            let height = img.height;
            
            if (width > maxSize || height > maxSize) {
                if (width > height) {
                    height = Math.round(height * maxSize / width);
                    width = maxSize;
                } else {
                    width = Math.round(width * maxSize / height);
                    height = maxSize;
                }
            }
            
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            
            preview.style.display = 'block';
            info.textContent = `${width} × ${height} pixelů`;
            
            const imageData = ctx.getImageData(0, 0, width, height);
            callback(imageData);
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

const LENGTH_BITS = 32;
const UNIT_BITS = 16;

function messageCapacity(image) {
    const usableBits = image.width * image.height * 3 - LENGTH_BITS;
    return Math.max(0, Math.floor(usableBits / UNIT_BITS));
}

function updateCapacity() {
    capacitySpan.textContent = messageCapacity(originalImageData).toLocaleString('cs-CZ');
}

// Update used characters count
secretMessage.addEventListener('input', () => {
    usedSpan.textContent = secretMessage.value.length;
    resultSection.style.display = 'none';
});

// Encode message into image
encodeBtn.addEventListener('click', () => {
    const message = secretMessage.value;
    if (!message) {
        alert('Napište prosím zprávu k zakódování.');
        return;
    }
    
    if (!originalImageData) {
        alert('Nahrajte prosím obrázek.');
        return;
    }
    
    const capacity = messageCapacity(originalImageData);
    if (message.length > capacity) {
        alert('Zpráva je příliš dlouhá. Kapacita obrázku v 16bitových jednotkách je ' + capacity + '.');
        return;
    }

    // Create a copy of the image data
    const width = originalImageData.width;
    const height = originalImageData.height;
    
    // Draw original to compare canvas
    canvasCompareOriginal.width = width;
    canvasCompareOriginal.height = height;
    const ctxOriginal = canvasCompareOriginal.getContext('2d');
    ctxOriginal.putImageData(originalImageData, 0, 0);
    
    // Create encoded version
    canvasEncoded.width = width;
    canvasEncoded.height = height;
    const ctxEncoded = canvasEncoded.getContext('2d');
    
    // Copy original data
    const encodedData = new ImageData(
        new Uint8ClampedArray(originalImageData.data),
        width,
        height
    );
    
    // Convert message to binary
    const messageBinary = textToBinary(message);
    
    // Create length prefix (32 bits)
    const lengthBinary = message.length.toString(2).padStart(LENGTH_BITS, '0');
    const fullBinary = lengthBinary + messageBinary;
    
    // Embed bits into LSB
    let bitIndex = 0;
    const changedPixels = [];
    
    for (let i = 0; i < encodedData.data.length && bitIndex < fullBinary.length; i++) {
        // Skip alpha channel (every 4th value)
        if ((i + 1) % 4 === 0) continue;
        
        const originalBit = encodedData.data[i] & 1;
        const newBit = parseInt(fullBinary[bitIndex]);
        
        if (originalBit !== newBit) {
            // Change LSB
            if (newBit === 1) {
                encodedData.data[i] = encodedData.data[i] | 1;
            } else {
                encodedData.data[i] = encodedData.data[i] & ~1;
            }
            changedPixels.push(Math.floor(i / 4));
        }
        
        bitIndex++;
    }
    
    // Draw encoded image
    ctxEncoded.putImageData(encodedData, 0, 0);
    encodedImageData = encodedData;
    
    // Show result section
    resultSection.style.display = 'block';
    
    // Setup diff visualization
    setupDiffVisualization(originalImageData, encodedData, changedPixels);
    
    // Scroll to result
    resultSection.scrollIntoView({ behavior: 'smooth' });
});

function textToBinary(text) {
    let binary = '';
    for (let i = 0; i < text.length; i++) {
        const charCode = text.charCodeAt(i);
        // Use UTF-16 for Czech characters
        binary += charCode.toString(2).padStart(UNIT_BITS, '0');
    }
    return binary;
}

function binaryToText(binary) {
    let text = '';
    for (let i = 0; i < binary.length; i += UNIT_BITS) {
        const unit = binary.slice(i, i + UNIT_BITS);
        text += String.fromCharCode(parseInt(unit, 2));
    }
    return text;
}

// Setup diff visualization
function setupDiffVisualization(original, encoded, changedPixels) {
    const width = original.width;
    const height = original.height;
    
    canvasDiff.width = width;
    canvasDiff.height = height;
    const ctx = canvasDiff.getContext('2d');
    
    // Create diff image
    const diffData = new ImageData(
        new Uint8ClampedArray(original.data),
        width,
        height
    );
    
    // Make it grayscale and darker
    for (let i = 0; i < diffData.data.length; i += 4) {
        const avg = (diffData.data[i] + diffData.data[i+1] + diffData.data[i+2]) / 3;
        diffData.data[i] = avg * 0.3;
        diffData.data[i+1] = avg * 0.3;
        diffData.data[i+2] = avg * 0.3;
    }
    
    // Highlight changed pixels in red
    const uniquePixels = [...new Set(changedPixels)];
    uniquePixels.forEach(pixelIndex => {
        const i = pixelIndex * 4;
        diffData.data[i] = 255;     // R
        diffData.data[i+1] = 50;    // G
        diffData.data[i+2] = 50;    // B
    });
    
    ctx.putImageData(diffData, 0, 0);
}

// Toggle diff visualization
showDiffBtn.addEventListener('click', () => {
    if (diffSection.style.display === 'none') {
        diffSection.style.display = 'block';
        showDiffBtn.textContent = 'Skrýt změněné bity';
    } else {
        diffSection.style.display = 'none';
        showDiffBtn.textContent = 'Zobrazit změněné bity';
    }
});

// Download encoded image
downloadBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'tajna-zprava.png';
    link.href = canvasEncoded.toDataURL('image/png');
    link.click();
});

// Decode message from image
decodeBtn.addEventListener('click', () => {
    const ctx = canvasDecode.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvasDecode.width, canvasDecode.height);
    
    const capacity = messageCapacity(imageData);
    let binary = '';
    let expectedBits = LENGTH_BITS;
    for (let i = 0; i < imageData.data.length && binary.length < expectedBits; i++) {
        if ((i + 1) % 4 === 0) continue;
        binary += (imageData.data[i] & 1).toString();
        if (binary.length === LENGTH_BITS) {
            const units = parseInt(binary, 2);
            if (units > capacity) break;
            expectedBits += units * UNIT_BITS;
        }
    }

    if (expectedBits > LENGTH_BITS && binary.length === expectedBits) {
        decodedMessage.textContent = binaryToText(binary.slice(LENGTH_BITS));
    } else {
        decodedMessage.textContent = 'V tomto obrázku není úplná zpráva v tomto formátu.';
    }
    decodedSection.style.display = 'block';
    decodedSection.scrollIntoView({ behavior: 'smooth' });
});
