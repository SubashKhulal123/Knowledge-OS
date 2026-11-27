// DOM Elements
let currentTab = null;
let apiUrl = 'http://localhost:5000/api';
let selectedImages = []; // Array to store multiple selected images
let allNotes = []; // Store user's notes for dropdown

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    console.log("Extension loaded!");
    
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    currentTab = tab;
    
    const settings = await chrome.storage.local.get(['apiUrl', 'defaultTags', 'autoExtractDefault', 'showNotifications']);
    if (settings.apiUrl) apiUrl = settings.apiUrl;
    
    const tokenData = await chrome.storage.local.get(['token', 'user']);
    if (tokenData.token) {
        showAppState();
        document.getElementById('userName').textContent = tokenData.user?.name || 'User';
        document.getElementById('pageTitle').textContent = currentTab.title;
        document.getElementById('pageUrl').textContent = currentTab.url;
        document.getElementById('noteTitle').value = currentTab.title;
        
        document.getElementById('autoExtract').checked = settings.autoExtractDefault || false;
        document.getElementById('defaultTags').value = settings.defaultTags || '';
        
        // Load user's notes for dropdowns
        await loadUserNotes();
        
        // Check for pending image from storage (using storage approach)
        const pendingData = await chrome.storage.local.get(['pendingImage', 'pendingScreenshot']);
        console.log("Pending data:", pendingData);
        
        if (pendingData.pendingImage) {
            console.log("Found pending image in storage:", pendingData.pendingImage);
            
            // Switch to Add Images tab
            setActiveTab('images');
            
            // Fetch and add the image
            try {
                showStatus('Loading image...', 'loading');
                
                const fetchResponse = await fetch(pendingData.pendingImage);
                const blob = await fetchResponse.blob();
                const reader = new FileReader();
                
                reader.onloadend = () => {
                    selectedImages.push({
                        data: reader.result,
                        name: `image-${Date.now()}.png`,
                        type: 'image/png'
                    });
                    updateSelectedImagesPreview();
                    showStatus('✅ Image loaded! Choose a note and click "Attach Images to Note".', 'success');
                    chrome.storage.local.remove(['pendingImage']);
                    chrome.action.setBadgeText({ text: '' });
                };
                reader.readAsDataURL(blob);
            } catch (error) {
                console.error('Failed to load image:', error);
                showStatus('❌ Failed to load image. Try right-clicking again.', 'error');
                chrome.storage.local.remove(['pendingImage']);
            }
        } else if (pendingData.pendingScreenshot) {
            console.log("Found pending screenshot in storage");
            setActiveTab('images');
            chrome.storage.local.remove(['pendingScreenshot']);
        }
        
        // Auto-extract content if enabled
        if (document.getElementById('autoExtract').checked) {
            await extractAndFillContent();
        }
    } else {
        showLoginState();
    }
    
    // Setup tab switching
    setupTabs();
});

// ========== SET ACTIVE TAB - FIXED ==========
function setActiveTab(tabName) {
    const tabContent = document.getElementById('tabContent');
    const tabImages = document.getElementById('tabImages');
    const tabScreenshot = document.getElementById('tabScreenshot');
    
    const contentTab = document.getElementById('contentTab');
    const imagesTab = document.getElementById('imagesTab');
    const screenshotTab = document.getElementById('screenshotTab');
    
    // Reset all tabs
    tabContent?.classList.remove('active');
    tabImages?.classList.remove('active');
    tabScreenshot?.classList.remove('active');
    
    contentTab.style.display = 'none';
    imagesTab.style.display = 'none';
    screenshotTab.style.display = 'none';
    
    if (tabName === 'content') {
        tabContent?.classList.add('active');
        contentTab.style.display = 'block';
    } else if (tabName === 'images') {
        tabImages?.classList.add('active');
        imagesTab.style.display = 'block';
    } else if (tabName === 'screenshot') {
        tabScreenshot?.classList.add('active');
        screenshotTab.style.display = 'block';
    }
}

// ========== LOAD USER NOTES ==========
async function loadUserNotes() {
    const tokenData = await chrome.storage.local.get(['token']);
    const token = tokenData.token;
    if (!token) return;
    
    const settings = await chrome.storage.local.get(['apiUrl']);
    const apiUrl = settings.apiUrl || 'http://localhost:5000/api';
    
    try {
        const response = await fetch(`${apiUrl}/items?limit=50`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.success && data.data) {
            allNotes = data.data;
            
            // Populate existing note dropdowns
            const existingNoteList = document.getElementById('existingNoteList');
            const screenshotNoteList = document.getElementById('screenshotNoteList');
            
            if (existingNoteList) {
                existingNoteList.innerHTML = '<option value="">Select a note...</option>';
                allNotes.forEach(note => {
                    const option = document.createElement('option');
                    option.value = note._id;
                    option.textContent = note.title.substring(0, 50);
                    existingNoteList.appendChild(option);
                });
            }
            
            if (screenshotNoteList) {
                screenshotNoteList.innerHTML = '<option value="">Select a note...</option>';
                allNotes.forEach(note => {
                    const option = document.createElement('option');
                    option.value = note._id;
                    option.textContent = note.title.substring(0, 50);
                    screenshotNoteList.appendChild(option);
                });
            }
        }
    } catch (error) {
        console.error('Failed to load notes:', error);
    }
}

// ========== TAB SWITCHING ==========
function setupTabs() {
    console.log("Setting up tabs...");
    
    const tabContent = document.getElementById('tabContent');
    const tabImages = document.getElementById('tabImages');
    const tabScreenshot = document.getElementById('tabScreenshot');
    
    if (tabContent) {
        tabContent.addEventListener('click', () => setActiveTab('content'));
    }
    
    if (tabImages) {
        tabImages.addEventListener('click', () => setActiveTab('images'));
    }
    
    if (tabScreenshot) {
        tabScreenshot.addEventListener('click', () => setActiveTab('screenshot'));
    }
    
    // Note attachment dropdown toggle
    const attachToNote = document.getElementById('attachToNote');
    if (attachToNote) {
        attachToNote.addEventListener('change', () => {
            const existingNoteSelect = document.getElementById('existingNoteSelect');
            if (attachToNote.value === 'existing') {
                existingNoteSelect.style.display = 'block';
            } else {
                existingNoteSelect.style.display = 'none';
            }
        });
    }
    
    const screenshotAttachTo = document.getElementById('screenshotAttachTo');
    if (screenshotAttachTo) {
        screenshotAttachTo.addEventListener('change', () => {
            const existingSelect = document.getElementById('screenshotExistingSelect');
            if (screenshotAttachTo.value === 'existing') {
                existingSelect.style.display = 'block';
            } else {
                existingSelect.style.display = 'none';
            }
        });
    }
}

// ========== EXTRACT AND FILL CONTENT ==========
async function extractAndFillContent() {
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        const response = await chrome.tabs.sendMessage(tab.id, { action: 'extractContent' });
        if (response && response.content) {
            document.getElementById('noteContent').value = response.content.substring(0, 5000);
            showStatus('Content extracted!', 'success');
        }
    } catch (error) {
        console.log('Content extraction failed:', error);
        showStatus('Could not extract content', 'warning');
    }
}

// ========== SELECT IMAGE FROM PAGE ==========
document.getElementById('selectFromPageBtn')?.addEventListener('click', async () => {
    showStatus('🖱️ Click on any image on the page to select it', 'loading');
    
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
            document.querySelectorAll('.knowledge-os-highlight').forEach(el => {
                el.classList.remove('knowledge-os-highlight');
                el.style.outline = '';
            });
            
            const images = document.querySelectorAll('img');
            images.forEach(img => {
                img.classList.add('knowledge-os-highlight');
                img.style.outline = '3px solid #6C63FF';
                img.style.cursor = 'pointer';
                
                img.addEventListener('click', (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    chrome.runtime.sendMessage({
                        action: 'imageSelected',
                        imageSrc: img.src,
                        imageAlt: img.alt || 'image'
                    });
                    
                    document.querySelectorAll('.knowledge-os-highlight').forEach(el => {
                        el.classList.remove('knowledge-os-highlight');
                        el.style.outline = '';
                    });
                    
                    const instruction = document.getElementById('knowledge-os-instruction');
                    if (instruction) instruction.remove();
                }, { once: true });
            });
            
            const instruction = document.createElement('div');
            instruction.id = 'knowledge-os-instruction';
            instruction.textContent = '🖼️ Click on any image to select it';
            instruction.style.cssText = `
                position: fixed;
                bottom: 20px;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(135deg, #6C63FF, #FF6584);
                color: white;
                padding: 12px 24px;
                border-radius: 50px;
                font-family: system-ui, sans-serif;
                font-size: 14px;
                font-weight: 600;
                z-index: 10000;
                box-shadow: 0 4px 15px rgba(0,0,0,0.3);
            `;
            instruction.onclick = () => {
                document.querySelectorAll('.knowledge-os-highlight').forEach(el => {
                    el.classList.remove('knowledge-os-highlight');
                    el.style.outline = '';
                });
                instruction.remove();
            };
            document.body.appendChild(instruction);
        }
    });
});

// Listen for selected images
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'imageSelected' && request.imageSrc) {
        console.log("Image selected:", request.imageSrc);
        
        const imageObj = {
            data: request.imageSrc,
            name: request.imageAlt || `image-${Date.now()}.png`,
            type: 'image/png'
        };
        
        selectedImages.push(imageObj);
        updateSelectedImagesPreview();
        showStatus(`✅ Image selected! Total: ${selectedImages.length} image(s)`, 'success');
    }
});

function updateSelectedImagesPreview() {
    const container = document.getElementById('selectedImagesPreview');
    if (!container) return;
    
    if (selectedImages.length === 0) {
        container.innerHTML = '<div class="empty-state">No images selected. Click "Select Image from Page" or right-click an image.</div>';
        container.style.display = 'block';
        return;
    }
    
    container.innerHTML = '';
    selectedImages.forEach((img, idx) => {
        const div = document.createElement('div');
        div.className = 'selected-image-card';
        div.innerHTML = `
            <img src="${img.data}" alt="${img.name}">
            <button class="remove-selected-image" data-index="${idx}">✕</button>
        `;
        container.appendChild(div);
    });
    
    document.querySelectorAll('.remove-selected-image').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(btn.dataset.index);
            selectedImages.splice(index, 1);
            updateSelectedImagesPreview();
            showStatus('Image removed', 'info');
        });
    });
}

// ========== UPLOAD IMAGE ==========
document.getElementById('uploadImageBtn')?.addEventListener('click', () => {
    document.getElementById('imageFileInput').click();
});

document.getElementById('imageFileInput')?.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files);
    
    for (const file of files) {
        if (file.size > 5 * 1024 * 1024) {
            showStatus(`Image too large: ${file.name}`, 'error');
            continue;
        }
        
        const reader = new FileReader();
        reader.onloadend = () => {
            selectedImages.push({
                data: reader.result,
                name: file.name,
                type: file.type
            });
            updateSelectedImagesPreview();
            showStatus(`✅ Uploaded: ${file.name}`, 'success');
        };
        reader.readAsDataURL(file);
    }
});

// ========== ATTACH IMAGES TO NOTE ==========
document.getElementById('attachImagesBtn')?.addEventListener('click', async () => {
    if (selectedImages.length === 0) {
        showStatus('Please select or upload images first', 'error');
        return;
    }
    
    const tokenData = await chrome.storage.local.get(['token']);
    const token = tokenData.token;
    if (!token) {
        showStatus('Please login first', 'error');
        return;
    }
    
    const settings = await chrome.storage.local.get(['apiUrl']);
    const apiUrl = settings.apiUrl || 'http://localhost:5000/api';
    
    const attachTo = document.getElementById('attachToNote').value;
    const tags = document.getElementById('imageTags').value.split(',').map(t => t.trim()).filter(t => t);
    const addToFavorites = document.getElementById('imageAddToFavorites').checked;
    
    showStatus('Attaching images...', 'loading');
    
    try {
        if (attachTo === 'new') {
            const title = `Images from ${currentTab.title}`;
            const content = selectedImages.map(img => `![${img.name}](${img.data})`).join('\n\n');
            
            const response = await fetch(`${apiUrl}/items`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title: title,
                    content: content,
                    source: 'extension',
                    tags: tags,
                    favorite: addToFavorites,
                    images: selectedImages
                })
            });
            
            if (!response.ok) throw new Error('Failed to create note');
            showStatus(`✅ Created new note with ${selectedImages.length} image(s)!`, 'success');
            
        } else {
            const noteId = document.getElementById('existingNoteList').value;
            if (!noteId) {
                showStatus('Please select a note', 'error');
                return;
            }
            
            const getResponse = await fetch(`${apiUrl}/items/${noteId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const noteData = await getResponse.json();
            const existingNote = noteData.data;
            
            const allImages = [...(existingNote.images || []), ...selectedImages];
            
            await fetch(`${apiUrl}/items/${noteId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    images: allImages,
                    tags: [...new Set([...(existingNote.tags || []), ...tags])]
                })
            });
            
            showStatus(`✅ Added ${selectedImages.length} image(s) to: ${existingNote.title.substring(0, 40)}`, 'success');
        }
        
        selectedImages = [];
        updateSelectedImagesPreview();
        document.getElementById('imageTags').value = '';
        document.getElementById('imageAddToFavorites').checked = false;
        
        setTimeout(() => {
            const statusMsg = document.getElementById('statusMsg');
            if (statusMsg) {
                statusMsg.className = 'status-message';
                statusMsg.textContent = '';
            }
        }, 3000);
        
    } catch (error) {
        console.error('Error:', error);
        showStatus('Failed to attach images', 'error');
    }
});

// ========== SAVE NOTE (Content Tab) ==========
document.getElementById('saveNoteBtn')?.addEventListener('click', async () => {
    const tokenData = await chrome.storage.local.get(['token']);
    const token = tokenData.token;
    if (!token) {
        showStatus('Please login first', 'error');
        return;
    }
    
    const settings = await chrome.storage.local.get(['apiUrl']);
    const apiUrl = settings.apiUrl || 'http://localhost:5000/api';
    
    const title = document.getElementById('noteTitle').value;
    const content = document.getElementById('noteContent').value;
    const tags = document.getElementById('tags').value.split(',').map(t => t.trim()).filter(t => t);
    const addToFavorites = document.getElementById('addToFavorites').checked;
    const readLater = document.getElementById('readLater').checked;
    
    if (!title || !content) {
        showStatus('Please enter title and content', 'error');
        return;
    }
    
    showStatus('Saving note...', 'loading');
    
    try {
        const response = await fetch(`${apiUrl}/items`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                title: title,
                content: content,
                url: currentTab.url,
                source: 'extension',
                tags: tags,
                favorite: addToFavorites,
                readLater: readLater
            })
        });
        
        if (!response.ok) throw new Error('Failed to save');
        
        showStatus('✅ Note saved successfully!', 'success');
        
        document.getElementById('noteContent').value = '';
        document.getElementById('tags').value = '';
        
        setTimeout(() => {
            const statusMsg = document.getElementById('statusMsg');
            if (statusMsg) {
                statusMsg.className = 'status-message';
                statusMsg.textContent = '';
            }
        }, 3000);
        
    } catch (error) {
        console.error('Save error:', error);
        showStatus('Failed to save note', 'error');
    }
});

// ========== CAPTURE SCREENSHOT ==========
document.getElementById('captureScreenshotBtn')?.addEventListener('click', async () => {
    const tokenData = await chrome.storage.local.get(['token']);
    const token = tokenData.token;
    if (!token) {
        showStatus('Please login first', 'error');
        return;
    }
    
    showStatus('Capturing screenshot...', 'loading');
    
    chrome.tabs.captureVisibleTab(null, { format: 'png' }, async (imageData) => {
        const settings = await chrome.storage.local.get(['apiUrl']);
        const apiUrl = settings.apiUrl || 'http://localhost:5000/api';
        
        const attachTo = document.getElementById('screenshotAttachTo').value;
        const title = document.getElementById('screenshotTitle').value || `Screenshot: ${currentTab.title}`;
        const tags = document.getElementById('screenshotTags').value.split(',').map(t => t.trim()).filter(t => t);
        const addToFavorites = document.getElementById('screenshotAddToFavorites').checked;
        
        try {
            if (attachTo === 'new') {
                const response = await fetch(`${apiUrl}/items`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        title: title,
                        content: `![Screenshot](${imageData})`,
                        source: 'extension',
                        tags: tags,
                        favorite: addToFavorites,
                        images: [{
                            data: imageData,
                            name: `screenshot-${Date.now()}.png`,
                            type: 'image/png'
                        }]
                    })
                });
                
                if (!response.ok) throw new Error('Failed to save');
                showStatus('✅ Screenshot saved as new note!', 'success');
                
            } else {
                const noteId = document.getElementById('screenshotNoteList').value;
                if (!noteId) {
                    showStatus('Please select a note', 'error');
                    return;
                }
                
                const getResponse = await fetch(`${apiUrl}/items/${noteId}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const noteData = await getResponse.json();
                const existingNote = noteData.data;
                
                const allImages = [...(existingNote.images || []), {
                    data: imageData,
                    name: `screenshot-${Date.now()}.png`,
                    type: 'image/png'
                }];
                
                await fetch(`${apiUrl}/items/${noteId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        images: allImages,
                        tags: [...new Set([...(existingNote.tags || []), ...tags])]
                    })
                });
                
                showStatus('✅ Screenshot added to note!', 'success');
            }
            
        } catch (error) {
            console.error('Screenshot error:', error);
            showStatus('Failed to save screenshot', 'error');
        }
    });
});

// ========== STATE MANAGEMENT ==========
function showLoginState() {
    const loginState = document.getElementById('loginState');
    const registerState = document.getElementById('registerState');
    const appState = document.getElementById('appState');
    const settingsState = document.getElementById('settingsState');
    
    if (loginState) loginState.style.display = 'block';
    if (registerState) registerState.style.display = 'none';
    if (appState) appState.style.display = 'none';
    if (settingsState) settingsState.style.display = 'none';
}

function showRegisterState() {
    const loginState = document.getElementById('loginState');
    const registerState = document.getElementById('registerState');
    const appState = document.getElementById('appState');
    const settingsState = document.getElementById('settingsState');
    
    if (loginState) loginState.style.display = 'none';
    if (registerState) registerState.style.display = 'block';
    if (appState) appState.style.display = 'none';
    if (settingsState) settingsState.style.display = 'none';
}

function showAppState() {
    const loginState = document.getElementById('loginState');
    const registerState = document.getElementById('registerState');
    const appState = document.getElementById('appState');
    const settingsState = document.getElementById('settingsState');
    
    if (loginState) loginState.style.display = 'none';
    if (registerState) registerState.style.display = 'none';
    if (appState) appState.style.display = 'block';
    if (settingsState) settingsState.style.display = 'none';
}

function showSettingsState() {
    const loginState = document.getElementById('loginState');
    const registerState = document.getElementById('registerState');
    const appState = document.getElementById('appState');
    const settingsState = document.getElementById('settingsState');
    
    if (loginState) loginState.style.display = 'none';
    if (registerState) registerState.style.display = 'none';
    if (appState) appState.style.display = 'none';
    if (settingsState) settingsState.style.display = 'block';
    
    chrome.storage.local.get(['apiUrl', 'defaultTags', 'autoExtractDefault', 'showNotifications'], (settings) => {
        const settingsApiUrl = document.getElementById('settingsApiUrl');
        const defaultTags = document.getElementById('defaultTags');
        const autoExtractDefault = document.getElementById('autoExtractDefault');
        const showNotifications = document.getElementById('showNotifications');
        
        if (settingsApiUrl) settingsApiUrl.value = settings.apiUrl || 'http://localhost:5000/api';
        if (defaultTags) defaultTags.value = settings.defaultTags || '';
        if (autoExtractDefault) autoExtractDefault.checked = settings.autoExtractDefault || false;
        if (showNotifications) showNotifications.checked = settings.showNotifications !== false;
    });
}

function showStatus(message, type) {
    const statusMsg = document.getElementById('statusMsg');
    if (statusMsg) {
        statusMsg.textContent = message;
        statusMsg.className = `status-message ${type}`;
        setTimeout(() => {
            if (statusMsg.textContent === message) {
                statusMsg.className = 'status-message';
                statusMsg.textContent = '';
            }
        }, 3000);
    }
}

// ========== LOGIN/REGISTER/LOGOUT ==========
document.getElementById('loginBtn')?.addEventListener('click', async () => {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const apiUrlInput = document.getElementById('apiUrl');
    
    if (!email || !password) {
        showStatus('Please enter email and password', 'error');
        return;
    }
    
    showStatus('Logging in...', 'loading');
    
    try {
        const response = await fetch(`${apiUrlInput.value}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            await chrome.storage.local.set({
                token: data.token,
                user: data.user,
                apiUrl: apiUrlInput.value
            });
            showStatus('Login successful!', 'success');
            setTimeout(() => {
                showAppState();
                document.getElementById('userName').textContent = data.user.name;
                loadUserNotes();
            }, 1000);
        } else {
            showStatus(data.message || 'Login failed', 'error');
        }
    } catch (error) {
        showStatus('Connection error. Check API URL', 'error');
    }
});

document.getElementById('logoutBtn')?.addEventListener('click', async () => {
    await chrome.storage.local.remove(['token', 'user']);
    showLoginState();
    showStatus('Logged out', 'success');
});

document.getElementById('settingsBtn')?.addEventListener('click', () => {
    showSettingsState();
});

document.getElementById('saveSettingsBtn')?.addEventListener('click', async () => {
    const settings = {
        apiUrl: document.getElementById('settingsApiUrl').value,
        defaultTags: document.getElementById('defaultTags').value,
        autoExtractDefault: document.getElementById('autoExtractDefault').checked,
        showNotifications: document.getElementById('showNotifications').checked
    };
    
    await chrome.storage.local.set(settings);
    showStatus('Settings saved!', 'success');
    setTimeout(() => {
        showAppState();
    }, 1000);
});

document.getElementById('backBtn')?.addEventListener('click', () => {
    showAppState();
});

document.getElementById('registerLink')?.addEventListener('click', (e) => {
    e.preventDefault();
    showRegisterState();
});

document.getElementById('loginLink')?.addEventListener('click', (e) => {
    e.preventDefault();
    showLoginState();
});

document.getElementById('registerBtn')?.addEventListener('click', async () => {
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    const apiUrlInput = document.getElementById('regApiUrl');
    
    if (!name || !email || !password) {
        showStatus('Please fill all fields', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showStatus('Passwords do not match', 'error');
        return;
    }
    
    showStatus('Registering...', 'loading');
    
    try {
        const response = await fetch(`${apiUrlInput.value}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            await chrome.storage.local.set({
                token: data.token,
                user: data.user,
                apiUrl: apiUrlInput.value
            });
            showStatus('Registration successful!', 'success');
            setTimeout(() => {
                showAppState();
                document.getElementById('userName').textContent = data.user.name;
                loadUserNotes();
            }, 1000);
        } else {
            showStatus(data.message || 'Registration failed', 'error');
        }
    } catch (error) {
        showStatus('Connection error. Check API URL', 'error');
    }
});

// Clear badge when popup opens
chrome.action.setBadgeText({ text: '' });