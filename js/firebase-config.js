// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyBdHRc1vEwzRV9nnQJDLRqkWiBdRgO3flo",
    authDomain: "neonantal.firebaseapp.com",
    databaseURL: "https://neonantal-default-rtdb.firebaseio.com",
    projectId: "neonantal",
    storageBucket: "neonantal.firebasestorage.app",
    messagingSenderId: "41049372827",
    appId: "1:41049372827:web:0196dcfa7d50fc7c10ee3e",
    measurementId: "G-2F2RC5RY01"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Get Firebase services
const auth = firebase.auth();
const database = firebase.database();
const analytics = firebase.analytics();

// Firebase References
const patientRef = database.ref('patients');
const sensorDataRef = database.ref('sensorData');
const doctorRef = database.ref('doctors');
const hospitalRef = database.ref('hospital');

console.log('Firebase initialized successfully!');
