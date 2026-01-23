// Achievements Module
export function initializeAchievementsModule() {
    // Achievements module initialized
    console.log('Achievements module initialized');
}

// Show achievements section
export function showAchievementsSection() {
    const sidebarBtns = document.querySelectorAll('.sidebar-btn');
    const contentSections = document.querySelectorAll('.content-section');
    
    // Remove active class from all
    sidebarBtns.forEach(b => b.classList.remove('active'));
    contentSections.forEach(s => s.classList.remove('active'));
    
    // Add active class to achievements
    const achievementsSection = document.getElementById('achievementsSection');
    const achievementsBtn = document.querySelector('[data-section="achievements"]');
    
    if (achievementsSection) achievementsSection.classList.add('active');
    if (achievementsBtn) achievementsBtn.classList.add('active');
    
    displayAchievements();
}

// Display achievements
export function displayAchievements() {
    const achievements = [
        {
            icon: 'fa-medal',
            title: 'Best Neonatal Care Provider 2023',
            description: 'Awarded for exceptional patient care'
        },
        {
            icon: 'fa-star',
            title: 'Excellence in Medical Practice',
            description: 'Recognized for outstanding medical achievements'
        },
        {
            icon: 'fa-certificate',
            title: 'Patient Satisfaction Award',
            description: 'Highest patient satisfaction rating'
        },
        {
            icon: 'fa-award',
            title: 'Research Excellence',
            description: 'Published research in neonatal care'
        }
    ];

    console.log('Achievements loaded:', achievements);
}

// Add new achievement
export function addAchievement(achievement) {
    const achievementsList = document.querySelector('.achievements-list');
    if (achievementsList) {
        const newAchievement = document.createElement('div');
        newAchievement.className = 'achievement-item';
        newAchievement.innerHTML = `
            <i class="fas ${achievement.icon}"></i>
            <h4>${achievement.title}</h4>
            <p>${achievement.description}</p>
        `;
        achievementsList.appendChild(newAchievement);
    }
}
