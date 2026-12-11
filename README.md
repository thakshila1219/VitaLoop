# VitaLoop – Personal Health & Wellness Tracker

VitaLoop is a mobile application designed to help users manage, track, and improve their daily health and wellness habits. It provides a centralized platform to monitor daily activities, understand personal wellness patterns, and build healthier routines.

The application combines wellness tracking, progress visualization, smart reminders, achievements, and an AI-powered wellness assistant to support users in maintaining a balanced lifestyle.

## 📱 Download Android App

**[Download VitaLoop APK](https://expo.dev/accounts/thakshimadhu/projects/vitaloop-amd/builds/e481044e-b319-4e42-a6d2-4c91fe4b3fe1)**

| Detail | Information |
|---|---|
| Platform | Android |
| Version | 1.0.0 |
| Build Type | APK |
| Build Status | Successful |

Open the download link on an Android device, download the APK, and install it.

## ✨ Features

### 1. User Authentication
- User registration and login
- Secure logout functionality
- Firebase Authentication
- User profile management

### 2. Dashboard
- Daily wellness overview
- Water intake summary
- Exercise activity summary
- Sleep duration summary
- Meal and calorie overview

### 3. Water Tracking
- Record daily water intake
- View water consumption records
- Update and delete records
- Monitor daily water goals

### 4. Exercise Tracking
- Record daily exercise activities
- Select exercise types
- Track exercise duration
- Update and delete records
- Monitor daily exercise goals

### 5. Sleep Tracking
- Record sleeping hours and minutes
- View sleep history
- Update and delete records
- Monitor daily sleep goals

### 6. Meal Tracking
- Record daily meals
- Add food names and calorie amounts
- Categorize meals into Breakfast, Lunch, Dinner, and Snacks
- Update and delete meal records
- Monitor daily calorie intake

### 7. Mood & Energy Tracker
- Record daily moods
- Track personal energy levels
- Add optional mood notes
- View mood history
- Save and delete mood records

### 8. BMI & Calorie Calculator
- Calculate Body Mass Index (BMI)
- Display BMI categories
- Calculate Basal Metabolic Rate (BMR)
- Estimate daily calorie requirements based on activity level

### 9. Progress Tracking
- Visualize wellness progress through charts
- Monitor water intake
- Analyze exercise activities
- Review sleep patterns
- Track meal and calorie statistics
- View mood and energy trends

### 10. Smart Reminders
- Water intake reminders
- Exercise reminders
- Sleep reminders
- Enable or disable individual reminders
- Customize reminder times
- Receive scheduled local notifications

### 11. Achievements & Badges
- Unlock wellness achievements
- Track progress towards badges
- Hydration achievements
- Exercise achievements
- Sleep achievements
- Mood tracking achievements

### 12. Future Self Simulator
- Explore the potential impact of daily habits
- Simulate wellness habit improvements
- View a 7-day wellness forecast
- Understand how consistent habits may influence wellness progress

### 13. AI Wellness Assistant
- AI-powered wellness chatbot
- Ask questions about tracked wellness activities
- Get summaries based on personal tracking data
- Receive general wellness suggestions
- Get recommendations for improving daily habits
- Chat history saved locally on the device

The AI assistant is designed for general wellness guidance and is not a substitute for professional medical advice.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React Native | Mobile application development |
| Expo | React Native development platform |
| TypeScript | Type-safe development |
| Firebase Authentication | User authentication |
| Cloud Firestore | Cloud database |
| React Context API | State management |
| React Navigation | Stack and Bottom Tab navigation |
| React Native Chart Kit | Data visualization |
| React Native SVG | SVG graphics and chart support |
| Expo Notifications | Local notifications |
| AsyncStorage | Local data persistence |
| Google Gemini API | AI-powered wellness assistant |
| Cloudflare Workers | Secure AI backend API |
| Ionicons | Application icons |

## 🏗️ Project Structure

```text
vitaloop-amd/
│
├── assets/
│
├── src/
│   ├── components/
│   ├── constants/
│   │
│   ├── context/
│   │   └── AuthContext.tsx
│   │
│   ├── hooks/
│   │   └── useAuth.ts
│   │
│   ├── navigation/
│   │   ├── AppNavigator.tsx
│   │   ├── AuthNavigator.tsx
│   │   └── MainTabNavigator.tsx
│   │
│   ├── screens/
│   │   ├── auth/
│   │   └── main/
│   │       ├── AchievementsScreen.tsx
│   │       ├── CalculatorScreen.tsx
│   │       ├── DashboardScreen.tsx
│   │       ├── ExerciseScreen.tsx
│   │       ├── FutureSelfScreen.tsx
│   │       ├── MealScreen.tsx
│   │       ├── MoodTrackerScreen.tsx
│   │       ├── ProfileScreen.tsx
│   │       ├── ProgressScreen.tsx
│   │       ├── SettingsScreen.tsx
│   │       ├── SleepScreen.tsx
│   │       └── WaterScreen.tsx
│   │
│   ├── services/
│   │   ├── achievementService.ts
│   │   ├── aiService.ts
│   │   ├── exerciseService.ts
│   │   ├── firebase.ts
│   │   ├── mealService.ts
│   │   ├── moodService.ts
│   │   ├── reminderService.ts
│   │   ├── sleepService.ts
│   │   └── waterService.ts
│   │
│   ├── types/
│   └── utils/
│
├── vitaloop-ai-backend/
│   ├── src/
│   │   └── index.ts
│   ├── test/
│   ├── package.json
│   └── wrangler.jsonc
│
├── App.tsx
├── app.json
├── eas.json
├── package.json
├── package-lock.json
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

Make sure the following tools are installed:

- Node.js
- npm
- Visual Studio Code
- Expo CLI / Expo tooling through npx
- Git
- A Firebase account

### 1. Clone the Repository

```bash
git clone https://github.com/thakshila1219/VitaLoop.git
```

### 2. Navigate to the Project

```bash
cd VitaLoop
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Firebase

1. Create a Firebase project.
2. Register a Firebase application.
3. Enable Email/Password authentication.
4. Create a Cloud Firestore database.
5. Configure your Firebase project credentials in:

```text
src/services/firebase.ts
```

Use your own Firebase project configuration. Never publish private keys, service account files, or confidential credentials.

### 5. Configure the AI Backend

The AI Wellness Assistant uses a Cloudflare Worker backend connected to the Google Gemini API.

Navigate to the backend directory:

```bash
cd vitaloop-ai-backend
```

Install backend dependencies:

```bash
npm install
```

Authenticate with Cloudflare:

```bash
npx wrangler login
```

Add your Gemini API key as a Cloudflare Worker secret:

```bash
npx wrangler secret put GEMINI_API_KEY
```

Enter the API key when prompted. Do not hardcode the key in the mobile application or commit it to GitHub.

Deploy the backend:

```bash
npx wrangler deploy
```

The mobile application's AI service communicates with the deployed backend through `src/services/aiService.ts`.

### 6. Run the Mobile Application

Return to the project root:

```bash
cd ..
```

Start Expo:

```bash
npx expo start
```

Scan the QR code using Expo Go to run the application during development.

## 🗄️ Firebase Collections

The application uses Cloud Firestore to store user and wellness information.

| Collection | Purpose |
|---|---|
| `users` | User profile information |
| `waterRecords` | Water intake records |
| `exerciseRecords` | Exercise records |
| `sleepRecords` | Sleep records |
| `mealRecords` | Meal and calorie records |
| `moodRecords` | Mood and energy records |

User-specific access is controlled through Firestore security rules.

## 🔐 Security and Privacy

- Firebase Authentication is used to authenticate users.
- Firestore records are associated with individual user accounts.
- The AI backend verifies Firebase authentication tokens.
- Gemini API credentials are stored as Cloudflare Worker secrets.
- Only selected wellness summary information is sent to the AI service.
- User identifiers and private mood notes are excluded from the AI wellness summary.

## 🎯 Project Purpose

The main purpose of VitaLoop is to encourage users to develop healthy daily habits through consistent tracking, progress monitoring, personalized wellness insights, and intelligent assistance.

By combining traditional wellness tracking with AI-powered features, VitaLoop aims to provide a more engaging and supportive personal wellness experience.

## 👩‍💻 Developer

**Thakshila Madushani**

GitHub: [thakshila1219](https://github.com/thakshila1219)

Repository: [VitaLoop](https://github.com/thakshila1219/VitaLoop)

## 📄 License

This project was developed for academic coursework purposes.
