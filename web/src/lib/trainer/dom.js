export function mustGetEl(sel, root = document) {
  const el = root.querySelector(sel);
  if (!el) throw new Error(`Не найден элемент: ${sel}`);
  return el;
}

export function isTypingTarget(target) {
  const el = target instanceof Element ? target : null;
  if (!el) return false;
  if (el.closest?.("[contenteditable='true']")) return true;
  const tag = el.tagName?.toLowerCase?.() || "";
  return tag === "input" || tag === "textarea" || tag === "select";
}
