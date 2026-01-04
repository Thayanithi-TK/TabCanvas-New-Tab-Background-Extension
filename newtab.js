document.addEventListener('DOMContentLoaded', () => {
    // 1. Load Background
    loadBackground();

    // 2. Load Shortcuts
    loadShortcuts();

    // Enable listener for popup updates (optional, if you have user focus on new tab)
    // Actually, popup updates storage, so we can listen to storage changes.
    chrome.storage.onChanged.addListener((changes, namespace) => {
        if (namespace === 'local') {
            loadBackground();
        }
    });
});

function loadBackground() {
    chrome.storage.local.get(['bgType', 'bgData', 'bgConfig'], (result) => {
        const bgLayer = document.getElementById('background-layer');
        if (!bgLayer) return;

        const config = result.bgConfig || { opacity: 1, blur: 0, size: 'cover', position: 'center' };

        // Opacity/Blur is tricky on a persistent background layer if we want content visible.
        // If we blur the layer, it's fine. If we change opacity, what is behind it? 
        // We probably want the background color behind it.

        bgLayer.style.filter = `blur(${config.blur}px)`;
        // If opacity < 1, let it show the base color (defined in css)
        bgLayer.style.opacity = config.opacity;

        bgLayer.style.backgroundSize = config.size;
        bgLayer.style.backgroundPosition = config.position;

        if (result.bgType && result.bgData) {
            if (result.bgType === 'upload') {
                bgLayer.style.backgroundImage = `url('${result.bgData}')`;
            } else if (result.bgType === 'sample') {
                // Important: samples are relative to extension root
                // e.g. "images/sample1.png"
                const fullPath = chrome.runtime.getURL(result.bgData);
                bgLayer.style.backgroundImage = `url('${fullPath}')`;
            }
        } else {
            // Default if nothing selected
            bgLayer.style.backgroundImage = 'none'; // Falls back to CSS color or add a default here
        }
    });
}

function loadShortcuts() {
    const container = document.getElementById('shortcuts-container');
    if (!chrome.topSites) {
        container.innerHTML = '<p>Top Sites permission missing.</p>';
        return;
    }

    chrome.topSites.get((sites) => {
        // Limit to 8
        const top8 = sites.slice(0, 8);

        container.innerHTML = '';
        top8.forEach(site => {
            const a = document.createElement('a');
            a.href = site.url;
            a.className = 'shortcut-item';

            // Try to get a favicon
            // We can use Google's favicon service: https://www.google.com/s2/favicons?domain=...
            const iconUrl = `https://www.google.com/s2/favicons?sz=64&domain_url=${encodeURIComponent(site.url)}`;

            a.innerHTML = `
                <div class="shortcut-icon">
                    <img src="${iconUrl}" alt="${site.title}">
                </div>
                <div class="shortcut-title">${site.title}</div>
            `;
            container.appendChild(a);
        });
    });
}
