const STORAGE_NAME = "md";
const DONE_TYPING_INTERVAL = 750;

let typingTimer = null;

document.addEventListener("DOMContentLoaded", () => {
    const textarea = document.getElementById("md-input");
    const markdownDisplay = document.getElementById("md");

    function doneTyping() {
        localStorage.setItem(STORAGE_NAME, textarea.value);
    }

    textarea.addEventListener("input", _ => {
        if (typingTimer != null)
            clearTimeout(typingTimer);

        typingTimer = setTimeout(doneTyping, DONE_TYPING_INTERVAL);
    });

    textarea.addEventListener("keyup", _ => {
        markdownDisplay.innerHTML = marked.parse(textarea.value);
    });

    textarea.value = localStorage.getItem(STORAGE_NAME);
    markdownDisplay.innerHTML = marked.parse(textarea.value);
});
