/**
 * Reusable dropdown menu controller.
 * Provides accessible anchored positioning, smooth CSS-driven transitions,
 * keyboard navigation, and automatic dismissal.
 */
export function createDropdownMenu({
  button,
  menu,
  onSelect = null,
  isReducedMotion = () => false,
  gap = 6,
}) {
  if (!button || !menu) return null;

  let isOpen = false;
  let closeTimeout = null;

  // ARIA and accessibility attributes
  button.setAttribute('aria-haspopup', 'menu');
  button.setAttribute('aria-expanded', 'false');
  if (menu.id) {
    button.setAttribute('aria-controls', menu.id);
  }

  menu.setAttribute('role', 'menu');
  menu.hidden = true;
  menu.setAttribute('inert', '');

  function getItems() {
    return Array.from(menu.querySelectorAll('[role="menuitem"], .top-menu-item, button'));
  }

  // Ensure all items have role="menuitem" and tabindex="-1"
  for (const item of getItems()) {
    item.setAttribute('role', 'menuitem');
    item.setAttribute('tabindex', '-1');
  }

  function positionMenu() {
    const rect = button.getBoundingClientRect();
    const menuWidth = menu.offsetWidth || 160;
    const menuHeight = menu.offsetHeight || 96;

    let top = rect.bottom + gap;
    // Flip above button if overflowing bottom and space above exists
    if (top + menuHeight > window.innerHeight && rect.top - menuHeight - gap > 0) {
      top = rect.top - menuHeight - gap;
    }

    // Right-align with button
    let left = rect.right - menuWidth;
    // Viewport bounds clamp (minimum 8px margin, safe for 360px viewport)
    if (left + menuWidth > window.innerWidth - 8) {
      left = window.innerWidth - menuWidth - 8;
    }
    if (left < 8) {
      left = 8;
    }

    menu.style.top = `${Math.round(top)}px`;
    menu.style.left = `${Math.round(left)}px`;
  }

  function open() {
    if (isOpen) return;
    isOpen = true;

    if (closeTimeout) {
      clearTimeout(closeTimeout);
      closeTimeout = null;
    }

    menu.hidden = false;
    menu.removeAttribute('inert');
    button.setAttribute('aria-expanded', 'true');

    positionMenu();

    const calm = isReducedMotion();
    if (calm) {
      menu.classList.add('open');
    } else {
      // Force layout reflow before triggering transition
      void menu.offsetHeight;
      menu.classList.add('open');
    }

    // Focus first item
    const items = getItems();
    if (items.length > 0) {
      items[0].focus();
    }

    // Attach dismissal listeners
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('resize', handleDismiss);
    window.addEventListener('scroll', handleDismiss, true);
  }

  function close(returnFocus = true) {
    if (!isOpen) return;
    isOpen = false;

    button.setAttribute('aria-expanded', 'false');
    menu.classList.remove('open');

    // Remove dismissal listeners
    document.removeEventListener('pointerdown', handlePointerDown);
    window.removeEventListener('resize', handleDismiss);
    window.removeEventListener('scroll', handleDismiss, true);

    const calm = isReducedMotion();

    const finalizeClose = () => {
      menu.hidden = true;
      menu.setAttribute('inert', '');
      if (returnFocus && typeof button.focus === 'function') {
        button.focus();
      }
    };

    if (calm) {
      finalizeClose();
    } else {
      let transitioned = false;
      const onEnd = (e) => {
        if (e && e.target !== menu) return;
        if (transitioned) return;
        transitioned = true;
        menu.removeEventListener('transitionend', onEnd);
        if (closeTimeout) {
          clearTimeout(closeTimeout);
          closeTimeout = null;
        }
        finalizeClose();
      };

      menu.addEventListener('transitionend', onEnd);
      // Safety timeout in case transitionend does not fire
      closeTimeout = setTimeout(() => {
        onEnd();
      }, 180);
    }
  }

  function toggle() {
    if (isOpen) {
      close(false);
    } else {
      open();
    }
  }

  function handlePointerDown(e) {
    if (!isOpen) return;
    if (button.contains(e.target) || menu.contains(e.target)) {
      return;
    }
    close(false);
  }

  function handleDismiss() {
    if (isOpen) {
      close(false);
    }
  }

  // Button trigger handlers
  button.addEventListener('click', (e) => {
    e.stopPropagation();
    toggle();
  });

  button.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      open();
      const items = getItems();
      if (items.length > 0) items[items.length - 1].focus();
    } else if (e.key === 'Escape') {
      if (isOpen) {
        e.preventDefault();
        close(true);
      }
    }
  });

  // Menu keyboard navigation
  menu.addEventListener('keydown', (e) => {
    const items = getItems();
    const currentIndex = items.indexOf(document.activeElement);

    if (e.key === 'Escape') {
      e.preventDefault();
      close(true);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % items.length : 0;
      items[nextIndex]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIndex = currentIndex >= 0 ? (currentIndex - 1 + items.length) % items.length : items.length - 1;
      items[prevIndex]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      items[items.length - 1]?.focus();
    } else if (e.key === 'Tab') {
      close(false);
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (currentIndex >= 0 && items[currentIndex]) {
        e.preventDefault();
        items[currentIndex].click();
      }
    }
  });

  // Item click handler
  menu.addEventListener('click', (e) => {
    const item = e.target.closest('[role="menuitem"], .top-menu-item, button');
    if (item && menu.contains(item)) {
      if (typeof onSelect === 'function') {
        onSelect(item.id, item);
      }
      close(true);
    }
  });

  return {
    open,
    close,
    toggle,
    isOpen: () => isOpen,
    reposition: positionMenu,
    destroy() {
      close(false);
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('resize', handleDismiss);
      window.removeEventListener('scroll', handleDismiss, true);
    },
  };
}
