let mappingMode = false;
let highlightElement = null;

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'start-mapping') {
    startMapping();
  } else if (message.action === 'click-button') {
    clickButton(message.selector);
  }
});

function startMapping() {
  if (mappingMode) return;
  mappingMode = true;
  document.addEventListener('mouseover', mouseoverHandler);
  document.addEventListener('mouseout', mouseoutHandler);
  document.addEventListener('click', clickHandler, true); // Use capturing to prevent page navigation
}

function stopMapping() {
  mappingMode = false;
  if (highlightElement) {
    highlightElement.style.outline = '';
  }
  document.removeEventListener('mouseover', mouseoverHandler);
  document.removeEventListener('mouseout', mouseoutHandler);
  document.removeEventListener('click', clickHandler, true);
}

function mouseoverHandler(e) {
  if (!mappingMode) return;
  highlightElement = e.target;
  highlightElement.style.outline = '2px solid red';
}

function mouseoutHandler(e) {
  if (!mappingMode) return;
  if (highlightElement) {
    highlightElement.style.outline = '';
  }
}

function clickHandler(e) {
  if (!mappingMode) return;
  e.preventDefault();
  e.stopPropagation();

  const selector = getSelector(e.target);
  chrome.storage.local.set({ buttonSelector: selector }, () => {
    console.log(`Selector saved: ${selector}`);
    // Let popup know the selector has been updated
    chrome.runtime.sendMessage({ action: 'selector-updated', selector: selector });
  });
  stopMapping();
}

function getSelector(element) {
    let selector = "";
    while (element.parentElement) {
        let tagName = element.tagName.toLowerCase();
        let classNames = Array.from(element.classList).join(".");
        let id = element.id ? "#" + element.id : "";
        let segment = tagName + id + (classNames ? "." + classNames : "");

        let siblings = Array.from(element.parentElement.children);
        let sameTagSiblings = siblings.filter(sibling => sibling.tagName === element.tagName);

        if (sameTagSiblings.length > 1) {
            let index = sameTagSiblings.indexOf(element) + 1;
            segment += `:nth-of-type(${index})`;
        }

        selector = segment + " > " + selector;
        element = element.parentElement;
    }
    selector = selector.slice(0, -3); // remove last ' > '
    return selector;
}


function clickButton(selector) {
  const button = document.querySelector(selector);
  if (button) {
    button.click();
    chrome.runtime.sendMessage({ action: 'button-clicked' });
  } else {
    console.error(`Button not found with selector: ${selector}`);
  }
}
