/* Copy the blank practice template only; no storage, uploads or clipboard reads. */
(function () {
  'use strict';
  var button = document.getElementById('notebook-copy');
  var status = document.getElementById('notebook-copy-status');
  var details = document.querySelector('.copy-template');
  var template = details && details.querySelector('pre');
  if (!button || !status || !template) return;
  button.hidden = false;
  button.addEventListener('click', function () {
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = 'Copying prompts…';
    function manualCopy() {
      details.open = true;
      template.setAttribute('tabindex', '-1');
      template.focus();
      status.textContent = 'Copy wasn’t available. Select the text below and copy it manually.';
      button.disabled = false;
    }
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
        manualCopy();
        return;
      }
      // Call within the click gesture so browsers can authorize clipboard access.
      Promise.resolve(navigator.clipboard.writeText(template.textContent)).then(function () {
        status.textContent = 'Copied — paste into your Notes app.';
        button.disabled = false;
      }, manualCopy);
    } catch (_) {
      manualCopy();
    }
  });
})();
