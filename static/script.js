function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 1500);
}
function saveFormValues(form) {
    const values = {};

    new FormData(form).forEach((value, key) => {
        values[key] = value;
    });

    sessionStorage.setItem(form.id, JSON.stringify(values));
}

function restoreFormValues() {
    ["salesForm", "expenseForm"].forEach(id => {
        const saved = sessionStorage.getItem(id);

        if (saved) {
            const form = document.getElementById(id);
            const values = JSON.parse(saved);

            Object.keys(values).forEach(name => {
                const field = form.elements.namedItem(name);

                if (field) {
                    field.value = values[name];
                }
            });

            sessionStorage.removeItem(id);
        }
    });
}

restoreFormValues();

async function submitForm(formId, url) {
    const form = document.getElementById(formId);

    form.addEventListener("submit", async function(event) {
        event.preventDefault();

        const otherFormId =
            formId === "salesForm" ? "expenseForm" : "salesForm";

        saveFormValues(document.getElementById(otherFormId));

        try {
            const response = await fetch(url, {
                method: "POST",
                body: new FormData(form)
            });

            const result = await response.json();

            if (result.success) {
                showToast("Record added successfully!");

                setTimeout(() => {
                    window.location.reload();
                }, 1500);

                return;
            } else {
                sessionStorage.removeItem(otherFormId);
                showToast("Record could not be added!");
            }

        } catch (error) {
            sessionStorage.removeItem(otherFormId);
            showToast("Something went wrong!");
            console.error(error);
        }
    });
}

submitForm("salesForm", "/add-sale");
submitForm("expenseForm", "/add-expense");
function toggleMenu() {
    document.getElementById("sidebarNav").classList.toggle("show-menu");
}

document.querySelectorAll("#sidebarNav a").forEach(link => {
    link.addEventListener("click", function() {
        document.getElementById("sidebarNav").classList.remove("show-menu");
    });
});

const resetButton = document.getElementById("resetDemoBtn");

if (resetButton) {
    resetButton.addEventListener("click", async function () {

        const confirmReset = confirm(
            "Are you sure you want to clear all demo records?"
        );

        if (!confirmReset) {
            return;
        }

        try {
            const response = await fetch("/reset-demo", {
                method: "POST"
            });

            const result = await response.json();

            if (response.ok && result.success) {
                sessionStorage.removeItem("salesForm");
                sessionStorage.removeItem("expenseForm");

                alert("Demo reset successfully!");

                window.location.reload();
            } else {
                alert("Unable to reset demo!");
            }

        } catch (error) {
            console.error(error);
            alert("Something went wrong!");
        }
    });
}


