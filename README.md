# New Tab Custom Background Extension

Overrides the Chrome New Tab Page with a customizable background while keeping core functionality like Google Search and Shortcut icons.

## Features
- **Not blank**: Provides a Search Bar and displays your Top Sites via `chrome.topSites`.
- **Custom Backgrounds**: 
    - Choose from 4 built-in aesthetic samples.
    - Upload your own image.
- **Adjustments**: Blur, Opacity, Size, Position.
- **Persistent**: Saves selection to local storage.

## Installation
1. `chrome://extensions` > Developer Mode > Load Unpacked > Select this folder.
2. Open a New Tab.
3. Use the extension icon (Popup) to change background settings.

## Note on "Shortcuts"
Since this uses `chrome_url_overrides`, we cannot simply "show" the native Chrome new tab shortcuts. Instead, we use the `chrome.topSites` API to fetch your most visited sites and display them as a list of icons. They may look slightly different from the native ones but serve the same purpose.
