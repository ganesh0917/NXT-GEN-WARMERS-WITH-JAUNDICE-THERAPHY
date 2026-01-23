// Hospital Details Module
export function initializeHospitalModule() {
    // Hospital module initialized
    console.log('Hospital module initialized');
}

// Display hospital details
export function displayHospitalDetails() {
    // Hospital data is already in HTML, just return for organization
    console.log('Hospital details displayed');
}

// Show hospital section
export function showHospitalSection() {
    const sidebarBtns = document.querySelectorAll('.sidebar-btn');
    const contentSections = document.querySelectorAll('.content-section');
    
    // Remove active class from all
    sidebarBtns.forEach(b => b.classList.remove('active'));
    contentSections.forEach(s => s.classList.remove('active'));
    
    // Add active class to hospital
    const hospitalSection = document.getElementById('hospitalSection');
    const hospitalBtn = document.querySelector('[data-section="hospital"]');
    
    if (hospitalSection) hospitalSection.classList.add('active');
    if (hospitalBtn) hospitalBtn.classList.add('active');
    
    displayHospitalDetails();
}

// Update hospital info
export function updateHospitalInfo(hospitalData) {
    // Data structure: { name, address, contact, email, beds }
    const infoRows = document.querySelectorAll('.hospital-info .info-row');
    if (infoRows.length >= 5) {
        if (hospitalData.name) infoRows[0].querySelector('p').textContent = hospitalData.name;
        if (hospitalData.address) infoRows[1].querySelector('p').textContent = hospitalData.address;
        if (hospitalData.contact) infoRows[2].querySelector('p').textContent = hospitalData.contact;
        if (hospitalData.email) infoRows[3].querySelector('p').textContent = hospitalData.email;
        if (hospitalData.beds) infoRows[4].querySelector('p').textContent = hospitalData.beds;
    }
}
