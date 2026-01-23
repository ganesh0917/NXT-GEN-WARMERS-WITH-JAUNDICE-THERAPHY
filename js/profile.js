// Profile Module
export function initializeProfileModule() {
    // Profile module initialized
    console.log('Profile module initialized');
}

// Display doctor profile
export function displayDoctorProfile() {
    const doctorName = document.getElementById('doctorName');
    const doctorSpec = document.getElementById('doctorSpec');
    const doctorExperience = document.getElementById('doctorExperience');
    const doctorCases = document.getElementById('doctorCases');
    const doctorAge = document.getElementById('doctorAge');

    if (doctorName) doctorName.textContent = 'Dr. Rajesh Kumar';
    if (doctorSpec) doctorSpec.textContent = 'Neonatal Care';
    if (doctorExperience) doctorExperience.textContent = '18 years';
    if (doctorCases) doctorCases.textContent = '1,250';
    if (doctorAge) doctorAge.textContent = '45';
}

// Show profile section
export function showProfileSection() {
    const sidebarBtns = document.querySelectorAll('.sidebar-btn');
    const contentSections = document.querySelectorAll('.content-section');
    
    // Remove active class from all
    sidebarBtns.forEach(b => b.classList.remove('active'));
    contentSections.forEach(s => s.classList.remove('active'));
    
    // Add active class to profile
    const profileSection = document.getElementById('profileSection');
    const profileBtn = document.querySelector('[data-section="profile"]');
    
    if (profileSection) profileSection.classList.add('active');
    if (profileBtn) profileBtn.classList.add('active');
    
    displayDoctorProfile();
}
