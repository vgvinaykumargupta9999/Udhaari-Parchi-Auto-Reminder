const STORAGE_KEY = 'udhaari_parchi_data';
const SHOP_KEY = 'udhaari_shop_name';

const udhaariForm = document.getElementById('udhaariForm');
const shopNameInput = document.getElementById('shopName');
const custNameInput = document.getElementById('custName');
const custPhoneInput = document.getElementById('custPhone');
const custAmountInput = document.getElementById('custAmount');
const searchInput = document.getElementById('searchInput');
const msgLangSelect = document.getElementById('msgLang');
const customerListEl = document.getElementById('customerList');
const emptyMsgEl = document.getElementById('emptyMsg');
const totalAmountEl = document.getElementById('totalAmount');
const totalCustomersEl = document.getElementById('totalCustomers');

// Load saved data
let entries = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
shopNameInput.value = localStorage.getItem(SHOP_KEY) || '';

// Save shop name automatically
shopNameInput.addEventListener('input', () => {
  localStorage.setItem(SHOP_KEY, shopNameInput.value.trim());
  renderList();
});

// Helper: Save entries
function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

// Helper: Clean phone number for WhatsApp (adds 91 if 10 digits)
function formatPhoneForWA(phone) {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return '91' + digits;
  return digits;
}

// Helper: Build polite WhatsApp message
function buildWhatsAppLink(entry) {
  const shop = shopNameInput.value.trim() || 'hamari dukaan';
  const amount = Number(entry.amount).toLocaleString('en-IN');
  const lang = msgLangSelect.value;

  let message = '';
  if (lang === 'english') {
    message = `Hello ${entry.name} ji, this is a gentle reminder from ${shop}. Your pending bill amount is ₹${amount}. Kindly clear it at your convenience. Thank you!`;
  } else {
    message = `Namaste ${entry.name} ji, ${shop} se ek vinamra yaad dilane ka message hai. Aapka ₹${amount} ka bill pending hai. Suvidha anusar jama karwa dijiyega. Dhanyavaad!`;
  }

  const waPhone = formatPhoneForWA(entry.phone);
  return `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;
}

// Render customer list
function renderList() {
  const query = searchInput.value.trim().toLowerCase();

  const filtered = entries.filter(
    (item) =>
      item.name.toLowerCase().includes(query) ||
      item.phone.includes(query)
  );

  // Update Totals (always show full pending total)
  const totalAmt = entries.reduce((sum, item) => sum + Number(item.amount), 0);
  totalAmountEl.textContent = `₹${totalAmt.toLocaleString('en-IN')}`;
  totalCustomersEl.textContent = entries.length;

  customerListEl.innerHTML = '';

  if (filtered.length === 0) {
    emptyMsgEl.style.display = 'block';
    return;
  }

  emptyMsgEl.style.display = 'none';

  filtered.forEach((entry) => {
    const waLink = buildWhatsAppLink(entry);
    const card = document.createElement('div');
    card.className = 'customer-item';
    card.innerHTML = `
      <div class="cust-info">
        <h4>${entry.name}</h4>
        <p>${entry.phone} • Date: ${entry.date}</p>
      </div>
      <div class="cust-actions">
        <span class="cust-amount">₹${Number(entry.amount).toLocaleString('en-IN')}</span>
        <a href="${waLink}" target="_blank" rel="noopener noreferrer" class="btn-whatsapp">
          WhatsApp Reminder
        </a>
        <button type="button" class="btn-paid" data-id="${entry.id}">
          Paid / Hatayein
        </button>
      </div>
    `;
    customerListEl.appendChild(card);
  });

  // Attach Paid/Delete handlers
  document.querySelectorAll('.btn-paid').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      const found = entries.find((e) => e.id === id);
      if (found && confirm(`Kya ${found.name} ji ka ₹${found.amount} jama ho gaya? List se hata dein?`)) {
        entries = entries.filter((e) => e.id !== id);
        saveEntries();
        renderList();
      }
    });
  });
}

// Add new entry
udhaariForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = custNameInput.value.trim();
  const phone = custPhoneInput.value.replace(/\D/g, '');
  const amount = parseFloat(custAmountInput.value);

  if (!name || phone.length !== 10 || isNaN(amount) || amount <= 0) {
    alert('Kripya sahi Naam, 10-digit Number, aur valid Amount daalein.');
    return;
  }

  const today = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  entries.unshift({
    id: Date.now(),
    name,
    phone,
    amount,
    date: today
  });

  saveEntries();
  udhaariForm.reset();
  custNameInput.focus();
  renderList();
});

// Search & Language change
searchInput.addEventListener('input', renderList);
msgLangSelect.addEventListener('change', renderList);

// Initial render
renderList();
