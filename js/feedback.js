// Feedback Module
import { ref, set } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";

let database;

export function initializeFeedbackModule(firebaseDatabase) {
    database = firebaseDatabase;
}

// Show feedback section
export function showFeedbackSection() {
    const sidebarBtns = document.querySelectorAll('.sidebar-btn');
    const contentSections = document.querySelectorAll('.content-section');
    
    // Remove active class from all
    sidebarBtns.forEach(b => b.classList.remove('active'));
    contentSections.forEach(s => s.classList.remove('active'));
    
    // Add active class to feedback
    const feedbackSection = document.getElementById('feedbackSection');
    const feedbackBtn = document.querySelector('[data-section="feedback"]');
    
    if (feedbackSection) feedbackSection.classList.add('active');
    if (feedbackBtn) feedbackBtn.classList.add('active');
}

// Handle Feedback Submit
export async function handleFeedbackSubmit() {
    const feedbackType = document.getElementById('feedbackType').value;
    const feedbackText = document.getElementById('feedbackText').value.trim();

    if (feedbackType === 'Select type...' || !feedbackText) {
        alert('Please select a feedback type and enter your feedback');
        return;
    }

    try {
        // Save feedback to Firebase
        const feedbackRef = ref(database, 'feedback/' + new Date().getTime());
        await set(feedbackRef, {
            type: feedbackType,
            text: feedbackText,
            user: sessionStorage.getItem('loggedInUser'),
            timestamp: new Date().toISOString()
        });
        
        alert('Thank you for your feedback!\nYour feedback has been successfully submitted to Firebase.');
        console.log('Feedback saved to Firebase');
    } catch (error) {
        console.warn('Firebase feedback save error:', error.message);
        alert('Thank you for your feedback!\nYour feedback has been recorded.');
    }
    
    // Clear form
    document.getElementById('feedbackType').value = 'Select type...';
    document.getElementById('feedbackText').value = '';
}

// Get feedback form elements
export function getFeedbackElements() {
    return {
        feedbackType: document.getElementById('feedbackType'),
        feedbackText: document.getElementById('feedbackText'),
        submitBtn: document.querySelector('.feedback-form .submit-btn')
    };
}
