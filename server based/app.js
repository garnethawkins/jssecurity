// --- API Communication Layer ---
const API_BASE_URL = 'http://localhost:3000/api';

async function fetchContent() {
    const response = await fetch(`${API_BASE_URL}/data`);
    if (!response.ok) throw new Error('Failed to fetch content.');
    return response.json();
}

async function createContent(newItem) {
    const response = await fetch(`${API_BASE_URL}/data`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem),
    });
    if (!response.ok) throw new Error('Failed to create content.');
    return response.json();
}

async function updateContent(updatedItem) {
    const response = await fetch(`${API_BASE_URL}/data/${updatedItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedItem),
    });
    if (!response.ok) throw new Error('Failed to update content.');
    return response.json();
}

async function deleteContent(id) {
    const response = await fetch(`${API_BASE_URL}/data/${id}`, {
        method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete content.');
    return { success: true };
}

// A helper function to get the full data set, which is useful for the edit modal
// without making another network request.
let localDataCache = [];
const cacheData = (data) => {
    localDataCache = data;
};
const findCachedItemById = (id) => {
    return localDataCache.find(item => item.id === id);
};

// --- UI STATE AND RENDERING LOGIC ---

const elements = {
    publicView: document.getElementById('public-view'),
    adminView: document.getElementById('admin-view'),
    contentDisplay: document.getElementById('content-display'),
    dataTableBody: document.getElementById('data-table-body'),
    addItemForm: document.getElementById('add-item-form'),
    editModal: document.getElementById('edit-modal'),
    editItemForm: document.getElementById('edit-item-form'),
    emptyPublicMessage: document.getElementById('empty-public-message'),
    emptyAdminMessage: document.getElementById('empty-admin-message'),
};

// Renders the Public View (Dynamic Content)
async function renderPublicSite() {
    elements.contentDisplay.innerHTML = '<p class="empty-message">Loading dynamic content...</p>';
    try {
        const data = await fetchContent();
        elements.contentDisplay.innerHTML = ''; // Clear loading message

        if (data.length === 0) {
            elements.emptyPublicMessage.classList.remove('hidden');
            return;
        }
        elements.emptyPublicMessage.classList.add('hidden');


        data.forEach(item => {
            const cardHtml = `
                <div class="content-card">
                    <h3>${item.title}</h3>
                    <p class="price">$${Number(item.price).toFixed(2)}</p>
                    <p class="description">${item.description}</p>
                    <a href="#" class="learn-more">Learn More &rarr;</a>
                </div>
            `;
            elements.contentDisplay.insertAdjacentHTML('beforeend', cardHtml);
        });
    } catch (error) {
        elements.contentDisplay.innerHTML = `<p class="empty-message" style="color: red;">Error loading content: ${error.message}</p>`;
    }
}

// Renders the Admin Dashboard (Editable Table)
async function renderAdminDashboard() {
    elements.dataTableBody.innerHTML = '<tr><td colspan="4"><p class="empty-message">Loading data...</p></td></tr>';
    try {
        const data = await fetchContent();
        elements.dataTableBody.innerHTML = ''; // Clear loading message

        if (data.length === 0) {
            elements.emptyAdminMessage.classList.remove('hidden');
            return;
        }
        elements.emptyAdminMessage.classList.add('hidden');
        cacheData(data); // Cache the data for the edit modal


        data.forEach(item => {
            const rowHtml = `
                <tr>
                    <td>${item.id}</td>
                    <td>${item.title}</td>
                    <td>$${Number(item.price).toFixed(2)}</td>
                    <td class="actions-cell">
                        <button class="action-edit" data-action="edit" data-id="${item.id}">Edit</button>
                        <button class="action-delete" data-action="delete" data-id="${item.id}">Delete</button>
                    </td>
                </tr>
            `;
            elements.dataTableBody.insertAdjacentHTML('beforeend', rowHtml);
        });
    } catch (error) {
        elements.dataTableBody.innerHTML = `<tr><td colspan="4"><p class="empty-message" style="color: red;">Error loading data: ${error.message}</td></tr>`;
    }
}

// --- EVENT HANDLERS ---

// Handle Add Item form submission
function initializeAddItemForm() {
    if (!elements.addItemForm) return;
    elements.addItemForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('new-title').value;
    const description = document.getElementById('new-description').value;
    const price = parseFloat(document.getElementById('new-price').value);

    try {
        // Call mock API (simulating POST request)
        await createContent({ title, description, price });
        elements.addItemForm.reset();
        renderAdminDashboard(); // Refresh the table
    } catch (error) {
        console.error("Failed to create content:", error);
        // In a real app, display an error message on the UI
    }
    });
}

// MODAL LOGIC
function openEditModal(id) {
    const item = findCachedItemById(id);

    if (item) {
        document.getElementById('edit-id').value = item.id;
        document.getElementById('edit-title').value = item.title;
        document.getElementById('edit-description').value = item.description;
        document.getElementById('edit-price').value = Number(item.price).toFixed(2);
        elements.editModal.classList.remove('hidden');
        // The 'flex' class is now handled by the modal's own CSS
    }
}

function closeModal() {
    elements.editModal.classList.add('hidden');
    elements.editModal.classList.remove('flex');
}
// Handle Edit Item form submission
function initializeEditItemForm() {
    if (!elements.editItemForm) return;
    elements.editItemForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = parseInt(document.getElementById('edit-id').value);
    const title = document.getElementById('edit-title').value;
    const description = document.getElementById('edit-description').value;
    const price = parseFloat(document.getElementById('edit-price').value);

    try {
        // Call mock API (simulating PUT request)
        await updateContent({ id, title, description, price });
        closeModal();
        renderAdminDashboard(); // Refresh the table
    } catch (error) {
        console.error("Failed to update content:", error);
    }
    });
}

// Close modal when clicking outside (on the overlay)
function initializeModalClosers() {
    if (!elements.editModal) return;
    elements.editModal.addEventListener('click', (e) => {
        if (e.target === elements.editModal) {
            closeModal();
        }
    });
    document.querySelector('#edit-modal .btn-neutral').addEventListener('click', closeModal);
}

// --- EVENT DELEGATION for Admin Table Actions ---
function initializeAdminTableActions() {
    if (!elements.dataTableBody) return;
    elements.dataTableBody.addEventListener('click', async (e) => {
    const target = e.target;
    const action = target.dataset.action;
    const id = parseInt(target.dataset.id);

    if (!action || !id) return;

    if (action === 'edit') {
        openEditModal(id);
    }

    if (action === 'delete') {
        if (!confirm('Are you sure you want to delete this item?')) return;

        try {
            await deleteContent(id);
            renderAdminDashboard(); // Refresh the table
        } catch (error) {
            console.error("Failed to delete content:", error);
            // In a real app, display an error message on the UI
        }
    }
    });
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    // Check which page we are on and initialize accordingly
    if (document.getElementById('public-view')) {
        // We are on the public page (index.html)
        renderPublicSite();
    } else if (document.getElementById('admin-view')) {
        // We are on the admin page (admin.html)
        renderAdminDashboard();
        initializeAddItemForm();
        initializeEditItemForm();
        initializeAdminTableActions();
        initializeModalClosers();
    }
});