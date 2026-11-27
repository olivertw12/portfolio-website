/* Case-study gallery: original-size images, scoped to this project's artwork.
   The links still open the image directly when JavaScript is unavailable. */
(() => {
  const links = [...document.querySelectorAll('[data-gallery-image]')];
  if (!links.length) return;
  const dialog = document.createElement('dialog');
  if (typeof dialog.showModal !== 'function') return;
  dialog.className = 'image-viewer';
  dialog.setAttribute('aria-labelledby', 'image-viewer-title');
  dialog.setAttribute('aria-describedby', 'image-viewer-help');
  dialog.innerHTML = `
    <h2 class="sr" id="image-viewer-title">Project image viewer</h2>
    <p class="sr" id="image-viewer-help">Use the left and right arrow keys to browse images. Press Escape to close.</p>
    <div class="viewer-toolbar">
      <span class="viewer-count" aria-live="polite" aria-atomic="true"></span>
      <a class="viewer-original text-link" target="_blank" rel="noopener">Full-size file</a>
      <button type="button" class="btn paper viewer-close" aria-label="Close image viewer" autofocus>Close</button>
    </div>
    <div class="viewer-stage">
      <div class="viewer-canvas"><img class="viewer-image" alt=""><p class="viewer-message" role="status"></p></div>
    </div>
    <p class="viewer-caption"></p>
    <div class="viewer-paging">
      <button type="button" class="btn paper viewer-prev" aria-label="Previous image">Previous</button>
      <button type="button" class="btn paper viewer-next" aria-label="Next image">Next</button>
    </div>`;
  document.body.append(dialog);
  const image = dialog.querySelector('.viewer-image'), count = dialog.querySelector('.viewer-count');
  const caption = dialog.querySelector('.viewer-caption'), original = dialog.querySelector('.viewer-original');
  const stage = dialog.querySelector('.viewer-stage'), message = dialog.querySelector('.viewer-message');
  const prev = dialog.querySelector('.viewer-prev'), next = dialog.querySelector('.viewer-next');
  const close = dialog.querySelector('.viewer-close');
  let current = 0, opener, touchStart;
  if (links.length === 1) {
    prev.hidden = next.hidden = true;
    dialog.querySelector('.viewer-paging').hidden = true;
  }

  const render = index => {
    current = (index + links.length) % links.length;
    const item = links[current], description = item.dataset.caption || 'Project image';
    image.hidden = true;
    message.hidden = false;
    message.textContent = 'Loading image…';
    stage.setAttribute('aria-busy', 'true');
    count.textContent = `${current + 1} / ${links.length}`;
    caption.textContent = description;
    image.alt = description;
    original.href = item.dataset.original || item.href;
    image.src = item.href;
  };
  image.addEventListener('load', () => {
    image.hidden = false;
    message.hidden = true;
    stage.setAttribute('aria-busy', 'false');
  });
  image.addEventListener('error', () => {
    message.textContent = 'This image could not be loaded. Try the full-size file.';
    stage.setAttribute('aria-busy', 'false');
  });
  links.forEach((link, index) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      render(index);
      dialog.showModal();
      document.documentElement.classList.add('image-viewer-open');
    });
  });
  prev.addEventListener('click', () => render(current - 1));
  next.addEventListener('click', () => render(current + 1));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('image-viewer-open');
    touchStart = null;
    opener?.focus({ preventScroll: true });
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Tab') {
      const controls = [...dialog.querySelectorAll('button:not([hidden]), a[href]')];
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      render(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  stage.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
  }, { passive: true });
  stage.addEventListener('touchend', event => {
    if (!touchStart || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - touchStart.x, dy = event.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (links.length > 1 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      event.preventDefault();
      render(current + (dx < 0 ? 1 : -1));
    }
  }, { passive: false });
  stage.addEventListener('touchcancel', () => { touchStart = null; }, { passive: true });
})();
