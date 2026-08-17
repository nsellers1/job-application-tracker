const modal = document.getElementById("modal");
const form = document.getElementById("applicationForm");

const addBtn = document.getElementById("addApplicationBtn");
const closeBtn = document.getElementById("closeModal");
const cancelBtn = document.getElementById("cancelBtn");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");

const table = document.getElementById("applicationTable");
const emptyState = document.getElementById("emptyState");

let editingId = null;

async function loadApplications() {
    try {
        const search = searchInput.value;
        const status = statusFilter.value;

        const params = new URLSearchParams({
            search,
            status
        });

        const response = await fetch(`/api/applications?${params}`);

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const applications = await response.json();

        renderApplications(applications);

    } catch (error) {
        console.error("Error loading applications:", error);
    }
}

function getDeadlineStatus(deadline) {
    if (!deadline) {
        return {
            text: "-",
            className: ""
        };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const deadlineDate = new Date(`${deadline}T00:00:00`);
    deadlineDate.setHours(0, 0, 0, 0);

    const difference = Math.ceil(
        (deadlineDate - today) / (1000 * 60 * 60 * 24)
    );

    if (difference < 0) {
        return {
            text: "Overdue",
            className: "deadline-overdue"
        };
    }

    if (difference === 0) {
        return {
            text: "Due today",
            className: "deadline-urgent"
        };
    }

    if (difference === 1) {
        return {
            text: "Due tomorrow",
            className: "deadline-urgent"
        };
    }

    if (difference <= 3) {
        return {
            text: `Due in ${difference} days`,
            className: "deadline-warning"
        };
    }

    return {
        text: `Due in ${difference} days`,
        className: "deadline-normal"
    };
}

function renderApplications(applications) {
    table.innerHTML = "";

    if (applications.length === 0) {
        emptyState.style.display = "block";
        return;
    }

    emptyState.style.display = "none";

    applications.forEach(application => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td><strong>${escapeHTML(application.company)}</strong></td>
            <td>${escapeHTML(application.position)}</td>
            <td>${escapeHTML(application.location || "-")}</td>

            <td>
                <span class="status status-${application.status}">
                    ${application.status}
                </span>
            </td>

            <td>${application.date_applied || "-"}</td>

            <td>
    <div>${application.deadline || "-"}</div>

    ${
        application.deadline
            ? (() => {
                const deadlineStatus =
                    getDeadlineStatus(application.deadline);

                return `
                    <small class="${deadlineStatus.className}">
                        ${deadlineStatus.text}
                    </small>
                `;
            })()
            : ""
    }
</td>

            <td>
                <button class="action-btn"
                    onclick="editApplication(${application.id})">
                    Edit
                </button>

                <button class="action-btn delete-btn"
                    onclick="deleteApplication(${application.id})">
                    Delete
                </button>
            </td>
        `;

        table.appendChild(row);
    });
}

async function loadStats() {
    const response = await fetch("/api/stats");
    const stats = await response.json();

    document.getElementById("total").textContent = stats.total || 0;
    document.getElementById("applied").textContent = stats.applied || 0;
    document.getElementById("interviews").textContent = stats.interviews || 0;
    document.getElementById("offers").textContent = stats.offers || 0;
    document.getElementById("rejected").textContent = stats.rejected || 0;
}

function openModal(application = null) {

    modal.classList.remove("hidden");

    if (application) {
        document.getElementById("modalTitle").textContent =
            "Edit Application";

        document.getElementById("applicationId").value = application.id;
        document.getElementById("company").value = application.company;
        document.getElementById("position").value = application.position;
        document.getElementById("location").value =
            application.location || "";
        document.getElementById("status").value = application.status;
        document.getElementById("dateApplied").value =
            application.date_applied || "";
        document.getElementById("deadline").value =
            application.deadline || "";
        document.getElementById("notes").value =
            application.notes || "";

        editingId = application.id;

    } else {
        document.getElementById("modalTitle").textContent =
            "Add Application";

        form.reset();
        editingId = null;
    }
}

function closeModal() {
    modal.classList.add("hidden");
    form.reset();
    editingId = null;
}

form.addEventListener("submit", async event => {
    event.preventDefault();

    const application = {
        company: document.getElementById("company").value.trim(),
        position: document.getElementById("position").value.trim(),
        location: document.getElementById("location").value.trim(),
        status: document.getElementById("status").value,
        date_applied: document.getElementById("dateApplied").value,
        deadline: document.getElementById("deadline").value,
        notes: document.getElementById("notes").value.trim()
    };

    try {
        let response;

        if (editingId) {
            response = await fetch(`/api/applications/${editingId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(application)
            });
        } else {
            response = await fetch("/api/applications", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(application)
            });
        }

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(
                errorData.error || "Unable to save application."
            );
        }

        closeModal();
        await refresh();

    } catch (error) {
        console.error("Error saving application:", error);
        alert(`Could not save application: ${error.message}`);
    }
});

async function editApplication(id) {

    const response = await fetch("/api/applications");
    const applications = await response.json();

    const application = applications.find(app => app.id === id);

    if (application) {
        openModal(application);
    }
}

async function deleteApplication(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this application?"
    );

    if (!confirmed) return;

    await fetch(`/api/applications/${id}`, {
        method: "DELETE"
    });

    await refresh();
}

function escapeHTML(value) {

    const div = document.createElement("div");
    div.textContent = value;

    return div.innerHTML;
}

async function refresh() {
    await loadApplications();
    await loadStats();
}

addBtn.addEventListener("click", () => openModal());
closeBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);

searchInput.addEventListener("input", loadApplications);
statusFilter.addEventListener("change", loadApplications);

refresh();