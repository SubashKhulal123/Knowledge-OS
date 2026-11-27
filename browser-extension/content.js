// // Content script for Knowledge OS Extension

// Listen for messages
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'extractContent') {
        const content = extractMainContent();
        sendResponse({ content: content });
    } else if (request.action === 'getSelectedText') {
        const selectedText = window.getSelection().toString();
        sendResponse({ text: selectedText });
    }
    return true;
});

// Notify when image is selected
document.addEventListener('click', (e) => {
    const img = e.target.closest('img');
    if (img && window.imageSelectMode) {
        chrome.runtime.sendMessage({
            action: 'imageSelected',
            imageSrc: img.src
        });
        window.imageSelectMode = false;
    }
});

function extractMainContent() {
    const article = document.querySelector('article');
    if (article) return article.innerText;
    
    const mainSelectors = ['main', '.main-content', '.content', '#content', '.post-content', '.entry-content'];
    for (const selector of mainSelectors) {
        const element = document.querySelector(selector);
        if (element && element.innerText.length > 200) return element.innerText;
    }
    
    const excludeSelectors = ['nav', 'header', 'footer', '.navigation', '.menu', '.sidebar', '.comments', '.advertisement'];
    const clone = document.body.cloneNode(true);
    excludeSelectors.forEach(selector => {
        const elements = clone.querySelectorAll(selector);
        elements.forEach(el => el.remove());
    });
    
    return clone.innerText.replace(/\s+/g, ' ').trim();
}