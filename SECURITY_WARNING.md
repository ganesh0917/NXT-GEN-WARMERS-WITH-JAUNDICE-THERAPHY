# ⚠️ CRITICAL SECURITY WARNING

## Your Firebase API Keys Are Exposed!

Your Firebase configuration contains **real API keys** that are currently visible in:
- `js/firebase-config.js`
- `js/script.js`

### 🚨 Immediate Actions Required:

1. **DO NOT push this code to GitHub with the current API keys!**

2. **Rotate your Firebase API keys immediately:**
   - Go to Firebase Console: https://console.firebase.google.com
   - Select your project: `neonantal`
   - Go to Project Settings > General
   - Under "Your apps" section, regenerate your Web API Key
   - Update your Firebase Security Rules

3. **Protect your Firebase Database:**
   - Go to Firebase Console > Realtime Database > Rules
   - Make sure you have proper security rules (don't use public read/write in production!)

4. **Before pushing to GitHub:**
   - Add `.env` to `.gitignore` (already created)
   - Remove the API keys from the JavaScript files
   - Use environment variables or a backend proxy

### Current Exposed Keys:
- API Key: `AIzaSyBdHRc1vEwzRV9nnQJDLRqkWiBdRgO3flo`
- Project ID: `neonantal`
- Database URL: `https://neonantal-default-rtdb.firebaseio.com`

### Recommended Setup:

For a **production app**, you should:
1. Use Firebase Security Rules to restrict access
2. Implement Firebase Authentication properly
3. Never expose admin SDK keys
4. Use a backend server to hide sensitive operations
5. Monitor Firebase usage for suspicious activity

### For Development:
Since this is a frontend-only app, Firebase's client SDK keys are meant to be public, BUT you must:
- Set proper Firebase Security Rules
- Enable Firebase Authentication
- Restrict database access to authenticated users only
- Monitor for abuse

---
**Note:** Firebase client SDK keys are designed to be included in frontend code, but they must be protected with proper Security Rules!
