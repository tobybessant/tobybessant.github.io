// Opens product screenshots in a modal <dialog>. The page behind is inert while
// it's open, so clicks on the backdrop only ever close it. Esc works natively.
document.addEventListener("click", (event) => {
  const opener = event.target.closest("[data-lightbox]");
  if (opener) {
    document.getElementById(opener.dataset.lightbox).showModal();
    return;
  }

  const dialog = event.target.closest("dialog.lightbox");
  if (dialog && (event.target === dialog || event.target.closest(".lightbox-close"))) {
    dialog.close();
  }
});
