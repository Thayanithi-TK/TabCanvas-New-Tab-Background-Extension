document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const sampleItems = document.querySelectorAll('.sample-item');
  const imageUpload = document.getElementById('imageUpload');
  const fileName = document.getElementById('fileName');
  const opacityRange = document.getElementById('opacityRange');
  const blurRange = document.getElementById('blurRange');
  const bgSize = document.getElementById('bgSize');
  const bgPos = document.getElementById('bgPos');
  const resetBtn = document.getElementById('resetBtn');
  const status = document.getElementById('status');

  // State
  let config = { opacity: 1, blur: 0, size: 'cover', position: 'center' };

  // Load saved settings
  chrome.storage.local.get(['bgType', 'bgData', 'bgConfig'], (result) => {
    if (result.bgConfig) config = result.bgConfig;
    updateUI(config);

    if (result.bgType === 'sample') {
      highlightSample(result.bgData);
    } else if (result.bgType === 'upload') {
      fileName.textContent = 'Custom Image Saved';
    }
  });

  // Sample Selection
  sampleItems.forEach(item => {
    item.addEventListener('click', () => {
      const src = item.getAttribute('data-src');
      saveSettings('sample', src);
      highlightSample(src);
      fileName.textContent = 'No file selected';
    });
  });

  // File Upload
  imageUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      status.textContent = 'File too large (>5MB)';
      status.style.color = 'red';
      return;
    }

    fileName.textContent = file.name;
    const reader = new FileReader();
    reader.onload = (event) => {
      saveSettings('upload', event.target.result);
      clearSampleHighlight();
    };
    reader.readAsDataURL(file);
  });

  // Controls
  [opacityRange, blurRange, bgSize, bgPos].forEach(el => {
    el.addEventListener('input', updateConfig);
  });

  // Reset
  resetBtn.addEventListener('click', () => {
    chrome.storage.local.clear(() => {
      config = { opacity: 1, blur: 0, size: 'cover', position: 'center' };
      updateUI(config);
      clearSampleHighlight();
      fileName.textContent = 'No file selected';
      status.textContent = 'Reset to default';
      status.style.color = 'black';
    });
  });

  function updateConfig() {
    config.opacity = opacityRange.value;
    config.blur = blurRange.value;
    config.size = bgSize.value;
    config.position = bgPos.value;

    // We only save config if we have a bgType set, or should we save it anyway?
    // Let's save it so it persists. We need to know current bgType/bgData too.
    chrome.storage.local.get(['bgType', 'bgData'], (res) => {
      if (res.bgType) {
        chrome.storage.local.set({ bgConfig: config });
      }
    });
  }

  function saveSettings(type, data) {
    chrome.storage.local.set({
      bgType: type,
      bgData: data,
      bgConfig: config
    }, () => {
      status.textContent = 'Background Saved!';
      status.style.color = 'green';
      setTimeout(() => status.textContent = '', 2000);
    });
  }

  function highlightSample(src) {
    sampleItems.forEach(item => {
      if (item.getAttribute('data-src') === src) {
        item.classList.add('selected');
      } else {
        item.classList.remove('selected');
      }
    });
  }

  function clearSampleHighlight() {
    sampleItems.forEach(item => item.classList.remove('selected'));
  }

  function updateUI(cfg) {
    opacityRange.value = cfg.opacity;
    blurRange.value = cfg.blur;
    bgSize.value = cfg.size;
    bgPos.value = cfg.position;
  }
});
