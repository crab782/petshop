# 宠物服务平台安卓应用前端

A mobile application frontend for the Pet Service Platform, built with Vue 3, Vant 4, and Capacitor.

## Tech Stack

- **Framework**: Vue 3
- **UI Library**: Vant 4
- **Mobile**: Capacitor
- **Build Tool**: Vite
- **Language**: TypeScript

## Getting Started

### Install Dependencies

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build for Web

```bash
npm run build
```

### Add Android Platform

```bash
npx cap add android
```

### Sync Web Assets to Android

```bash
npx cap sync android
```

### Open in Android Studio

```bash
npx cap open android
```

### Build APK

```bash
cd android && ./gradlew assembleDebug
```

The APK will be located at `android/app/build/outputs/apk/debug/app-debug.apk`.

## Project Structure

```
petshop-android/
├── src/
│   ├── api/          # API requests
│   ├── components/   # Vue components
│   ├── pages/        # Page components
│   ├── router/       # Vue Router config
│   ├── stores/       # Pinia stores
│   ├── types/        # TypeScript types
│   ├── utils/        # Utility functions
│   ├── App.vue
│   └── main.ts
├── public/           # Static assets
├── capacitor.config.ts
└── android/         # Android native project
```