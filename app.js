// --- 1. DATA STORAGE ---
// We use an object to store all our data
let data = {
    rooms: [
        { id: 1, number: '101', type: 'Single', price: 100, status: 'Available' },
        { id: 2, number: '102', type: 'Double', price: 150, status: 'Occupied' },
        { id: 3, number: '103', type: 'Suite', price: 250, status: 'Available' }
    ],
    bookings: [
        { id: 1, guestName: 'John Smith', roomId: 2, checkIn: '2023-11-01', checkOut: '2023-11-05' }
    ]
};

// --- 2. TAB NAVIGATION ---
// This function switches between Dashboard, Rooms, and Bookings
function showTab(tabName) {
    // Hide all contents
    document.querySelectorAll('.tab-content').forEach(div => div.classList.add('hidden'));
    // Remove active styles from buttons
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active-tab'));

    // Show the selected tab
    document.getElementById('tab-' + tabName).classList.remove('hidden');
    document.getElementById('btn-' + tabName).classList.add('active-tab');

    // Refresh the content for the tab
    if (tabName === 'dashboard') updateDashboard();
    if (tabName === 'rooms') renderRooms();
    if (tabName === 'bookings') renderBookings();
}

// --- 3. RENDERING FUNCTIONS ---
// These functions update the HTML UI with our data

function updateDashboard() {
    const available = data.rooms.filter(r => r.status === 'Available').length;
    document.getElementById('stat-available').innerText = available;
    document.getElementById('stat-bookings').innerText = data.bookings.length;

    const totalRevenue = data.rooms
        .filter(r => r.status === 'Occupied')
        .reduce((sum, r) => sum + r.price, 0);
    document.getElementById('stat-revenue').innerText = '$' + totalRevenue;
}

function renderRooms() {
    const container = document.getElementById('rooms-list');
    container.innerHTML = ''; // Clear previous

    data.rooms.forEach(room => {
        const roomDiv = document.createElement('div');
        roomDiv.className = 'bg-white p-4 rounded-xl border border-gray-100 shadow-sm';

        // Define color based on status
        const statusColor = room.status === 'Available' ? 'text-green-600 bg-green-50' : 'text-orange-600 bg-orange-50';

        roomDiv.innerHTML = `
            <div class="flex justify-between items-start mb-2">
                <h3 class="font-bold text-lg">Room ${room.number}</h3>
                <span class="text-xs px-2 py-1 rounded-full font-bold ${statusColor}">${room.status}</span>
            </div>
            <p class="text-gray-500 text-sm">${room.type}</p>
            <p class="text-blue-600 font-bold">$${room.price}/night</p>
        `;
        container.appendChild(roomDiv);
    });
}

function renderBookings() {
    const tbody = document.getElementById('bookings-table');
    tbody.innerHTML = '';

    data.bookings.forEach(book => {
        const room = data.rooms.find(r => r.id === book.roomId);
        const tr = document.createElement('tr');
        tr.className = 'border-b last:border-0 hover:bg-gray-50';
        tr.innerHTML = `
            <td class="px-6 py-4 font-medium">${book.guestName}</td>
            <td class="px-6 py-4 text-gray-600">${room ? room.number : 'N/A'}</td>
            <td class="px-6 py-4 text-gray-600 text-sm">${book.checkIn} to ${book.checkOut}</td>
            <td class="px-6 py-4">
                <button onclick="deleteBooking(${book.id})" class="text-red-500 hover:underline text-sm">Cancel</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// --- 4. DATA ACTIONS ---
// Functions to add or delete data

document.getElementById('roomForm').onsubmit = function (e) {
    e.preventDefault();
    const formData = new FormData(this);
    const newRoom = {
        id: Date.now(),
        number: formData.get('roomNumber'),
        type: formData.get('type'),
        price: parseInt(formData.get('price')),
        status: 'Available'
    };
    data.rooms.push(newRoom);
    closeModal('roomModal');
    renderRooms();
    this.reset();
}

document.getElementById('bookingForm').onsubmit = function (e) {
    e.preventDefault();
    const formData = new FormData(this);
    const roomId = parseInt(formData.get('roomId'));

    const newBooking = {
        id: Date.now(),
        guestName: formData.get('guestName'),
        roomId: roomId,
        checkIn: formData.get('checkIn'),
        checkOut: formData.get('checkOut')
    };

    // Update room to occupied
    const room = data.rooms.find(r => r.id === roomId);
    if (room) room.status = 'Occupied';

    data.bookings.push(newBooking);
    closeModal('bookingModal');
    showTab('bookings'); // Go to bookings tab
    this.reset();
}

function deleteBooking(id) {
    const booking = data.bookings.find(b => b.id === id);
    if (booking) {
        // Free up the room
        const room = data.rooms.find(r => r.id === booking.roomId);
        if (room) room.status = 'Available';
        // Remove booking
        data.bookings = data.bookings.filter(b => b.id !== id);
        renderBookings();
    }
}

// --- 5. MODAL HELPERS ---

function openModal(id) {
    document.getElementById(id).style.display = 'flex';

    // If it's the booking modal, fill the room dropdown
    if (id === 'bookingModal') {
        const select = document.getElementById('roomSelect');
        select.innerHTML = '<option value="">Select a Room</option>';
        data.rooms
            .filter(r => r.status === 'Available')
            .forEach(r => {
                select.innerHTML += `<option value="${r.id}">Room ${r.number} (${r.type})</option>`;
            });
    }
}

function closeModal(id) {
    document.getElementById(id).style.display = 'none';
}

// --- 6. INITIAL LOAD ---
window.onload = () => {
    updateDashboard();
};
