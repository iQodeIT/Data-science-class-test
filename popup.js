document.addEventListener('DOMContentLoaded', () => {
  const mapButton = document.getElementById('map-button');
  const startButton = document.getElementById('start-button');
  const urlsTextarea = document.getElementById('urls');
  const selectorDisplay = document.getElementById('selector');

  // Load the saved selector on popup open
  chrome.storage.local.get(['buttonSelector'], (result) => {
    if (result.buttonSelector) {
      selectorDisplay.textContent = result.buttonSelector;
    }
  });

  // Listener for messages from other scripts (e.g., content script)
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'selector-updated') {
      selectorDisplay.textContent = message.selector;
    }
  });

  mapButton.addEventListener('click', () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        files: ['content.js']
      }, () => {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'start-mapping' });
        window.close(); // Close popup to allow element selection
      });
    });
  });

  startButton.addEventListener('click', () => {
    const urls = urlsTextarea.value.split('\n').filter(url => url.trim() !== '');
    if (urls.length > 0) {
      chrome.storage.local.get(['buttonSelector'], (result) => {
        if (result.buttonSelector) {
          chrome.runtime.sendMessage({
            action: 'start-automation',
            urls: urls,
            selector: result.buttonSelector
          });
          window.close();
        } else {
          alert('Please select a button first.');
        }
      });
    } else {
      alert('Please enter at least one URL.');
    }
  });
});
