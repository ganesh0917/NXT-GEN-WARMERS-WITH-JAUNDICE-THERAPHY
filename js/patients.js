// Patients Module
let patientsData = [];
let patientCredentialsData = [];

export function initializePatientsModule() {
    console.log('Patients module initialized');
}

// Set patients data
export function setPatientsData(data) {
    patientsData = data;
}

// Set patient credentials data
export function setPatientCredentialsData(data) {
    patientCredentialsData = data;
}

// Show patient details section
export function showPatientDetailsSection() {
    const sidebarBtns = document.querySelectorAll('.sidebar-btn');
    const contentSections = document.querySelectorAll('.content-section');
    
    // Remove active class from all
    sidebarBtns.forEach(b => b.classList.remove('active'));
    contentSections.forEach(s => s.classList.remove('active'));
    
    // Add active class to patient details
    const patientSection = document.getElementById('patientSection');
    const patientBtn = document.querySelector('[data-section="patients"]');
    
    if (patientSection) patientSection.classList.add('active');
    if (patientBtn) patientBtn.classList.add('active');
    
    populatePatientsTable();
}

// Show patient credentials section
export function showPatientCredentialsSection() {
    const sidebarBtns = document.querySelectorAll('.sidebar-btn');
    const contentSections = document.querySelectorAll('.content-section');
    
    // Remove active class from all
    sidebarBtns.forEach(b => b.classList.remove('active'));
    contentSections.forEach(s => s.classList.remove('active'));
    
    // Add active class to patient credentials
    const patientCredentialsSection = document.getElementById('patientCredentialsSection');
    if (patientCredentialsSection) patientCredentialsSection.classList.add('active');
    
    populatePatientCredentialsTable();
}

// Populate Patients Table
export function populatePatientsTable() {
    const patientsTableBody = document.getElementById('patientsTableBody');
    if (!patientsTableBody) return;
    
    patientsTableBody.innerHTML = '';

    patientsData.forEach((patient, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${patient.name}</td>
            <td>${patient.age}</td>
            <td>${patient.issues}</td>
            <td>
                <button class="action-btn" onclick="viewPatientDetails(${patient.id})">View</button>
            </td>
        `;
        patientsTableBody.appendChild(row);
    });
}

// Populate Patient Credentials Table
export function populatePatientCredentialsTable() {
    const patientCredentialsTableBody = document.getElementById('patientCredentialsTableBody');
    if (!patientCredentialsTableBody) return;
    
    patientCredentialsTableBody.innerHTML = '';

    patientCredentialsData.forEach((patient, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${patient.infantName}</td>
            <td>${patient.daysSinceBorn}</td>
            <td>${patient.conditions}</td>
            <td>${patient.parameters}</td>
            <td>
                <button class="action-btn" onclick="openMonitoringModal(${patient.id})">View</button>
            </td>
        `;
        patientCredentialsTableBody.appendChild(row);
    });
}

// View Patient Details
export function viewPatientDetails(patientId) {
    const patient = patientsData.find(p => p.id === patientId);
    if (patient) {
        alert(`Patient Details:\n\nName: ${patient.name}\nAge: ${patient.age} days\nIssues: ${patient.issues}\n\nFull medical records and treatment details can be accessed from the system.`);
    }
}

// Get patient by ID
export function getPatientById(patientId) {
    return patientCredentialsData.find(p => p.id === patientId);
}

// Get all patients
export function getAllPatients() {
    return patientsData;
}

// Get all patient credentials
export function getAllPatientCredentials() {
    return patientCredentialsData;
}
