export const CHURCH_MODE_PATH = "/church";

// Set by Home right before it pushes /church, so Church Mode's "Home" and
// "Return Home" controls can step back through history (Android/browser Back
// then behaves the same) instead of stacking a second Home entry. A direct
// visit or reload of /church has no flag and navigates to "/" instead.
const OPENED_FROM_HOME_KEY = "menorah-bible-quiz-church-opened-from-home";

export function markChurchModeOpenedFromHome() {
  try {
    window.sessionStorage.setItem(OPENED_FROM_HOME_KEY, "1");
  } catch {
    // Storage unavailable (private mode): Church Mode falls back to "/".
  }
}

export function consumeChurchModeOpenedFromHome(): boolean {
  try {
    const opened = window.sessionStorage.getItem(OPENED_FROM_HOME_KEY) === "1";
    window.sessionStorage.removeItem(OPENED_FROM_HOME_KEY);
    return opened;
  } catch {
    return false;
  }
}
