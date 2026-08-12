// Shared close-on-escape / close-on-outside-tap logic for lightweight
// disclosure menus (e.g. MobileTopBar's "more" panel) that render as a
// plain absolutely-positioned panel rather than a native <dialog>.

export function isEscapeKey(key: string): boolean {
  return key === "Escape";
}

export function isOutsideTarget(
  container: { contains: (node: Node) => boolean } | null,
  target: Node | null
): boolean {
  if (!container || !target) return true;
  return !container.contains(target);
}
