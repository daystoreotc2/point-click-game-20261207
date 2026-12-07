// Mouse and keyboard, and the cursor that says what answers back: hovering a hotspot
// shows its verb (Talk, Take, Use, Look) beside a gold dot, and holding an inventory
// item turns the cursor into "Use <item>". Keyboard mirrors the mouse: Tab cycles the
// hotspots, Enter uses the one under the cursor, 1-9 pick an inventory slot, Esc puts
// an item back, M mutes.
import { FIELD, HOTSPOTS } from './config.js';

const VERBS = { talk: 'Talk', take: 'Take', use: 'Use', look: 'Look' };

/**
 * `handlers` is what the game does with each gesture: onHoverHotspot, onClickHotspot,
 * onClickFloor, onAdvanceDialogue, onStart, onSelectItem, onLookItem, onToggleMute,
 * onDeselectItem. `cursor` is the DOM tag that follows the mouse; `canvas` is the scene.
 */
export function createInput(canvas, world, handlers, cursor) {
  let hoverIndex = -1;

  /** Map a mouse event to logical field coordinates, or null when outside the scene. */
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const offsetX = (rect.width - FIELD.width * scale) / 2;
    const offsetY = (rect.height - FIELD.height * scale) / 2;
    const x = (event.clientX - rect.left - offsetX) / scale;
    const y = (event.clientY - rect.top - offsetY) / scale;
    if (x < 0 || x > FIELD.width || y < 0 || y > FIELD.height) return null;
    return { x, y };
  }

  function verbFor(hotspot, selectedItem) {
    if (!hotspot) return 'Walk';
    if (selectedItem) return `Use ${selectedItem.name}`;
    return VERBS[hotspot.kind] ?? 'Look';
  }

  function showCursor(event, hotspot, selectedItem) {
    if (!cursor) return;
    cursor.style.display = 'block';
    cursor.style.left = `${event.clientX + 14}px`;
    cursor.style.top = `${event.clientY + 12}px`;
    cursor.textContent = hotspot ? `${verbFor(hotspot, selectedItem)} · ${hotspot.label}` : 'Walk';
  }

  function hideCursor() {
    if (cursor) cursor.style.display = 'none';
  }

  function updateHover(event, selectedItem) {
    const point = toLogical(event);
    const hotspot = point ? world.hotspotAt(point.x, point.y) : null;
    world.hoverHotspot = hotspot;
    hoverIndex = hotspot ? HOTSPOTS.indexOf(hotspot) : -1;
    handlers.onHoverHotspot(hotspot);
    showCursor(event, hotspot, selectedItem);
    return { point, hotspot };
  }

  function cycleHotspot(direction, selectedItem) {
    hoverIndex = (hoverIndex + direction + HOTSPOTS.length) % HOTSPOTS.length;
    const hotspot = HOTSPOTS[hoverIndex];
    world.hoverHotspot = hotspot;
    handlers.onHoverHotspot(hotspot);
    if (cursor) {
      cursor.style.display = 'block';
      cursor.style.left = '50%';
      cursor.style.top = '16px';
      cursor.style.transform = 'translateX(-50%)';
      cursor.textContent = `${verbFor(hotspot, selectedItem)} · ${hotspot.label}  (Enter to use)`;
    }
  }

  canvas.addEventListener('mousemove', (event) => {
    updateHover(event, handlers.selectedItem ? handlers.selectedItem() : null);
  });
  canvas.addEventListener('mouseleave', () => {
    world.hoverHotspot = null;
    handlers.onHoverHotspot(null);
    hideCursor();
  });
  canvas.addEventListener('click', (event) => {
    const selected = handlers.selectedItem ? handlers.selectedItem() : null;
    const { point, hotspot } = updateHover(event, selected);
    if (!point) return;
    if (handlers.dialogueOpen && handlers.dialogueOpen()) {
      handlers.onAdvanceDialogue();
      return;
    }
    if (handlers.isTitle && handlers.isTitle()) {
      handlers.onStart();
      return;
    }
    if (hotspot) handlers.onClickHotspot(hotspot);
    else handlers.onClickFloor(point.x);
  });
  canvas.addEventListener('contextmenu', (event) => {
    // Right-click looks at a hotspot without walking to it.
    event.preventDefault();
    const point = toLogical(event);
    if (!point) return;
    const hotspot = world.hotspotAt(point.x, point.y);
    if (hotspot && handlers.onLookHotspot) handlers.onLookHotspot(hotspot);
  });

  window.addEventListener('keydown', (event) => {
    const selected = handlers.selectedItem ? handlers.selectedItem() : null;
    if (event.key === 'Tab') {
      event.preventDefault();
      cycleHotspot(event.shiftKey ? -1 : 1, selected);
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      handlers.onToggleMute();
      return;
    }
    if (event.key === 'Escape') {
      handlers.onDeselectItem();
      return;
    }
    if (event.key >= '1' && event.key <= '9') {
      handlers.onSelectItem(Number(event.key) - 1);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (handlers.dialogueOpen && handlers.dialogueOpen()) {
        handlers.onAdvanceDialogue();
        return;
      }
      if (handlers.isTitle && handlers.isTitle()) {
        handlers.onStart();
        return;
      }
      if (world.hoverHotspot) handlers.onClickHotspot(world.hoverHotspot);
    }
  });

  return { cycleHotspot };
}

/** The verb a hotspot answers with, for the renderer and the tests. */
export function verbOf(hotspot, selectedItem) {
  if (!hotspot) return 'Walk';
  if (selectedItem) return `Use ${selectedItem.name}`;
  return VERBS[hotspot.kind] ?? 'Look';
}
