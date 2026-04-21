# Couch App

A web-based competition management platform for hackathons and innovation challenges. Supports multiple user roles: Students, Mentors, Judges, and Admins.

## Tech Stack

- **Framework:** React 18 with JSX
- **Build Tool:** Vite 6
- **Styling:** Tailwind CSS with PostCSS
- **Backend/DB:** Firebase (Auth, Firestore, Storage)
- **Icons:** Lucide React
- **Package Manager:** npm

## Project Structure

```
src/
  App.jsx          - Main app component with routing and Firebase initialization
  firebase.js      - Firebase config and service exports
  main.jsx         - React entry point
  index.css        - Global styles + Tailwind directives
  components/      - All view components
    LandingPage.jsx
    LoginPage.jsx
    TeamRegistration.jsx
    ProfessionalOnboarding.jsx
    MainDashboard.jsx
    AdminDashboard.jsx
    JudgeDashboard.jsx
    MentorDashboard.jsx
    CurriculumHub.jsx
    ShowcaseGallery.jsx
    SettingsPage.jsx
    JoinTeam.jsx
```

## Development

```bash
npm install
npm run dev     # starts dev server on port 5000
npm run build   # production build to dist/
```

## Firebase Configuration

The app uses Firebase for auth and Firestore. It reads configuration from the global variable `__firebase_config` (a JSON string) which should be injected at build/runtime. Without this, the app will hang on the loading screen.

To configure Firebase:
1. Create a Firebase project at https://console.firebase.google.com/
2. Enable Anonymous Authentication and Firestore
3. Add your Firebase config as environment variable or inject it into the build

## User Roles

- **Student** - Team registration, curriculum tracking, project submission
- **Mentor** - Team mentoring, notes, progress tracking
- **Judge** - Project scoring and review
- **Admin** - Competition management, settings, mail logs, audit trail

## Deployment

Configured as a static site deployment:
- Build: `npm run build`
- Public directory: `dist`
