// background.js

chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
        console.log('Form Buddy installed. Opening options page.');
        chrome.runtime.openOptionsPage();
    }
});
