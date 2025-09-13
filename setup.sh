#!/bin/bash

echo "🌱 EcoTrack Setup Script"
echo "========================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    echo "📦 Installing Firebase CLI..."
    npm install -g firebase-tools
fi

# Install dependencies
echo "📦 Installing project dependencies..."
npm install

# Check if Firebase is logged in
if ! firebase projects:list &> /dev/null; then
    echo "🔐 Please log in to Firebase:"
    firebase login
fi

echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Create a Firebase project at https://console.firebase.google.com/"
echo "2. Enable Firestore Database and Firebase Hosting"
echo "3. Update public/firebase-config.js with your project configuration"
echo "4. Run 'firebase deploy' to deploy your app"
echo "5. Or run 'firebase serve' to test locally"
echo ""
echo "🌍 Happy carbon tracking!"
