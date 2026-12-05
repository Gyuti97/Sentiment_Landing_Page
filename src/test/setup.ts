import '@testing-library/jest-dom';

// JSDOM lacks native dialogs; focus and Escape are verified in the browser.
HTMLDialogElement.prototype.showModal = function () {
  this.setAttribute('open', '');
};
HTMLDialogElement.prototype.close = function () {
  this.removeAttribute('open');
  this.dispatchEvent(new Event('close'));
};
