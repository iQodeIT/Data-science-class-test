document.addEventListener('DOMContentLoaded', () => {
    console.log('PinGenius Creator script loaded!');

    // Get references to the DOM elements
    const controlsContainer = document.querySelector('.controls-container');
    const pinPreview = document.getElementById('pin-preview');

    // --- Get references to DOM elements ---

    // Input fields
    const headlineInput = document.getElementById('headline-input');
    const mainTextInput = document.getElementById('main-text-input');
    const proTipLabel = document.getElementById('pro-tip-label');
    const proTipInput = document.getElementById('pro-tip-input');
    const ctaInput = document.getElementById('cta-input');

    // Preview elements
    const headlinePreview = document.getElementById('headline-preview');
    const mainTextPreview = document.getElementById('main-text-preview');
    const proTipLabelPreview = document.getElementById('pro-tip-label-preview');
    const proTipTextPreview = document.getElementById('pro-tip-text-preview');
    const ctaPreview = document.getElementById('cta-preview');

    // Customization fields
    const bgColorPicker = document.getElementById('bg-color-picker');
    const bgImagePicker = document.getElementById('bg-image-picker');
    const exportBtn = document.getElementById('export-btn');


    // --- Text Style Elements ---
    const textStyleControls = {
        headline: {
            color: document.getElementById('headline-color-picker'),
            size: document.getElementById('headline-size-slider'),
            sizeValue: document.getElementById('headline-size-value'),
            preview: headlinePreview
        },
        mainText: {
            color: document.getElementById('main-text-color-picker'),
            size: document.getElementById('main-text-size-slider'),
            sizeValue: document.getElementById('main-text-size-value'),
            preview: mainTextPreview
        },
        proTip: {
            color: document.getElementById('pro-tip-color-picker'),
            size: document.getElementById('pro-tip-size-slider'),
            sizeValue: document.getElementById('pro-tip-size-value'),
            preview: proTipPreview
        },
        cta: {
            color: document.getElementById('cta-color-picker'),
            size: document.getElementById('cta-size-slider'),
            sizeValue: document.getElementById('cta-size-value'),
            preview: ctaPreview
        }
    };

    // --- Functions ---

    // Function to update the live preview
    function updatePreview() {
        // Update headline
        headlinePreview.textContent = headlineInput.value;
        // Update main text
        mainTextPreview.textContent = mainTextInput.value;
        // Update pro-tip/fact
        proTipLabelPreview.textContent = proTipLabel.value + ': ';
        proTipTextPreview.textContent = proTipInput.value;
        // Update CTA
        ctaPreview.textContent = ctaInput.value;
    }

    // --- Draggable Functionality ---
    function makeDraggable(element) {
        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;

        element.onmousedown = dragMouseDown;

        function dragMouseDown(e) {
            e = e || window.event;
            e.preventDefault();
            // Get the mouse cursor position at startup:
            pos3 = e.clientX;
            pos4 = e.clientY;
            document.onmouseup = closeDragElement;
            // Call a function whenever the cursor moves:
            document.onmousemove = elementDrag;
        }

        function elementDrag(e) {
            e = e || window.event;
            e.preventDefault();
            // Calculate the new cursor position:
            pos1 = pos3 - e.clientX;
            pos2 = pos4 - e.clientY;
            pos3 = e.clientX;
            pos4 = e.clientY;
            // Set the element's new position, but constrain it to the parent
            const parentRect = pinPreview.getBoundingClientRect();
            const elemRect = element.getBoundingClientRect();

            let newTop = element.offsetTop - pos2;
            let newLeft = element.offsetLeft - pos1;

            // Constrain top
            if (newTop < 0) newTop = 0;
            if (newTop + elemRect.height > parentRect.height) newTop = parentRect.height - elemRect.height;

            // Constrain left
            if (newLeft < 0) newLeft = 0;
            if (newLeft + elemRect.width > parentRect.width) newLeft = parentRect.width - elemRect.width;

            element.style.top = newTop + "px";
            element.style.left = newLeft + "px";
        }

        function closeDragElement() {
            // Stop moving when mouse button is released:
            document.onmouseup = null;
            document.onmousemove = null;
        }
    }


    // --- Event Listeners ---

    // Add event listeners to all input fields
    controlsContainer.addEventListener('input', updatePreview);
    controlsContainer.addEventListener('change', updatePreview); // For the select dropdown

    // Initial call to set the preview from placeholder values
    updatePreview();

    // Background color listener
    bgColorPicker.addEventListener('input', () => {
        pinPreview.style.backgroundColor = bgColorPicker.value;
        pinPreview.style.backgroundImage = 'none'; // Remove image when a color is selected
    });

    // Background image listener
    bgImagePicker.addEventListener('change', () => {
        const file = bgImagePicker.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                pinPreview.style.backgroundImage = `url('${e.target.result}')`;
            };
            reader.readAsDataURL(file);
        }
    });

    // --- Text Style Listeners ---
    for (const key in textStyleControls) {
        const controls = textStyleControls[key];

        // Color listener
        controls.color.addEventListener('input', () => {
            controls.preview.style.color = controls.color.value;
        });

        // Size listener
        controls.size.addEventListener('input', () => {
            const size = controls.size.value;
            controls.preview.style.fontSize = `${size}px`;
            controls.sizeValue.textContent = size;
        });

        // Set initial values on load
        controls.preview.style.color = controls.color.value;
        controls.preview.style.fontSize = `${controls.size.value}px`;
    }

    // --- Apply Draggable Functionality ---
    for (const key in textStyleControls) {
        makeDraggable(textStyleControls[key].preview);
    }

    // --- Export Listener ---
    exportBtn.addEventListener('click', () => {
        // Temporarily remove box-shadow for cleaner export
        const originalShadow = pinPreview.style.boxShadow;
        pinPreview.style.boxShadow = 'none';

        html2canvas(pinPreview, {
            useCORS: true,
            allowTaint: true,
            backgroundColor: null // Use the actual background color/image
        }).then(canvas => {
            // Restore box-shadow
            pinPreview.style.boxShadow = originalShadow;

            const link = document.createElement('a');
            link.download = 'pingenius-pin.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
        });
    });
});
