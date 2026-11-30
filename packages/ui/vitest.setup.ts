// jsdom has <dialog> but not showModal()/close(). These stand-ins only toggle
// the open attribute and fire "close"; focus containment, the top layer and
// focus return are browser behavior, checked in a real browser instead.
HTMLDialogElement.prototype.showModal = function showModal() {
	this.setAttribute("open", "");
};
HTMLDialogElement.prototype.close = function close() {
	this.removeAttribute("open");
	this.dispatchEvent(new Event("close"));
};
