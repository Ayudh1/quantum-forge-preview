/**
 * Hybrid touch/pointer controller: tap a drawer particle to launch it cleanly
 * into the Quantum Chamber, OR drag-and-drop it directly into the chamber.
 * Cleanly removes all pointer listeners on unmount.
 */
export function attachParticleControl(element, { onDragStart, onDragMove, onDrop, onTap }) {
  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let isDragging = false;
  let ghost = null;
  let originRect = null;
  let pointerType = 'mouse';

  function removeGhost(springBack = false) {
    if (!ghost) return;
    const node = ghost;
    ghost = null;
    if (springBack && originRect) {
      node.classList.add('is-returning');
      node.style.left = `${originRect.left + originRect.width / 2}px`;
      node.style.top = `${originRect.top + originRect.height / 2}px`;
      node.style.opacity = '0.2';
      node.style.transform = 'translate(-50%, -50%) scale(0.84)';
      window.setTimeout(() => node.remove(), 240);
    } else {
      node.remove();
    }
  }

  function onDown(e) {
    if (pointerId !== null || (e.button !== undefined && e.button !== 0)) return;
    pointerId = e.pointerId;
    pointerType = e.pointerType || 'mouse';
    startX = e.clientX;
    startY = e.clientY;
    isDragging = false;
    originRect = element.getBoundingClientRect();
    try {
      element.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
  }

  function onMove(e) {
    if (e.pointerId !== pointerId) return;
    if (!isDragging && Math.hypot(e.clientX - startX, e.clientY - startY) >= 8) {
      isDragging = true;
      ghost = element.cloneNode(true);
      ghost.classList.add('drag-ghost');
      ghost.style.width = `${originRect.width}px`;
      document.body.appendChild(ghost);
      element.style.opacity = '0.35';
      if (onDragStart) onDragStart();
    }
    if (isDragging && ghost) {
      const gx = e.clientX;
      const gy = e.clientY + (pointerType === 'touch' ? -40 : 0);
      ghost.style.left = `${gx}px`;
      ghost.style.top = `${gy}px`;
      if (onDragMove) onDragMove(gx, gy);
    }
  }

  function finish(e, canceled) {
    if (e.pointerId !== pointerId) return;
    pointerId = null;
    element.style.opacity = '';
    try {
      element.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }

    if (canceled) {
      removeGhost(true);
      if (onDragMove) onDragMove(-9999, -9999);
      return;
    }

    if (!isDragging) {
      removeGhost(false);
      if (onDragMove) onDragMove(-9999, -9999);
      if (onTap) onTap();
      return;
    }

    const dropX = e.clientX;
    const dropY = e.clientY + (pointerType === 'touch' ? -40 : 0);
    if (onDragMove) onDragMove(-9999, -9999);
    const accepted = onDrop ? Boolean(onDrop(dropX, dropY)) : false;
    removeGhost(!accepted);
  }

  const onUp = (e) => finish(e, false);
  const onCancel = (e) => finish(e, true);

  element.addEventListener('pointerdown', onDown);
  element.addEventListener('pointermove', onMove);
  element.addEventListener('pointerup', onUp);
  element.addEventListener('pointercancel', onCancel);

  return () => {
    removeGhost(false);
    element.removeEventListener('pointerdown', onDown);
    element.removeEventListener('pointermove', onMove);
    element.removeEventListener('pointerup', onUp);
    element.removeEventListener('pointercancel', onCancel);
  };
}
