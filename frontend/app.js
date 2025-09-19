/* AyurSutra demo JS
   - navigation
   - mock data and booking
   - calendar rendering
   - progress chart (canvas)
   - community feed
*/

// ==== Mock initial data ====
const STORE = {
    patients: [{id:'p1', name:'Ankit Kumar'}],
    clinics: [{id:'c1', name:'AyurCare Center'}, {id:'c2', name:'Panchakarma Hub'}],
    therapies: [
        {id:'t1', title:'Abhyanga (Oil Massage)'},
        {id:'t2', title:'Svedana (Herbal Steam)'},
        {id:'t3', title:'Virechana (Purgation)'}
    ],
    bookings: [], // {id, patientId, therapyId, clinicId, slotISO}
    feed: [{text:'Join our Panchakarma awareness session this Friday.', at: Date.now() - 3600*1000}],
    inventory: [
        {name:'Warm Oil 5L', qty:12},
        {name:'Herbal Steam Packs', qty:4},
        {name:'Purgation Kit', qty:1},
    ],
    reports: [{title:'Initial Assessment', at: Date.now() - 86400*1000}]
};

// ==== Helper utils ====
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));
const uid = (p='id') => p + Math.random().toString(36).slice(2,9);

// ==== Navigation ====
const navItems = $$('#navList li');
navItems.forEach(li => {
    li.addEventListener('click', () => {
        navItems.forEach(n=> n.classList.remove('active'));
        li.classList.add('active');
        const view = li.dataset.view;
        showPanel(view);
    });
});

function showPanel(id){
    $$('.panel').forEach(p => p.classList.remove('active'));
    const el = document.getElementById(id);
    if(el) el.classList.add('active');
    
    // Run panel-specific renderers only when that panel is shown
    if(id === 'features') renderFeatures();
    if(id === 'patient') renderPatient();
    if(id === 'therapy') renderTherapyForm();
    if(id === 'calendar') renderCalendar(calDate);
    if(id === 'progress') renderProgressChart();
    if(id === 'community') renderFeed();
    if(id === 'clinic') renderClinic();
    if(id === 'marketplace') renderMarketplace();
}

// Topbar quick-targets
$$('.hero-actions button, .btn[data-target]').forEach(btn=>{
    btn.addEventListener('click', () => {
        const t = btn.dataset.target || btn.getAttribute('data-target');
        if(t) {
            const active = $(`#navList li[data-view="${t}"]`);
            if(active) active.click();
        }
    });
});

// Menu toggle (for mobile)
$('#menuToggle').addEventListener('click', () => {
    const sb = $('#sidebar');
    sb.style.display = (sb.style.display === 'none' || !sb.style.display) ? 'block' : 'none';
});

// Initialize stats on the homepage
function initStats(){
    $('#statPatients').textContent = STORE.patients.length;
    $('#statBookings').textContent = STORE.bookings.length;
    $('#statClinics').textContent = STORE.clinics.length;
}

// ==== FEATURES rendering (with clickable buttons) ====
const FEATURES = [
    { text: 'Appointment & Therapy Scheduling', target: 'therapy' },
    { text: 'Patient Dashboard', target: 'patient' },
    { text: 'Doctor Dashboard — Appointments & analytics', target: 'clinic' },
    { text: 'Clinic/Hospital Dashboard — Staff & inventory', target: 'clinic' },
    { text: 'Calendar View', target: 'calendar' },
    { text: 'Progress Charts', target: 'progress' },
    { text: 'Community Healing Circles', target: 'community' },
    { text: 'Marketplace — Authentic herbs & oils', target: 'marketplace' },
    { text: 'AI Vaidya Assistant — Human-like chatbot/voice', target: null },
    { text: 'AI Dosha Detector — Pulse + lifestyle analysis', target: null },
    { text: 'Blockchain Records — Tamper-proof logs', target: null },
];

function renderFeatures(){
    const grid = $('#featuresGrid');
    grid.innerHTML = '';
    FEATURES.forEach(f => {
        const card = document.createElement('div');
        card.className = 'card feature-card';
        const [title, ...descParts] = f.text.split('—');
        const desc = descParts.join('—').trim();
        
        card.innerHTML = `<strong>${title.trim()}</strong><div class="small muted">${desc}</div>`;

        // Make card clickable if it has a target
        if (f.target) {
            card.dataset.target = f.target;
        }
        
        grid.appendChild(card);
    });
}

// Event listener for the entire features grid (Event Delegation)
$('#featuresGrid').addEventListener('click', (e) => {
    const card = e.target.closest('.feature-card');
    if (card && card.dataset.target) {
        const targetView = card.dataset.target;
        const navLink = $(`#navList li[data-view="${targetView}"]`);
        if (navLink) {
            navLink.click();
        }
    }
});

// ==== Patient panel ====
function renderPatient(){
    const ul = $('#upcomingList');
    ul.innerHTML = '';
    const upcoming = STORE.bookings.filter(b => new Date(b.slot) > new Date()).slice(0,6);
    if(!upcoming.length) ul.innerHTML = '<li class="muted">No upcoming sessions</li>';
    upcoming.forEach(b => {
        const therapy = STORE.therapies.find(t=>t.id === b.therapyId);
        const li = document.createElement('li');
        li.textContent = `${therapy ? therapy.title : 'Therapy'} — ${new Date(b.slot).toLocaleString()}`;
        ul.appendChild(li);
    });
    const r = $('#reportsList');
    r.innerHTML = STORE.reports.map(rep => `<li>${rep.title} — ${new Date(rep.at).toLocaleDateString()}</li>`).join('') || '<li class="muted">No reports</li>';
    $('#vataVal').textContent = '30%';
    $('#pittaVal').textContent = '40%';
    $('#kaphaVal').textContent = '30%';
}

// ==== Therapy booking ====
function renderTherapyForm(){
    const cs = $('#clinicSelect');
    cs.innerHTML = STORE.clinics.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    const ts = $('#therapyType');
    ts.innerHTML = STORE.therapies.map(t => `<option value="${t.id}">${t.title}</option>`).join('');
    renderBookedList();
}

$('#bookingForm')?.addEventListener('submit', (e)=>{
    e.preventDefault();
    const therapyId = $('#therapyType').value;
    const clinicId = $('#clinicSelect').value;
    const date = $('#bDate').value;
    const time = $('#bTime').value;
    if(!date || !time) { $('#bookingMsg').textContent = 'Select date & time'; return; }
    const iso = new Date(`${date}T${time}`).toISOString();
    const conflict = STORE.bookings.find(b => Math.abs(new Date(b.slot) - new Date(iso)) < 1000*60*60);
    if(conflict){ $('#bookingMsg').textContent = 'Conflict with an existing booking.'; return; }
    const newB = { id: uid('b'), patientId: STORE.patients[0].id, therapyId, clinicId, slot: iso };
    STORE.bookings.push(newB);
    $('#bookingMsg').textContent = 'Booked ✓';
    renderBookedList(); renderClinic(); initStats(); renderCalendar(calDate);
    setTimeout(()=> $('#bookingMsg').textContent = '', 2500);
});

$('#clearBookings')?.addEventListener('click', ()=>{
    if(confirm('Clear all bookings (demo)?')) {
        STORE.bookings = [];
        renderBookedList(); renderClinic(); initStats(); renderCalendar(calDate);
    }
});

function renderBookedList(){
    const el = $('#bookedList');
    if(!el) return;
    el.innerHTML = STORE.bookings.length ? STORE.bookings.map((b,i)=> {
        const t = STORE.therapies.find(x=>x.id===b.therapyId);
        return `<li><strong>${t ? t.title : 'Therapy'}</strong> — ${new Date(b.slot).toLocaleString()} <button onclick="cancelBooking(${i})" class="btn small">Cancel</button></li>`;
    }).join('') : '<li class="muted">No bookings</li>';
}
window.cancelBooking = function(i){
    STORE.bookings.splice(i,1);
    renderBookedList(); renderClinic(); initStats(); renderCalendar(calDate);
};

// ==== Calendar ====
let calDate = new Date();
$('#prevM')?.addEventListener('click', ()=> { calDate.setMonth(calDate.getMonth()-1); renderCalendar(calDate); });
$('#nextM')?.addEventListener('click', ()=> { calDate.setMonth(calDate.getMonth()+1); renderCalendar(calDate); });

function renderCalendar(date){
    const grid = $('#calendarGrid');
    const label = $('#monthLabel');
    if(!grid || !label) return;
    label.textContent = date.toLocaleString('default', {month:'long', year:'numeric'});
    grid.innerHTML = '';
    const year = date.getFullYear(), month = date.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month+1, 0).getDate();
    
    ['S','M','T','W','T','F','S'].forEach(day => {
        const dayEl = document.createElement('div');
        dayEl.className = 'day-name';
        dayEl.textContent = day;
        grid.appendChild(dayEl);
    });

    for(let i=0;i<firstDayIndex;i++){
        grid.appendChild(document.createElement('div'));
    }
    for(let d=1; d<=daysInMonth; d++){
        const cell = document.createElement('div');
        cell.className='card';
        const dayISO = new Date(year, month, d).toISOString().slice(0,10);
        cell.innerHTML = `<div style="font-weight:700">${d}</div>`;
        const dayBookings = STORE.bookings.filter(b=> b.slot.startsWith(dayISO));
        if (dayBookings.length > 0) {
            cell.classList.add('event');
        }
        dayBookings.forEach(bk => {
            const t = STORE.therapies.find(t=>t.id===bk.therapyId);
            const p = document.createElement('div'); p.style.marginTop='6px';
            p.innerHTML = `<small>${t ? t.title.split('(')[0] : 'Therapy'}</small>`;
            cell.appendChild(p);
        });
        grid.appendChild(cell);
    }
}

// ==== Progress chart (canvas) ====
let progressChart = null;
function renderProgressChart(){
    const canvas = $('#progressCanvas');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    const labels = STORE.therapies.map(t=>t.title);
    const values = [60, 30, 80]; // demo %
    
    if(progressChart) progressChart.destroy();
    progressChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Therapy Completion %',
                data: values,
                backgroundColor: 'rgba(46, 125, 50, 0.5)',
                borderColor: 'rgba(46, 125, 50, 1)',
                borderWidth: 1
            }]
        },
        options: {
            scales: { y: { beginAtZero: true, max: 100 } }
        }
    });
}

// ==== Community feed ====
$('#postBtn')?.addEventListener('click', ()=>{
    const txt = $('#postText').value.trim();
    if(!txt) return;
    STORE.feed.unshift({text:txt, at: Date.now()});
    $('#postText').value = '';
    renderFeed();
});
function renderFeed(){
    const el = $('#feed');
    el.innerHTML = STORE.feed.length ? STORE.feed.map(f=> `<li><strong>Guest</strong> — ${new Date(f.at).toLocaleString()}<div class="small muted">${f.text}</div></li>`).join('') : '<li class="muted">No posts yet</li>';
}

// ==== Clinic ====
function renderClinic(){
    const ap = $('#clinicAppts'); ap.innerHTML = STORE.bookings.length ? STORE.bookings.map(b => {
        const t = STORE.therapies.find(x=>x.id===b.therapyId);
        return `<li><strong>${t ? t.title : 'Therapy'}</strong> — ${new Date(b.slot).toLocaleString()} — Demo User</li>`;
    }).join('') : '<li class="muted">No appointments</li>';
    const inv = $('#inventoryList'); inv.innerHTML = STORE.inventory.map(i=> `<li>${i.name} — ${i.qty} left</li>`).join('');
}

// ==== Marketplace demo ====
function renderMarketplace(){
    const grid = $('#marketGrid');
    grid.innerHTML = '';
    const products = [
        {title:'Organic Sesame Oil', price:'₹450', desc:'Cold-pressed'},
        {title:'Herbal Powder', price:'₹320', desc:'For digestion'},
        {title:'Therapy Oil Pack', price:'₹1200', desc:'Clinic-grade'}
    ];
    products.forEach(p=>{
        const c = document.createElement('div'); c.className='card feature-card';
        c.innerHTML = `<strong>${p.title}</strong><div class="small muted">${p.desc}</div><div style="margin-top:8px;font-weight:700;">${p.price}</div>`;
        grid.appendChild(c);
    });
}

// ==== Init seeds & first render ====
function seedDemo(){
    // Add one demo booking to show in the calendar
    const future = new Date(); future.setDate(future.getDate()+2); future.setHours(9,0,0,0);
    STORE.bookings.push({id: uid('b'), patientId: STORE.patients[0].id, therapyId: STORE.therapies[0].id, clinicId: STORE.clinics[0].id, slot: future.toISOString()});
    
    // Set the initial view to 'home'
    showPanel('home');
    initStats();
}

// ==== Search (simple implementation) ====
$('#globalSearch')?.addEventListener('input', (e)=>{
    const q = e.target.value.trim().toLowerCase();
    if(!q) return;
    const match = FEATURES.find(f => f.text.toLowerCase().includes(q));
    if(match && match.target){
        const navLink = $(`#navList li[data-view="${match.target}"]`);
        if (navLink) navLink.click();
    }
});

// Run the app
seedDemo();

