// Background service worker for Knowledge OS Extension

chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: 'saveToKnowledgeOS',
        title: 'Save to Knowledge OS',
        contexts: ['page', 'selection']
    });
    
    chrome.contextMenus.create({
        id: 'saveImage',
        title: 'Save Image to Knowledge OS',
        contexts: ['image']
    });
    
    chrome.contextMenus.create({
        id: 'captureScreenshot',
        title: 'Capture Screenshot to Knowledge OS',
        contexts: ['page']
    });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
    if (info.menuItemId === 'saveImage') {
        console.log("Image right-clicked:", info.srcUrl);
        
        // Store the image URL in storage
        await chrome.storage.local.set({
            pendingImage: info.srcUrl,
            pendingImageTab: tab
        });
        
        // Show badge on extension icon
        chrome.action.setBadgeText({ text: '1' });
        chrome.action.setBadgeBackgroundColor({ color: '#6C63FF' });
        
        // Show notification
        chrome.notifications.create({
            type: 'basic',
            iconUrl: 'icons/icon128.png',
            title: 'Knowledge OS',
            message: 'Image ready! Click the extension icon to attach it to a note.'
        });
    }
});