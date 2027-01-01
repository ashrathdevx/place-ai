export function contestClipboard(enabled, warn) {
  if (!enabled) return {};
  function blockContest(event) {
    event.preventDefault();
    event.stopPropagation();
    warn('Contest mode: copying, cutting and pasting are disabled in the solution editor.');
  }
  function contestShortcut(event) {
    const key=event.key.toLowerCase();
    if (((event.ctrlKey || event.metaKey) && !event.altKey && ['c','v','x','insert'].includes(key)) ||
        (event.shiftKey && ['insert','delete'].includes(key))) blockContest(event);
  }
  return {
    onCopyCapture:blockContest, onCutCapture:blockContest, onPasteCapture:blockContest,
    onDropCapture:blockContest, onKeyDownCapture:contestShortcut, onContextMenuCapture:blockContest
  };
}
