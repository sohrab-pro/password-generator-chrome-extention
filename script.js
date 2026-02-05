// Character sets
const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SPECIAL = '!@#$%^&*()_+-=[]{}|;:,.<>?';

// DOM Elements
const generatedTextInput = document.getElementById('generatedText');
const lengthSlider = document.getElementById('lengthSlider');
const lengthValue = document.getElementById('lengthValue');
const copyBtn = document.getElementById('copyBtn');
const editBtn = document.getElementById('editBtn');
const toast = document.getElementById('toast');

// Checkbox elements
const includeUppercase = document.getElementById('includeUppercase');
const includeLowercase = document.getElementById('includeLowercase');
const includeNumbers = document.getElementById('includeNumbers');
const includeSpecial = document.getElementById('includeSpecial');

// Update length value display and regenerate text
lengthSlider.addEventListener('input', (e) => {
    lengthValue.textContent = e.target.value;
    autoGenerate();
});

// Auto-generate when checkboxes change
includeUppercase.addEventListener('change', autoGenerate);
includeLowercase.addEventListener('change', autoGenerate);
includeNumbers.addEventListener('change', autoGenerate);
includeSpecial.addEventListener('change', autoGenerate);

// Generate random text
function generateRandomText() {
    const length = parseInt(lengthSlider.value);
    let characterSet = '';

    // Build character set based on selected options
    if (includeUppercase.checked) characterSet += UPPERCASE;
    if (includeLowercase.checked) characterSet += LOWERCASE;
    if (includeNumbers.checked) characterSet += NUMBERS;
    if (includeSpecial.checked) characterSet += SPECIAL;

    // Check if at least one option is selected
    if (characterSet.length === 0) {
        generatedTextInput.value = '';
        return '';
    }

    // Generate random text
    let result = '';
    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * characterSet.length);
        result += characterSet[randomIndex];
    }

    return result;
}

// Auto-generate function
function autoGenerate() {
    // Don't regenerate if user is editing
    if (!generatedTextInput.readOnly) {
        return;
    }
    
    const randomText = generateRandomText();
    generatedTextInput.value = randomText;
}

// Show toast notification
function showToast(message, type = 'success') {
    const toastSpan = toast.querySelector('span');
    toastSpan.textContent = message;
    
    if (type === 'error') {
        toast.style.background = '#f56565';
    } else {
        toast.style.background = '#2d3748';
    }

    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

// Copy button click handler
copyBtn.addEventListener('click', async () => {
    const textToCopy = generatedTextInput.value;
    
    if (!textToCopy) {
        showToast('Generate text first!', 'error');
        return;
    }

    try {
        await navigator.clipboard.writeText(textToCopy);
        
        // Visual feedback
        copyBtn.classList.add('copied');
        showToast('Copied to clipboard!');
        
        setTimeout(() => {
            copyBtn.classList.remove('copied');
        }, 2000);
    } catch (err) {
        showToast('Failed to copy!', 'error');
    }
});

// Edit button click handler
editBtn.addEventListener('click', () => {
    if (generatedTextInput.readOnly) {
        // Enable editing
        generatedTextInput.readOnly = false;
        generatedTextInput.classList.add('editable');
        generatedTextInput.focus();
        generatedTextInput.select();
    } else {
        // Disable editing
        generatedTextInput.readOnly = true;
        generatedTextInput.classList.remove('editable');
    }
});

// Allow clicking on the text input to enable editing
generatedTextInput.addEventListener('click', () => {
    if (generatedTextInput.readOnly && generatedTextInput.value) {
        generatedTextInput.readOnly = false;
        generatedTextInput.classList.add('editable');
    }
});

// Detect if running as Chrome extension
function isExtension() {
    return window.chrome && chrome.runtime && chrome.runtime.id;
}

// Generate text on page load
window.addEventListener('load', () => {
    // Add extension-popup class if running as extension
    if (isExtension()) {
        document.body.classList.add('extension-popup');
    }
    
    const randomText = generateRandomText();
    if (randomText) {
        generatedTextInput.value = randomText;
    }
});

// Allow keyboard shortcut for copying (Ctrl+C or Cmd+C)
document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'c' && !generatedTextInput.classList.contains('editable')) {
        if (generatedTextInput.value && document.activeElement !== generatedTextInput) {
            e.preventDefault();
            copyBtn.click();
        }
    }
});
