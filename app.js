document.addEventListener('DOMContentLoaded', () => {
    // These will be populated from the database
    let donors = [];
    let inventory = {};

    // API endpoints
    const API_URL = {
        getDonors: 'api/get_donors.php',
        addDonor: 'api/add_donor.php',
        updateDonor: 'api/update_donor.php',
        deleteDonor: 'api/delete_donor.php',
        getInventory: 'api/get_inventory.php',
        updateInventory: 'api/update_inventory.php'
    };

    const pages = ['dashboard', 'donors', 'inventory'];
    const navLinks = {
        dashboard: document.getElementById('nav-dashboard'),
        donors: document.getElementById('nav-donors'),
        inventory: document.getElementById('nav-inventory'),
    };

    // --- NAVIGATION ---
    function showPage(pageId) {
        pages.forEach(page => {
            document.getElementById(`page-${page}`).classList.add('hidden');
            navLinks[page].classList.remove('active');
        });
        document.getElementById(`page-${pageId}`).classList.remove('hidden');
        navLinks[pageId].classList.add('active');
        document.getElementById('page-title').textContent = pageId.charAt(0).toUpperCase() + pageId.slice(1);
    }

    Object.keys(navLinks).forEach(key => {
        navLinks[key].addEventListener('click', (e) => {
            e.preventDefault();
            showPage(key);
        });
    });

    // --- MODAL HANDLING ---
    const donorModal = { overlay: document.getElementById('donor-modal-overlay'), el: document.getElementById('donor-modal') };
    const inventoryModal = { overlay: document.getElementById('inventory-modal-overlay'), el: document.getElementById('inventory-modal') };
    const confirmModal = { overlay: document.getElementById('confirm-modal-overlay'), el: document.getElementById('confirm-modal') };

    function openModal(modal) {
        modal.overlay.classList.remove('hidden');
        modal.el.classList.remove('hidden');
    }

    function closeModal(modal) {
        modal.overlay.classList.add('hidden');
        modal.el.classList.add('hidden');
    }

    document.getElementById('add-donor-btn-header').addEventListener('click', () => {
        document.getElementById('modal-title').textContent = 'Add New Donor';
        document.getElementById('donor-form').reset();
        document.getElementById('donor-id').value = '';
        openModal(donorModal);
    });
    
    document.getElementById('cancel-btn').addEventListener('click', () => closeModal(donorModal));
    document.getElementById('cancel-inventory-btn').addEventListener('click', () => closeModal(inventoryModal));
    
    // --- CONFIRM MODAL LOGIC ---
    function showConfirm(message, onConfirm) {
        const confirmMessageEl = document.getElementById('confirm-message');
        const confirmOkBtn = document.getElementById('confirm-ok-btn');
        
        confirmMessageEl.textContent = message;
        openModal(confirmModal);

        // Use .cloneNode to remove old event listeners
        const newOkBtn = confirmOkBtn.cloneNode(true);
        confirmOkBtn.parentNode.replaceChild(newOkBtn, confirmOkBtn);

        const handleConfirm = () => {
            closeModal(confirmModal);
            onConfirm();
        };
        
        const handleCancel = () => closeModal(confirmModal);

        newOkBtn.addEventListener('click', handleConfirm, { once: true });
        document.getElementById('confirm-cancel-btn').addEventListener('click', handleCancel, { once: true });
    }

    // --- DATA RENDERING ---
    function renderDashboard() {
        document.getElementById('total-donors').textContent = donors.length;
        const totalUnits = Object.values(inventory).reduce((sum, val) => sum + parseInt(val, 10), 0);
        document.getElementById('total-units').textContent = (totalUnits / 1000).toFixed(1) + ' L';

        const bloodGroupCards = document.getElementById('blood-group-cards');
        bloodGroupCards.innerHTML = '';
        Object.entries(inventory).forEach(([type, units]) => {
            const card = `
                <div class="bg-gray-50 p-4 rounded-xl text-center shadow-md border border-gray-200 transform hover:scale-105 transition-transform duration-200">
                    <p class="text-3xl font-bold text-red-600">${type}</p>
                    <p class="text-sm text-gray-600">${units} ml</p>
                </div>
            `;
            bloodGroupCards.innerHTML += card;
        });
    }

    function renderDonorTable(donorList = donors) {
        const tableBody = document.getElementById('donor-table-body');
        tableBody.innerHTML = '';
        if (donorList.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="5" class="text-center py-10 text-gray-500">No donors found.</td></tr>';
            return;
        }
        donorList.forEach(donor => {
            const row = `
                <tr class="hover:bg-gray-50">
                    <td class="py-3 px-4 font-medium">${donor.name}</td>
                    <td class="py-3 px-4"><span class="bg-red-100 text-red-800 py-1 px-3 rounded-full text-xs font-semibold">${donor.bloodType}</span></td>
                    <td class="py-3 px-4">${donor.phone}</td>
                    <td class="py-3 px-4">${donor.lastDonation}</td>
                    <td class="py-3 px-4 text-center">
                        <button class="text-blue-500 hover:text-blue-700 mx-1 edit-donor" data-id="${donor.id}" title="Edit"><i class="fas fa-pencil-alt"></i></button>
                        <button class="text-red-500 hover:text-red-700 mx-1 delete-donor" data-id="${donor.id}" title="Delete"><i class="fas fa-trash-alt"></i></button>
                    </td>
                </tr>
            `;
            tableBody.innerHTML += row;
        });
    }

    function renderInventoryTable() {
    const tableBody = document.getElementById('inventory-table-body');
    tableBody.innerHTML = '';
    // The Object.entries() method is crucial here
    Object.entries(inventory).forEach(([type, units]) => {
        const row = `
            <tr class="hover:bg-gray-50">
                <td class="py-3 px-4 font-bold text-red-700">${type}</td>
                <td class="py-3 px-4">${parseInt(units, 10).toLocaleString()} ml</td>
                <td class="py-3 px-4 text-center">
                    <button class="bg-blue-500 text-white px-4 py-1 rounded-lg hover:bg-blue-600 text-sm font-semibold edit-inventory" data-type="${type}" data-units="${units}">
                    <i class="fas fa-edit mr-1"></i> Update
                    </button>
                </td>
            </tr>
        `;
        tableBody.innerHTML += row;
    });
}

    function updateAllViews() {
        renderDashboard();
        renderDonorTable();
        renderInventoryTable();
    }

    // --- DATA FETCHING & MANIPULATION ---
    async function fetchAllData() {
        try {
            const [donorsRes, inventoryRes] = await Promise.all([
                fetch(API_URL.getDonors),
                fetch(API_URL.getInventory)
            ]);
            donors = await donorsRes.json();
            const inventoryArray = await inventoryRes.json();
            
            // Convert inventory array to object
            inventory = inventoryArray.reduce((acc, item) => {
                acc[item.bloodType] = item.units;
                return acc;
            }, {});

            updateAllViews();
        } catch (error) {
            console.error("Failed to fetch data:", error);
            // Optionally show an error message to the user
        }
    }

    async function handlePostRequest(url, data) {
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            return await response.json();
        } catch (error) {
            console.error('POST request failed:', error);
            return { success: false, message: 'A network error occurred.' };
        }
    }
    
    // --- EVENT LISTENERS & LOGIC ---

    document.getElementById('donor-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('donor-id').value;
        const donorData = {
            name: document.getElementById('name').value,
            bloodType: document.getElementById('blood-type').value,
            phone: document.getElementById('phone').value,
            lastDonation: document.getElementById('last-donation').value,
        };
        
        let result;
        if (id) {
            donorData.id = id;
            result = await handlePostRequest(API_URL.updateDonor, donorData);
        } else {
            result = await handlePostRequest(API_URL.addDonor, donorData);
        }
        
        if (result.success) {
            closeModal(donorModal);
            fetchAllData(); // Refresh data from DB
        } else {
            alert(`Error: ${result.message}`); // Replace with a nicer notification
        }
    });

    document.getElementById('donor-table-body').addEventListener('click', async (e) => {
        const target = e.target.closest('button');
        if (!target) return;
        
        const id = target.dataset.id;

        if (target.classList.contains('edit-donor')) {
            const donor = donors.find(d => d.id == id);
            document.getElementById('modal-title').textContent = 'Edit Donor';
            document.getElementById('donor-id').value = donor.id;
            document.getElementById('name').value = donor.name;
            document.getElementById('blood-type').value = donor.bloodType;
            document.getElementById('phone').value = donor.phone;
            document.getElementById('last-donation').value = donor.lastDonation;
            openModal(donorModal);
        }

        if (target.classList.contains('delete-donor')) {
            showConfirm('Are you sure you want to delete this donor?', async () => {
                const result = await handlePostRequest(API_URL.deleteDonor, { id });
                if(result.success) {
                    fetchAllData();
                } else {
                    alert(`Error: ${result.message}`);
                }
            });
        }
    });

    document.getElementById('donor-search').addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filteredDonors = donors.filter(d => 
            d.name.toLowerCase().includes(searchTerm) ||
            d.bloodType.toLowerCase().includes(searchTerm) ||
            d.phone.includes(searchTerm)
        );
        renderDonorTable(filteredDonors);
    });
    
    document.getElementById('inventory-table-body').addEventListener('click', (e) => {
        const target = e.target.closest('button');
         if (target && target.classList.contains('edit-inventory')) {
            const type = target.dataset.type;
            const units = target.dataset.units;
            document.getElementById('inventory-modal-blood-type').textContent = type;
            document.getElementById('inventory-blood-type').value = type;
            document.getElementById('units').value = units;
            openModal(inventoryModal);
        }
    });
    
    document.getElementById('inventory-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const inventoryData = {
            bloodType: document.getElementById('inventory-blood-type').value,
            units: parseInt(document.getElementById('units').value, 10)
        };
        
        if (inventoryData.bloodType && !isNaN(inventoryData.units)) {
            const result = await handlePostRequest(API_URL.updateInventory, inventoryData);
            if(result.success) {
                closeModal(inventoryModal);
                fetchAllData();
            } else {
                alert(`Error: ${result.message}`);
            }
        }
    });


    // --- Initial Load ---
    showPage('dashboard');
    fetchAllData();
});
