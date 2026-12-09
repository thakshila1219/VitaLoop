# VitaLoop – Personal Health & Wellness Tracker

VitaLoop is a mobile application designed to help users manage and monitor their daily health and wellness activities in one place.

The application allows users to track water intake, exercise, sleep, and meals while monitoring their health progress through a simple and user-friendly interface.

## 📱 Download Android App

You can download and install the VitaLoop Android application using the link below.

**[Download VitaLoop APK](https://expo.dev/accounts/thakshimadhu/projects/vitaloop-amd/builds/d5bc461d-fd5c-4f29-8a2d-3f0bc36eb937)**

- Platform: Android
- Version: 1.0.0
- Build Type: APK
- Build Status: Successful

Open the link on your Android device, download the APK, and install it.

## Features

### 1. User Authentication
- User registration
- Secure login and logout
- Firebase Authentication
- User profile management

### 2. Dashboard
- Daily wellness overview
- Water intake summary
- Exercise duration summary
- Sleep duration summary
- Daily meal and calorie summary

### 3. Water Tracking
- Add water intake records
- View daily water consumption
- Update existing records
- Delete records
- Daily water goal tracking

### 4. Exercise Tracking
- Record daily exercises
- Select exercise activities
- Track exercise duration
- Update and delete exercise records
- Daily exercise goal tracking

### 5. Sleep Tracking
- Record sleeping hours and minutes
- View sleep records
- Update and delete records
- Daily sleep goal tracking

### 6. Meal Tracking
- Record daily meals
- Add food names and calorie amounts
- Categorize meals into Breakfast, Lunch, Dinner, and Snacks
- Update and delete meal records
- Daily calorie summary

### 7. BMI & Calorie Calculator
- Calculate Body Mass Index (BMI)
- Display BMI categories
- Calculate Basal Metabolic Rate (BMR)
- Estimate daily calorie requirements based on activity level

### 8. Progress Tracking
- Visualize wellness progress
- View activity statistics
- Monitor daily health goals using charts

### 9. Profile & Settings
- View and update profile details
- Access application information
- Logout functionality

## Technologies Used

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
| Ionicons | Application icons |

## Project Structure

vitaloop-amd/
│
├── assets/
│
├── src/
│   ├── components/
│   │
│   ├── constants/
│   │
│   ├── context/
│   │   └── AuthContext.tsx
│   │
│   ├── navigation/
│   │   ├── AppNavigator.tsx
│   │   ├── AuthNavigator.tsx
│   │   └── MainTabNavigator.tsx
│   │
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── LoginScreen.tsx
│   │   │   └── RegisterScreen.tsx
│   │   │
│   │   └── main/
│   │       ├── CalculatorScreen.tsx
│   │       ├── DashboardScreen.tsx
│   │       ├── ExerciseScreen.tsx
│   │       ├── MealScreen.tsx
│   │       ├── ProfileScreen.tsx
│   │       ├── ProgressScreen.tsx
│   │       ├── SettingsScreen.tsx
│   │       ├── SleepScreen.tsx
│   │       └── WaterScreen.tsx
│   │
│   ├── services/
│   │   ├── exerciseService.ts
│   │   ├── firebase.ts
│   │   ├── mealService.ts
│   │   ├── sleepService.ts
│   │   └── waterService.ts
│   │
│   ├── types/
│   │   └── water.ts
│   │
│   └── utils/
│
├── App.tsx
├── app.json
├── eas.json
├── package.json
├── app.json
├── eas.json
├── package-lock.json
├── tsconfig.json
├── README.md
└── LICENSE
## Installation and Setup

### Prerequisites

Make sure the following tools are installed:

- Node.js
- npm
- Visual Studio Code
- Expo Go (for development)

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

### 4. Firebase Configuration

1. Create a Firebase project.
2. Register a Firebase application.
3. Configure Firebase Authentication with Email/Password.
4. Create a Cloud Firestore database.
5. Configure your Firebase credentials in:

```text
src/services/firebase.ts
```

Use your own Firebase project configuration. Do not publish private credentials or service account keys.

### 5. Run the Application

```bash
npx expo start
```

Scan the QR code using Expo Go to run the application on your mobile device.

## Firebase Collections

The application uses Cloud Firestore to store user and wellness information.

- `users`
- `waterRecords`
- `exerciseRecords`
- `sleepRecords`
- `mealRecords`

User-specific access is controlled through Firestore security rules.

## Application Purpose

The main purpose of VitaLoop is to encourage users to develop healthy daily habits by tracking their wellness activities and monitoring their progress.

## Developer

**Thakshila Madushani**

GitHub: [thakshila1219](https://github.com/thakshila1219)

## License

This project was developed for academic coursework purposes.
