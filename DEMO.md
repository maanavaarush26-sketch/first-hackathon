# EcoTrack Demo Guide

## How to Test the Application

### 1. Local Testing (No Firebase Required)

The app works in demo mode without Firebase configuration:

1. Open `public/index.html` in your browser
2. The form is pre-filled with sample data:
   - Transport: 15.5 km
   - Electricity: 8.2 kWh  
   - Meals: Mixed
   - Purchases: Sample text

3. Click "Calculate Carbon Footprint"
4. See the dashboard update with:
   - Today's total: ~11.6 kg CO₂
   - Progress bar showing 232% of daily target
   - Interactive AI chat with personalized advice
   - Mock 7-day trend chart

### 2. Sample Calculations

**Transport**: 15.5 km × 0.12 = 1.86 kg CO₂
**Electricity**: 8.2 kWh × 0.82 = 6.72 kg CO₂  
**Meals**: Mixed = 3.0 kg CO₂
**Total**: 11.58 kg CO₂

### 3. Interactive AI Chat

After submitting your data, try the AI chat assistant:

**Quick Action Buttons:**
- Click "Transport" to ask about reducing transport emissions
- Click "Energy" for energy saving tips  
- Click "Diet" for dietary advice

**Try These Questions:**
- "How can I reduce my transport emissions?"
- "Give me energy saving tips"
- "What about my diet?"
- "How can I reduce my carbon footprint?"
- "What are some general eco tips?"

**AI Responses Include:**
- Personalized advice based on your current data
- Specific recommendations for your transport (15.5 km)
- Energy tips for your usage (8.2 kWh)
- Diet suggestions for mixed meals
- Context-aware carbon footprint analysis

### 4. Try Different Scenarios

**Low Carbon Day:**
- Transport: 5 km
- Electricity: 4 kWh
- Meals: Vegetarian
- Result: ~3.2 kg CO₂ (64% of target)

**High Carbon Day:**
- Transport: 50 km
- Electricity: 15 kWh
- Meals: Heavy Meat
- Result: ~18.5 kg CO₂ (370% of target)

### 5. Features to Test

✅ **Form Validation**: Try submitting empty fields
✅ **Responsive Design**: Resize browser window
✅ **Animations**: Watch success animations after submission
✅ **Chart Updates**: Submit multiple entries to see chart changes
✅ **Interactive Chat**: Ask the AI assistant various questions
✅ **Quick Actions**: Use the Transport, Energy, Diet buttons
✅ **Context Awareness**: Notice how AI responses change based on your data
✅ **Typing Indicators**: Watch the AI "typing" animation
✅ **Message History**: Scroll through chat conversation

### 6. Firebase Integration (Optional)

To test with real data persistence:

1. Set up Firebase project
2. Update `firebase-config.js` with your credentials
3. Deploy or run locally with Firebase emulator
4. Data will be saved to Firestore and persist between sessions

## Expected Behavior

- **Form Submission**: Smooth animations and immediate feedback
- **Calculations**: Accurate carbon footprint calculations
- **Interactive Chat**: Natural conversation with context-aware AI responses
- **Quick Actions**: Instant responses to common questions
- **Typing Indicators**: Realistic chat experience with animations
- **Charts**: Beautiful, responsive visualizations
- **Mobile**: Fully responsive on all devices

## Troubleshooting

- **Charts not showing**: Check browser console for Chart.js errors
- **Firebase errors**: App works in demo mode without Firebase
- **Styling issues**: Ensure all CSS files are loaded
- **Form not working**: Check JavaScript console for errors
