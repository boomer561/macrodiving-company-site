'use strict';
(() => {
  for (const box of document.querySelectorAll('[data-decision8]')) {
    const controls = Array.from(box.querySelectorAll('input[type="radio"]'));
    const finding = box.querySelector('[data-finding]');
    const text = box.querySelector('[data-follow]');
    const again = box.querySelector('[data-again]');
    function reset() {
      controls.forEach(c => { c.checked = false; });
      finding.textContent = '';
      text.textContent = '';
      again.disabled = true;
    }
    controls.forEach(c => c.addEventListener('change', () => {
      if (!c.checked) return;
      finding.textContent = c.nextElementSibling.textContent;
      text.textContent = c.dataset.answer;
      again.disabled = false;
    }));
    again.addEventListener('click', () => {reset(); controls[0].focus();});
    reset();
    box.hidden = false;
  }
})();
