let urls = [];
let selector = '';
let currentIndex = 0;
let isAutomating = false;
let clickerTabId = null; // The tab that does the clicking

// Listen for the start message from the popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'start-automation' && !isAutomating) {
    urls = message.urls;
    selector = message.selector;
    currentIndex = 0;
    isAutomating = true;

    // Start with the first URL in a new tab
    if (urls.length > 0) {
      chrome.tabs.create({ url: urls[currentIndex], active: true }, (tab) => {
        clickerTabId = tab.id;
      });
    }
  }
});

// Listen for tab updates to know when to inject the content script
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (isAutomating && tabId === clickerTabId && changeInfo.status === 'complete') {
    // Make sure we are on the correct URL
    if (tab.url.startsWith(urls[currentIndex])) {
      // Inject the content script to click the button
      chrome.scripting.executeScript({
        target: { tabId: clickerTabId },
        files: ['content.js']
      }, () => {
        // After injecting, send message to click the button
        chrome.tabs.sendMessage(clickerTabId, {
          action: 'click-button',
          selector: selector
        });
      });
    }
  }
});

// Listen for new tabs being created. This is how we detect the "Google Play" tab.
chrome.tabs.onCreated.addListener((newTab) => {
  // Check if this new tab was opened by our clicker tab
  if (isAutomating && clickerTabId && newTab.openerTabId === clickerTabId) {
    // A new tab was created by our clicker, which we assume is the target tab.
    // Now, we close the tab that did the clicking.
    const tabToClose = clickerTabId;
    clickerTabId = null; // Reset clickerTabId
    chrome.tabs.remove(tabToClose);

    // Move to the next URL
    currentIndex++;
    if (currentIndex < urls.length) {
      // Open the next URL in a new "clicker" tab
      chrome.tabs.create({ url: urls[currentIndex], active: true }, (tab) => {
        clickerTabId = tab.id;
      });
    } else {
      // Automation is complete
      isAutomating = false;
      urls = [];
      selector = '';
      currentIndex = 0;
    }
  }
});
