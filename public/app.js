// EcoTrack - Personal Carbon Footprint App with Interactive AI Chat
class EcoTrack {
    constructor() {
        this.carbonFactors = {
            // TRAVEL FACTORS
            transport: 0.12, // kg CO₂ per km
            carTravel: 0.12, // kg CO₂ per km
            busTravel: 0.08, // kg CO₂ per km
            domesticFlight: 0.25, // kg CO₂ per km
            internationalFlight: 0.30, // kg CO₂ per km
            
            // PRODUCTION FACTORS
            beef: 27.0, // kg CO₂ per kg
            chicken: 6.9, // kg CO₂ per kg
            pork: 12.1, // kg CO₂ per kg
            rice: 4.0, // kg CO₂ per kg
            milk: 3.2, // kg CO₂ per kg
            cement: 0.9, // kg CO₂ per kg
            steel: 1.8, // kg CO₂ per kg
            
            // ENERGY FACTORS
            electricity: 0.82, // kg CO₂ per kWh
            coalElectricity: 1.0, // kg CO₂ per kWh
            naturalGasElectricity: 0.5, // kg CO₂ per kWh
            renewableElectricity: 0.05, // kg CO₂ per kWh
            naturalGasHeating: 0.2, // kg CO₂ per kWh
            
            // DIET FACTORS
            meals: {
                'vegetarian': 1.0,
                'mixed': 3.0,
                'heavy-meat': 5.0
            } 
        };
        
        this.dailyTarget = 5.0; // kg CO₂ per day
        this.chart = null;
        this.currentUserData = null;
        this.chatHistory = [];
        this.activities = []; // Store multiple activities
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.populateSampleData();
        this.initializeChat();
        this.initializeSatelliteAnalysis();
        this.initializeChart();
    }

    setupEventListeners() {
        const form = document.getElementById('activityForm');
        const categorySelect = document.getElementById('category');
        const addActivityBtn = document.getElementById('addActivity');
        const calculateTotalBtn = document.getElementById('calculateTotal');
        const finalizeActivitiesBtn = document.getElementById('finalizeActivities');
        
        form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        categorySelect.addEventListener('change', (e) => this.handleCategoryChange(e));
        addActivityBtn.addEventListener('click', (e) => this.handleAddActivity(e));
        calculateTotalBtn.addEventListener('click', (e) => this.handleCalculateTotal(e));
        finalizeActivitiesBtn.addEventListener('click', (e) => this.handleFinalizeActivities(e));
    }

    populateSampleData() {
        // Pre-fill form with sample data for demo
        document.getElementById('category').value = 'car-travel';
        document.getElementById('amount').value = '15.5';
        this.updateAmountHelp('car-travel');
    }

    handleCategoryChange(e) {
        const category = e.target.value;
        const amountInput = document.getElementById('amount');
        const mealsGroup = document.getElementById('mealsGroup');
        const purchasesGroup = document.getElementById('purchasesGroup');
        
        // Reset form fields
        amountInput.value = '';
        mealsGroup.style.display = 'none';
        purchasesGroup.style.display = 'none';
        
        if (category) {
            this.updateAmountHelp(category);
            
            // Show special fields for meals and purchases
            if (category === 'meals') {
                mealsGroup.style.display = 'block';
                amountInput.style.display = 'none';
            } else if (category === 'purchases') {
                purchasesGroup.style.display = 'block';
                amountInput.style.display = 'none';
            } else {
                amountInput.style.display = 'block';
            }
        } else {
            document.getElementById('amountHelp').textContent = 'Select a category to see the required unit';
            amountInput.style.display = 'block';
        }
    }

    updateAmountHelp(category) {
        const helpText = document.getElementById('amountHelp');
        const categoryInfo = {
            'car-travel': 'Enter distance in kilometers (km)',
            'bus-travel': 'Enter distance in kilometers (km)',
            'domestic-flight': 'Enter distance in kilometers (km)',
            'international-flight': 'Enter distance in kilometers (km)',
            'gasoline-fuel': 'Enter amount in liters',
            'diesel-fuel': 'Enter amount in liters',
            'beef-production': 'Enter amount in kilograms (kg)',
            'chicken-production': 'Enter amount in kilograms (kg)',
            'pork-production': 'Enter amount in kilograms (kg)',
            'rice-production': 'Enter amount in kilograms (kg)',
            'milk-production': 'Enter amount in kilograms (kg)',
            'cement-production': 'Enter amount in kilograms (kg)',
            'steel-production': 'Enter amount in kilograms (kg)',
            'coal-electricity': 'Enter amount in kilowatt-hours (kWh)',
            'natural-gas-electricity': 'Enter amount in kilowatt-hours (kWh)',
            'renewable-electricity': 'Enter amount in kilowatt-hours (kWh)',
            'natural-gas-heating': 'Enter amount in kilowatt-hours (kWh)',
            'meals': 'Select your meal type from the dropdown below',
            'purchases': 'Describe your purchases in the text area below'
        };
        
        helpText.textContent = categoryInfo[category] || 'Select a category to see the required unit';
    }

    handleAddActivity(e) {
        e.preventDefault();
        
        const category = document.getElementById('category').value;
        const amount = document.getElementById('amount').value;
        const meals = document.getElementById('meals').value;
        const purchases = document.getElementById('purchases').value;
        
        if (!category) {
            this.showError('Please select a category.');
            return;
        }
        
        // Validate based on category
        if (category !== 'meals' && category !== 'purchases' && (!amount || amount <= 0)) {
            this.showError('Please enter a valid amount.');
            return;
        }
        
        if (category === 'meals' && !meals) {
            this.showError('Please select a meal type.');
            return;
        }
        
        if (category === 'purchases' && !purchases.trim()) {
            this.showError('Please describe your purchases.');
            return;
        }
        
        // Create activity object
        const activity = {
            id: Date.now(), // Simple ID generation
            category: category,
            amount: amount,
            meals: meals,
            purchases: purchases,
            timestamp: new Date()
        };
        
        // Calculate CO2 for this activity
        const co2Data = this.calculateActivityCO2(activity);
        activity.co2 = co2Data.co2;
        
        // Add to activities array
        this.activities.push(activity);
        
        // Update UI
        this.updateActivityList();
        this.resetForm();
        
        // Show activity list and hide calculate total button
        document.getElementById('activityList').style.display = 'block';
        document.getElementById('calculateTotal').style.display = 'none';
    }

    calculateActivityCO2(activity) {
        const category = activity.category;
        const amount = parseFloat(activity.amount) || 0;
        let co2 = 0;
        
        // Calculate CO2 based on category and amount
        switch (category) {
            // Travel categories
            case 'car-travel':
                co2 = amount * this.carbonFactors.carTravel;
                break;
            case 'bus-travel':
                co2 = amount * this.carbonFactors.busTravel;
                break;
            case 'domestic-flight':
                co2 = amount * this.carbonFactors.domesticFlight;
                break;
            case 'international-flight':
                co2 = amount * this.carbonFactors.internationalFlight;
                break;
            case 'gasoline-fuel':
                co2 = amount * 2.3; // kg CO2 per liter
                break;
            case 'diesel-fuel':
                co2 = amount * 2.7; // kg CO2 per liter
                break;
            
            // Production categories
            case 'beef-production':
                co2 = amount * this.carbonFactors.beef;
                break;
            case 'chicken-production':
                co2 = amount * this.carbonFactors.chicken;
                break;
            case 'pork-production':
                co2 = amount * this.carbonFactors.pork;
                break;
            case 'rice-production':
                co2 = amount * this.carbonFactors.rice;
                break;
            case 'milk-production':
                co2 = amount * this.carbonFactors.milk;
                break;
            case 'cement-production':
                co2 = amount * this.carbonFactors.cement;
                break;
            case 'steel-production':
                co2 = amount * this.carbonFactors.steel;
                break;
            
            // Energy categories
            case 'coal-electricity':
                co2 = amount * this.carbonFactors.coalElectricity;
                break;
            case 'natural-gas-electricity':
                co2 = amount * this.carbonFactors.naturalGasElectricity;
                break;
            case 'renewable-electricity':
                co2 = amount * this.carbonFactors.renewableElectricity;
                break;
            case 'natural-gas-heating':
                co2 = amount * this.carbonFactors.naturalGasHeating;
                break;
            
            // Diet categories
            case 'meals':
                co2 = this.carbonFactors.meals[activity.meals] || 0;
                break;
            case 'purchases':
                co2 = 0; // Purchases don't have direct CO2 calculation
                break;
        }
        
        return {
            co2: co2
        };
    }

    updateActivityList() {
        const container = document.getElementById('activitiesContainer');
        container.innerHTML = '';
        
        this.activities.forEach(activity => {
            const activityElement = this.createActivityElement(activity);
            container.appendChild(activityElement);
        });
    }

    handleCalculateTotal(e) {
        e.preventDefault();
        
        if (this.activities.length === 0) {
            this.showError('Please add at least one activity before calculating.');
            return;
        }
        
        // Calculate total CO2 from all activities
        const totalCO2 = this.activities.reduce((sum, activity) => sum + activity.co2, 0);
        
        // Update dashboard with current total
        document.getElementById('todayCO2').textContent = totalCO2.toFixed(1);
        
        // Update progress bar
        const progressPercentage = Math.min((totalCO2 / this.dailyTarget) * 100, 100);
        document.getElementById('progressFill').style.width = `${progressPercentage}%`;
        document.getElementById('progressText').textContent = `${Math.round(progressPercentage)}%`;
        
        // Add success animation
        document.querySelector('.carbon-display').classList.add('success-animation');
        setTimeout(() => {
            document.querySelector('.carbon-display').classList.remove('success-animation');
        }, 600);
        
        // Update chart with new data
        this.updateChartWithNewData(totalCO2);
        
        // Add AI message about the current total
        this.addAIMessage(`Current total carbon footprint: ${totalCO2.toFixed(1)} kg CO₂ from ${this.activities.length} activities. You can add more activities or finalize to save.`);
    }

    handleFinalizeActivities(e) {
        e.preventDefault();
        
        if (this.activities.length === 0) {
            this.showError('Please add at least one activity before calculating.');
            return;
        }
        
        // Calculate total CO2 from all activities
        const totalCO2 = this.activities.reduce((sum, activity) => sum + activity.co2, 0);
        
        // Update dashboard with current total
        document.getElementById('todayCO2').textContent = totalCO2.toFixed(1);
        
        // Update progress bar
        const progressPercentage = Math.min((totalCO2 / this.dailyTarget) * 100, 100);
        document.getElementById('progressFill').style.width = `${progressPercentage}%`;
        document.getElementById('progressText').textContent = `${Math.round(progressPercentage)}%`;
        
        // Add success animation
        document.querySelector('.carbon-display').classList.add('success-animation');
        setTimeout(() => {
            document.querySelector('.carbon-display').classList.remove('success-animation');
        }, 600);
        
        // Update chart with final data
        this.updateChartWithNewData(totalCO2, true);
        
        // Add AI message about the final calculation
        this.addAIMessage(`Final calculation: ${totalCO2.toFixed(1)} kg CO₂ from ${this.activities.length} activities. This is your total carbon footprint for today!`);
    }



    createActivityElement(activity) {
        const div = document.createElement('div');
        div.className = 'activity-item';
        div.dataset.id = activity.id;
        
        const categoryName = this.getCategoryDisplayName(activity.category);
        const details = this.getActivityDetails(activity);
        
        div.innerHTML = `
            <div class="activity-info">
                <div class="activity-category">${categoryName}</div>
                <div class="activity-details">${details}</div>
            </div>
            <div class="activity-co2">${activity.co2.toFixed(2)} kg CO₂</div>
            <button class="remove-activity" onclick="ecoTrack.removeActivity(${activity.id})">
                <i class="fas fa-trash"></i> Remove
            </button>
        `;
        
        return div;
    }

    getCategoryDisplayName(category) {
        const displayNames = {
            'car-travel': '🚗 Car Travel',
            'bus-travel': '🚌 Bus Travel',
            'domestic-flight': '✈️ Domestic Flight',
            'international-flight': '🌍 International Flight',
            'gasoline-fuel': '⛽ Gasoline',
            'diesel-fuel': '🚛 Diesel',
            'beef-production': '🥩 Beef',
            'chicken-production': '🍗 Chicken',
            'pork-production': '🥓 Pork',
            'rice-production': '🌾 Rice',
            'milk-production': '🥛 Milk',
            'cement-production': '🏗️ Cement',
            'steel-production': '🔨 Steel',
            'coal-electricity': '⚡ Coal Electricity',
            'natural-gas-electricity': '🔥 Natural Gas Electricity',
            'renewable-electricity': '☀️ Renewable Electricity',
            'natural-gas-heating': '🌡️ Natural Gas Heating',
            'meals': '🍽️ Meal Choice',
            'purchases': '🛍️ Purchases'
        };
        return displayNames[category] || category;
    }

    getActivityDetails(activity) {
        if (activity.category === 'meals') {
            return `Meal type: ${activity.meals}`;
        } else if (activity.category === 'purchases') {
            return activity.purchases.substring(0, 50) + (activity.purchases.length > 50 ? '...' : '');
        } else {
            return `Amount: ${activity.amount} ${this.getUnitForCategory(activity.category)}`;
        }
    }

    getUnitForCategory(category) {
        const units = {
            'car-travel': 'km',
            'bus-travel': 'km',
            'domestic-flight': 'km',
            'international-flight': 'km',
            'gasoline-fuel': 'liters',
            'diesel-fuel': 'liters',
            'beef-production': 'kg',
            'chicken-production': 'kg',
            'pork-production': 'kg',
            'rice-production': 'kg',
            'milk-production': 'kg',
            'cement-production': 'kg',
            'steel-production': 'kg',
            'coal-electricity': 'kWh',
            'natural-gas-electricity': 'kWh',
            'renewable-electricity': 'kWh',
            'natural-gas-heating': 'kWh'
        };
        return units[category] || '';
    }

    removeActivity(activityId) {
        this.activities = this.activities.filter(activity => activity.id !== activityId);
        this.updateActivityList();
        
        if (this.activities.length === 0) {
            document.getElementById('activityList').style.display = 'none';
            document.getElementById('calculateTotal').style.display = 'inline-flex';
        }
    }

    resetForm() {
        document.getElementById('category').value = '';
        document.getElementById('amount').value = '';
        document.getElementById('meals').value = '';
        document.getElementById('purchases').value = '';
        document.getElementById('mealsGroup').style.display = 'none';
        document.getElementById('purchasesGroup').style.display = 'none';
        document.getElementById('amount').style.display = 'block';
        document.getElementById('amountHelp').textContent = 'Select a category to see the required unit';
    }

    calculateCarbonFootprint(data) {
        const transportCO2 = (data.transportKm || 0) * this.carbonFactors.transport;
        const electricityCO2 = (data.electricityKWh || 0) * this.carbonFactors.electricity;
        const mealsCO2 = this.carbonFactors.meals[data.meals] || 0;
        
        return {
            transport: transportCO2,
            electricity: electricityCO2,
            meals: mealsCO2,
            total: transportCO2 + electricityCO2 + mealsCO2
        };
    }

    generateRecommendations(data, carbonData) {
        const recommendations = [];

        // Transport recommendations
        if (data.transportKm > 20) {
            recommendations.push({
                icon: 'fas fa-bus',
                text: 'Consider public transport or carpooling to reduce your transport emissions.'
            });
        } else if (data.transportKm > 10) {
            recommendations.push({
                icon: 'fas fa-bicycle',
                text: 'Try walking or cycling for shorter trips to reduce your carbon footprint.'
            });
        }

        // Electricity recommendations
        if (data.electricityKWh > 10) {
            recommendations.push({
                icon: 'fas fa-lightbulb',
                text: 'Switch off standby devices and use LED lighting to reduce energy consumption.'
            });
        } else if (data.electricityKWh > 5) {
            recommendations.push({
                icon: 'fas fa-thermometer-half',
                text: 'Consider adjusting your thermostat by 1-2 degrees to save energy.'
            });
        }

        // Meal recommendations
        if (data.meals === 'heavy-meat') {
            recommendations.push({
                icon: 'fas fa-seedling',
                text: 'Try a plant-based meal tomorrow to significantly reduce your carbon footprint.'
            });
        } else if (data.meals === 'mixed') {
            recommendations.push({
                icon: 'fas fa-leaf',
                text: 'Consider having one more vegetarian meal this week.'
            });
        }

        // General recommendations based on total
        if (carbonData.total > this.dailyTarget) {
            recommendations.push({
                icon: 'fas fa-chart-line',
                text: 'Your daily footprint is above the recommended target. Focus on the highest impact areas.'
            });
        } else if (carbonData.total < this.dailyTarget * 0.7) {
            recommendations.push({
                icon: 'fas fa-star',
                text: 'Great job! You\'re well below the daily target. Keep up the eco-friendly habits!'
            });
        }

        // Default recommendation if none apply
        if (recommendations.length === 0) {
            recommendations.push({
                icon: 'fas fa-heart',
                text: 'You\'re doing well! Continue monitoring your daily activities for more insights.'
            });
        }

        return recommendations;
    }

    generateRecommendationsFromActivities(activities) {
        const recommendations = [];
        const totalCO2 = activities.reduce((sum, activity) => sum + activity.co2, 0);
        
        // Analyze activities by category
        const categoryCounts = {};
        const highImpactActivities = [];
        
        activities.forEach(activity => {
            categoryCounts[activity.category] = (categoryCounts[activity.category] || 0) + 1;
            if (activity.co2 > 2) {
                highImpactActivities.push(activity);
            }
        });
        
        // Travel recommendations
        if (categoryCounts['car-travel'] > 0) {
            recommendations.push({
                icon: 'fas fa-bus',
                text: 'Consider using public transport or carpooling to reduce your car travel emissions.'
            });
        }
        
        if (categoryCounts['domestic-flight'] > 0 || categoryCounts['international-flight'] > 0) {
            recommendations.push({
                icon: 'fas fa-train',
                text: 'For shorter distances, consider train travel which can reduce emissions by up to 90%.'
            });
        }
        
        // Food recommendations
        if (categoryCounts['beef-production'] > 0) {
            recommendations.push({
                icon: 'fas fa-seedling',
                text: 'Beef has the highest carbon footprint. Try plant-based alternatives or reduce portion sizes.'
            });
        }
        
        if (categoryCounts['meals'] > 0) {
            const meatMeals = activities.filter(a => a.category === 'meals' && (a.meals === 'heavy-meat' || a.meals === 'mixed'));
            if (meatMeals.length > 0) {
                recommendations.push({
                    icon: 'fas fa-leaf',
                    text: 'Consider having more vegetarian meals to reduce your carbon footprint.'
                });
            }
        }
        
        // Energy recommendations
        if (categoryCounts['coal-electricity'] > 0) {
            recommendations.push({
                icon: 'fas fa-solar-panel',
                text: 'Switch to renewable energy sources to dramatically reduce your electricity carbon footprint.'
            });
        }
        
        // General recommendations
        if (totalCO2 > this.dailyTarget) {
            recommendations.push({
                icon: 'fas fa-chart-line',
                text: 'Your total footprint is above the recommended daily target. Focus on reducing high-impact activities.'
            });
        } else if (totalCO2 < this.dailyTarget * 0.7) {
            recommendations.push({
                icon: 'fas fa-star',
                text: 'Great job! You\'re well below the daily target. Keep up the eco-friendly habits!'
            });
        }
        
        // High impact activity recommendations
        if (highImpactActivities.length > 0) {
            const highestImpact = highImpactActivities.reduce((max, activity) => 
                activity.co2 > max.co2 ? activity : max
            );
            recommendations.push({
                icon: 'fas fa-exclamation-triangle',
                text: `Your ${this.getCategoryDisplayName(highestImpact.category)} activity has the highest impact (${highestImpact.co2.toFixed(1)} kg CO₂). Consider alternatives.`
            });
        }
        
        // Default recommendation if none apply
        if (recommendations.length === 0) {
            recommendations.push({
                icon: 'fas fa-heart',
                text: 'Thanks for tracking your carbon footprint! Every small action counts.'
            });
        }
        
        return recommendations;
    }

    async handleFormSubmit(e) {
        e.preventDefault();
        // Form submission is now handled by individual buttons
        // This prevents any accidental form submissions
    }

    async saveToFirestore(data) {
        if (!window.db) {
            throw new Error('Firebase not initialized');
        }
        
        const docRef = await window.addDoc(window.collection(window.db, 'dailyActivity'), data);
        console.log('Document written with ID: ', docRef.id);
        return docRef;
    }

    updateDashboard(carbonData, recommendations) {
        // Update carbon display
        document.getElementById('todayCO2').textContent = carbonData.total.toFixed(1);
        
        // Update progress bar
        const progressPercentage = Math.min((carbonData.total / this.dailyTarget) * 100, 100);
        document.getElementById('progressFill').style.width = `${progressPercentage}%`;
        document.getElementById('progressText').textContent = `${Math.round(progressPercentage)}%`;
        
        // Add success animation
        document.querySelector('.carbon-display').classList.add('success-animation');
        setTimeout(() => {
            document.querySelector('.carbon-display').classList.remove('success-animation');
        }, 600);
    }

    initializeChart() {
        // Initialize chart with empty state
        this.chartData = [];
        this.chart = null;
        
        // Show placeholder message
        const chartContainer = document.querySelector('.chart-container');
        if (chartContainer) {
            chartContainer.innerHTML = `
                <div class="chart-placeholder">
                    <div class="placeholder-content">
                        <i class="fas fa-chart-line"></i>
                        <h4>Carbon Emission Trend</h4>
                        <p>Add activities and click "Calculate" to see your carbon footprint trend</p>
                        <div class="placeholder-stats">
                            <div class="stat-item">
                                <span class="stat-label">Target</span>
                                <span class="stat-value">5.0 kg/day</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">Average</span>
                                <span class="stat-value">-</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    updateChartWithNewData(currentCO2, isFinal = false) {
        console.log('updateChartWithNewData called with:', currentCO2, isFinal);
        
        // Add current data point
        const today = new Date();
        this.chartData.push({
            date: today,
            co2: currentCO2,
            isToday: true,
            isFinal: isFinal
        });

        console.log('Chart data length:', this.chartData.length);
        console.log('Chart data:', this.chartData);

        // If this is the first calculation, create the chart
        if (this.chartData.length === 1) {
            console.log('Creating new chart...');
            this.createInteractiveChart();
        } else {
            console.log('Updating existing chart...');
            // Update existing chart
            this.updateExistingChart();
        }
    }

    createInteractiveChart() {
        console.log('createInteractiveChart called');
        
        // Replace placeholder with canvas
        const chartContainer = document.querySelector('.chart-container');
        console.log('Chart container found:', chartContainer);
        
        if (!chartContainer) {
            console.error('Chart container not found!');
            return;
        }
        
        chartContainer.innerHTML = '<canvas id="carbonChart" width="400" height="200"></canvas>';
        
        // Wait a bit for DOM to update
        setTimeout(() => {
            const canvas = document.getElementById('carbonChart');
            console.log('Canvas element:', canvas);
            
            if (!canvas) {
                console.error('Canvas element not found!');
                return;
            }
            
            const ctx = canvas.getContext('2d');
            console.log('Canvas context:', ctx);
            
            this.createChartWithContext(ctx);
        }, 100);
    }

    createChartWithContext(ctx) {
        console.log('Creating chart with context...');
        
        // Prepare chart data
        const labels = this.chartData.map(d => d.date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric' 
        }));
        const co2Data = this.chartData.map(d => d.co2);
        
        console.log('Labels:', labels);
        console.log('CO2 Data:', co2Data);
        
        // Calculate average and target line
        const average = co2Data.reduce((sum, val) => sum + val, 0) / co2Data.length;
        const targetLine = Array(co2Data.length).fill(this.dailyTarget);
        
        console.log('Average:', average);
        console.log('Target line:', targetLine);
        
        try {
            this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Your CO₂ Emissions (kg)',
                        data: co2Data,
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        pointBackgroundColor: co2Data.map((val, index) => 
                            val > this.dailyTarget ? '#ef4444' : val > this.dailyTarget * 0.7 ? '#f59e0b' : '#10b981'
                        ),
                        pointBorderColor: '#ffffff',
                        pointBorderWidth: 2,
                        pointRadius: 6,
                        pointHoverRadius: 8,
                        pointHoverBackgroundColor: '#059669',
                        pointHoverBorderColor: '#ffffff',
                        pointHoverBorderWidth: 3
                    },
                    {
                        label: 'Daily Target (5 kg)',
                        data: targetLine,
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        borderWidth: 2,
                        borderDash: [5, 5],
                        fill: false,
                        pointRadius: 0,
                        pointHoverRadius: 0,
                        tension: 0
                    },
                    {
                        label: 'Your Average',
                        data: Array(co2Data.length).fill(average),
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        borderWidth: 2,
                        borderDash: [3, 3],
                        fill: false,
                        pointRadius: 0,
                        pointHoverRadius: 0,
                        tension: 0
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        labels: {
                            usePointStyle: true,
                            padding: 20,
                            font: {
                                size: 12,
                                family: 'Inter, sans-serif'
                            },
                            color: '#374151'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#ffffff',
                        bodyColor: '#ffffff',
                        borderColor: '#10b981',
                        borderWidth: 1,
                        cornerRadius: 8,
                        displayColors: true,
                        callbacks: {
                            title: function(context) {
                                const date = new Date(ecoTrack.chartData[context[0].dataIndex].date);
                                return date.toLocaleDateString('en-US', { 
                                    weekday: 'long',
                                    month: 'long', 
                                    day: 'numeric' 
                                });
                            },
                            label: function(context) {
                                if (context.datasetIndex === 0) {
                                    const value = context.parsed.y;
                                    const status = value > 5 ? '⚠️ Above target' : value > 3 ? '✅ Good' : '🌟 Excellent';
                                    return `${context.dataset.label}: ${value.toFixed(1)} kg ${status}`;
                                }
                                return `${context.dataset.label}: ${context.parsed.y.toFixed(1)} kg`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: Math.max(...co2Data, this.dailyTarget) * 1.2,
                        grid: {
                            color: 'rgba(0,0,0,0.1)',
                            drawBorder: false
                        },
                        ticks: {
                            color: '#6b7280',
                            font: {
                                size: 11,
                                family: 'Inter, sans-serif'
                            },
                            callback: function(value) {
                                return value + ' kg';
                            }
                        },
                        title: {
                            display: true,
                            text: 'CO₂ Emissions (kg)',
                            color: '#374151',
                            font: {
                                size: 12,
                                weight: 'bold',
                                family: 'Inter, sans-serif'
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: '#6b7280',
                            font: {
                                size: 11,
                                family: 'Inter, sans-serif'
                            }
                        },
                        title: {
                            display: true,
                            text: 'Your Activity History',
                            color: '#374151',
                            font: {
                                size: 12,
                                weight: 'bold',
                                family: 'Inter, sans-serif'
                            }
                        }
                    }
                },
                elements: {
                    point: {
                        hoverBackgroundColor: '#059669'
                    }
                },
                animation: {
                    duration: 2000,
                    easing: 'easeInOutQuart'
                }
            }
            });
            
            console.log('Chart created successfully:', this.chart);
        } catch (error) {
            console.error('Error creating chart:', error);
        }
    }

    testChartCreation() {
        console.log('Test chart creation called');
        this.chartData = [{
            date: new Date(),
            co2: 4.5,
            isToday: true,
            isFinal: false
        }];
        this.createInteractiveChart();
    }

    updateExistingChart() {
        if (!this.chart) {
            // If chart doesn't exist, create it
            this.createInteractiveChart();
            return;
        }

        // Update chart data
        const labels = this.chartData.map(d => d.date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric' 
        }));
        const co2Data = this.chartData.map(d => d.co2);
        const average = co2Data.reduce((sum, val) => sum + val, 0) / co2Data.length;
        const targetLine = Array(co2Data.length).fill(this.dailyTarget);

        // Update datasets
        this.chart.data.labels = labels;
        this.chart.data.datasets[0].data = co2Data;
        this.chart.data.datasets[0].pointBackgroundColor = co2Data.map((val, index) => 
            val > this.dailyTarget ? '#ef4444' : val > this.dailyTarget * 0.7 ? '#f59e0b' : '#10b981'
        );
        this.chart.data.datasets[1].data = targetLine;
        this.chart.data.datasets[2].data = Array(co2Data.length).fill(average);

        // Update scales
        this.chart.options.scales.y.max = Math.max(...co2Data, this.dailyTarget) * 1.2;

        // Animate the update
        this.chart.update('active');
    }

    async loadHistoricalData() {
        try {
            if (!window.db) {
                console.log('Firebase not initialized, using interactive chart');
                return;
            }

            const q = window.query(
                window.collection(window.db, 'dailyActivity'),
                window.orderBy('timestamp', 'desc'),
                window.limit(7)
            );
            
            const querySnapshot = await window.getDocs(q);
            const data = [];
            
            querySnapshot.forEach((doc) => {
                const docData = doc.data();
                data.push({
                    date: docData.timestamp.toDate(),
                    co2: docData.dailyCO2Kg || 0
                });
            });
            
            this.createChart(data.reverse());
            
        } catch (error) {
            console.error('Error loading historical data:', error);
        }
    }

    createChart(data) {
        const ctx = document.getElementById('carbonChart').getContext('2d');
        
        // Destroy existing chart
        if (this.chart) {
            this.chart.destroy();
        }
        
        // Prepare chart data
        const labels = data.map(d => d.date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric' 
        }));
        const co2Data = data.map(d => d.co2);
        
        // Calculate average and target line
        const average = co2Data.reduce((sum, val) => sum + val, 0) / co2Data.length;
        const targetLine = Array(co2Data.length).fill(this.dailyTarget);
        
        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Daily CO₂ (kg)',
                        data: co2Data,
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        pointBackgroundColor: '#10b981',
                        pointBorderColor: '#ffffff',
                        pointBorderWidth: 2,
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        pointHoverBackgroundColor: '#059669',
                        pointHoverBorderColor: '#ffffff',
                        pointHoverBorderWidth: 3
                    },
                    {
                        label: 'Daily Target (5 kg)',
                        data: targetLine,
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        borderWidth: 2,
                        borderDash: [5, 5],
                        fill: false,
                        pointRadius: 0,
                        pointHoverRadius: 0,
                        tension: 0
                    },
                    {
                        label: 'Average',
                        data: Array(co2Data.length).fill(average),
                        borderColor: '#f59e0b',
                        backgroundColor: 'rgba(245, 158, 11, 0.1)',
                        borderWidth: 2,
                        borderDash: [3, 3],
                        fill: false,
                        pointRadius: 0,
                        pointHoverRadius: 0,
                        tension: 0
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        labels: {
                            usePointStyle: true,
                            padding: 20,
                            font: {
                                size: 12,
                                family: 'Inter, sans-serif'
                            },
                            color: '#374151'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#ffffff',
                        bodyColor: '#ffffff',
                        borderColor: '#10b981',
                        borderWidth: 1,
                        cornerRadius: 8,
                        displayColors: true,
                        callbacks: {
                            title: function(context) {
                                const date = new Date(data[context[0].dataIndex].date);
                                return date.toLocaleDateString('en-US', { 
                                    weekday: 'long',
                                    month: 'long', 
                                    day: 'numeric' 
                                });
                            },
                            label: function(context) {
                                if (context.datasetIndex === 0) {
                                    const value = context.parsed.y;
                                    const status = value > 5 ? '⚠️ Above target' : value > 3 ? '✅ Good' : '🌟 Excellent';
                                    return `${context.dataset.label}: ${value.toFixed(1)} kg ${status}`;
                                }
                                return `${context.dataset.label}: ${context.parsed.y.toFixed(1)} kg`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: Math.max(...co2Data, this.dailyTarget) * 1.1,
                        grid: {
                            color: 'rgba(0,0,0,0.1)',
                            drawBorder: false
                        },
                        ticks: {
                            color: '#6b7280',
                            font: {
                                size: 11,
                                family: 'Inter, sans-serif'
                            },
                            callback: function(value) {
                                return value + ' kg';
                            }
                        },
                        title: {
                            display: true,
                            text: 'CO₂ Emissions (kg)',
                            color: '#374151',
                            font: {
                                size: 12,
                                weight: 'bold',
                                family: 'Inter, sans-serif'
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: '#6b7280',
                            font: {
                                size: 11,
                                family: 'Inter, sans-serif'
                            },
                            maxTicksLimit: 8
                        },
                        title: {
                            display: true,
                            text: 'Last 30 Days',
                            color: '#374151',
                            font: {
                                size: 12,
                                weight: 'bold',
                                family: 'Inter, sans-serif'
                            }
                        }
                    }
                },
                elements: {
                    point: {
                        hoverBackgroundColor: '#059669'
                    }
                },
                animation: {
                    duration: 2000,
                    easing: 'easeInOutQuart'
                }
            }
        });
    }

    createMockChart() {
        // Create comprehensive mock data for demo when Firebase is not configured
        const mockData = [
            { date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), co2: 6.8, label: 'Week 1' },
            { date: new Date(Date.now() - 29 * 24 * 60 * 60 * 1000), co2: 5.2, label: 'Week 1' },
            { date: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000), co2: 4.9, label: 'Week 1' },
            { date: new Date(Date.now() - 27 * 24 * 60 * 60 * 1000), co2: 7.1, label: 'Week 1' },
            { date: new Date(Date.now() - 26 * 24 * 60 * 60 * 1000), co2: 5.8, label: 'Week 1' },
            { date: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000), co2: 4.3, label: 'Week 1' },
            { date: new Date(Date.now() - 24 * 24 * 60 * 60 * 1000), co2: 3.9, label: 'Week 1' },
            
            { date: new Date(Date.now() - 23 * 24 * 60 * 60 * 1000), co2: 5.5, label: 'Week 2' },
            { date: new Date(Date.now() - 22 * 24 * 60 * 60 * 1000), co2: 4.7, label: 'Week 2' },
            { date: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000), co2: 6.2, label: 'Week 2' },
            { date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), co2: 5.9, label: 'Week 2' },
            { date: new Date(Date.now() - 19 * 24 * 60 * 60 * 1000), co2: 4.1, label: 'Week 2' },
            { date: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000), co2: 3.8, label: 'Week 2' },
            { date: new Date(Date.now() - 17 * 24 * 60 * 60 * 1000), co2: 4.6, label: 'Week 2' },
            
            { date: new Date(Date.now() - 16 * 24 * 60 * 60 * 1000), co2: 4.2, label: 'Week 3' },
            { date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), co2: 3.9, label: 'Week 3' },
            { date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), co2: 5.1, label: 'Week 3' },
            { date: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000), co2: 4.8, label: 'Week 3' },
            { date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000), co2: 3.7, label: 'Week 3' },
            { date: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000), co2: 4.4, label: 'Week 3' },
            { date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), co2: 3.6, label: 'Week 3' },
            
            { date: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000), co2: 4.0, label: 'Week 4' },
            { date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000), co2: 3.8, label: 'Week 4' },
            { date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), co2: 4.5, label: 'Week 4' },
            { date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000), co2: 4.2, label: 'Week 4' },
            { date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), co2: 3.8, label: 'Week 4' },
            { date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), co2: 5.1, label: 'Week 4' },
            { date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), co2: 4.7, label: 'Week 4' },
            { date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), co2: 3.9, label: 'Week 4' },
            { date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), co2: 4.5, label: 'Week 4' },
            { date: new Date(), co2: 0, label: 'Today' }
        ];
        
        this.createChart(mockData);
    }

    showSuccessAnimation() {
        const form = document.getElementById('activityForm');
        form.classList.add('success-animation');
        setTimeout(() => {
            form.classList.remove('success-animation');
        }, 600);
    }

    showError(message) {
        // Simple error display - could be enhanced with a proper notification system
        alert(message);
    }

    // ===== CHAT FUNCTIONALITY =====

    initializeChat() {
        const chatInput = document.getElementById('chatInput');
        const sendButton = document.getElementById('sendMessage');
        const quickActionButtons = document.querySelectorAll('.quick-action-btn');

        // Send message on button click
        sendButton.addEventListener('click', () => this.sendMessage());

        // Send message on Enter key
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Quick action buttons
        quickActionButtons.forEach(button => {
            button.addEventListener('click', () => {
                const message = button.getAttribute('data-message');
                chatInput.value = message;
                this.sendMessage();
            });
        });
    }

    sendMessage() {
        const chatInput = document.getElementById('chatInput');
        const message = chatInput.value.trim();

        if (!message) return;

        // Add user message to chat
        this.addUserMessage(message);
        
        // Clear input
        chatInput.value = '';

        // Show typing indicator
        this.showTypingIndicator();

        // Generate AI response after a short delay
        setTimeout(() => {
            this.hideTypingIndicator();
            const response = this.generateAIResponse(message);
            this.addAIMessage(response);
        }, 1000 + Math.random() * 1000); // Random delay between 1-2 seconds
    }

    addUserMessage(message) {
        const chatMessages = document.getElementById('chatMessages');
        const messageElement = this.createMessageElement('user', message);
        chatMessages.appendChild(messageElement);
        this.scrollToBottom();
        
        // Store in chat history
        this.chatHistory.push({ type: 'user', message, timestamp: new Date() });
    }

    addAIMessage(message) {
        const chatMessages = document.getElementById('chatMessages');
        const messageElement = this.createMessageElement('ai', message);
        chatMessages.appendChild(messageElement);
        this.scrollToBottom();
        
        // Store in chat history
        this.chatHistory.push({ type: 'ai', message, timestamp: new Date() });
    }

    createMessageElement(type, message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}-message`;

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = type === 'ai' ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>';

        const content = document.createElement('div');
        content.className = 'message-content';
        content.innerHTML = `<p>${message}</p>`;

        const time = document.createElement('div');
        time.className = 'message-time';
        time.textContent = new Date().toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });

        if (type === 'user') {
            messageDiv.appendChild(avatar);
            messageDiv.appendChild(content);
            content.appendChild(time);
        } else {
            messageDiv.appendChild(avatar);
            messageDiv.appendChild(content);
            content.appendChild(time);
        }

        return messageDiv;
    }

    showTypingIndicator() {
        const chatMessages = document.getElementById('chatMessages');
        const typingDiv = document.createElement('div');
        typingDiv.className = 'typing-indicator';
        typingDiv.id = 'typingIndicator';
        typingDiv.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="typing-dots">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        `;
        chatMessages.appendChild(typingDiv);
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    scrollToBottom() {
        const chatMessages = document.getElementById('chatMessages');
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    generateAIResponse(userMessage) {
        const message = userMessage.toLowerCase();
        const responses = [];

        // Context-aware responses based on current user data
        if (this.currentUserData) {
            const { carbonData, transportKm, electricityKWh, meals } = this.currentUserData;
            
            // Transport-related questions
            if (message.includes('transport') || message.includes('car') || message.includes('drive') || message.includes('commute')) {
                if (transportKm > 20) {
                    responses.push("I see you traveled quite a bit today! For your " + transportKm + " km journey, consider these options:");
                    responses.push("🚌 **Public Transport**: Could save you up to 70% on emissions");
                    responses.push("🚗 **Carpooling**: Share rides with colleagues or neighbors");
                    responses.push("🚴 **Cycling**: For distances under 10km, it's great exercise too!");
                    responses.push("💡 **Tip**: Plan your routes to combine multiple errands into one trip.");
                } else if (transportKm > 10) {
                    responses.push("Your " + transportKm + " km travel is moderate. Here are some eco-friendly alternatives:");
                    responses.push("🚶 **Walking**: For short trips under 2km");
                    responses.push("🚴 **Biking**: Perfect for 2-10km distances");
                    responses.push("🚌 **Bus/Train**: Check if public transport covers your route");
                } else {
                    responses.push("Great job on keeping your travel minimal! Your " + transportKm + " km is well below average.");
                }
            }

            // Energy-related questions
            if (message.includes('energy') || message.includes('electricity') || message.includes('power') || message.includes('electric')) {
                if (electricityKWh > 10) {
                    responses.push("Your energy usage of " + electricityKWh + " kWh is quite high. Here's how to reduce it:");
                    responses.push("💡 **LED Bulbs**: Switch to LED lighting (saves 80% energy)");
                    responses.push("🔌 **Unplug Devices**: Turn off standby mode on electronics");
                    responses.push("🌡️ **Thermostat**: Lower heating by 1°C saves 10% energy");
                    responses.push("🧊 **Appliances**: Use energy-efficient appliances and wash clothes in cold water");
                } else if (electricityKWh > 5) {
                    responses.push("Your " + electricityKWh + " kWh usage is moderate. Small changes can make a big difference:");
                    responses.push("⏰ **Smart Timers**: Use timers for lights and devices");
                    responses.push("🪟 **Insulation**: Check windows and doors for drafts");
                    responses.push("🌞 **Natural Light**: Open curtains during the day");
                } else {
                    responses.push("Excellent! Your " + electricityKWh + " kWh energy usage is very efficient. Keep it up!");
                }
            }

            // Diet-related questions
            if (message.includes('diet') || message.includes('food') || message.includes('meal') || message.includes('eat')) {
                if (meals === 'heavy-meat') {
                    responses.push("I notice you had heavy meat meals today. Here are some planet-friendly alternatives:");
                    responses.push("🌱 **Meatless Monday**: Try one vegetarian day per week");
                    responses.push("🥗 **Plant Proteins**: Beans, lentils, and tofu are great alternatives");
                    responses.push("🐟 **Fish**: If you eat meat, fish has lower emissions than beef");
                    responses.push("📊 **Impact**: A vegetarian meal can reduce your food emissions by 50%!");
                } else if (meals === 'mixed') {
                    responses.push("Your mixed diet is a good start! Here are ways to make it even more sustainable:");
                    responses.push("🥬 **More Veggies**: Increase plant-based portions");
                    responses.push("🌾 **Whole Grains**: Choose quinoa, brown rice, and oats");
                    responses.push("🥜 **Nuts & Seeds**: Great protein sources with low emissions");
                } else {
                    responses.push("Fantastic! Your vegetarian choice today is helping the planet significantly. 🌱");
                }
            }
        }

        // General carbon footprint questions
        if (message.includes('carbon') || message.includes('footprint') || message.includes('emission') || message.includes('co2')) {
            if (this.currentUserData) {
                const total = this.currentUserData.carbonData.total;
                responses.push(`Your current daily footprint is ${total.toFixed(1)} kg CO₂.`);
                
                if (total > this.dailyTarget) {
                    responses.push("This is above the recommended 5 kg daily target. Focus on:");
                    responses.push("1. **Transport**: Biggest impact area - try alternatives");
                    responses.push("2. **Energy**: Reduce home electricity usage");
                    responses.push("3. **Diet**: More plant-based meals");
                } else {
                    responses.push("You're doing great! You're below the 5 kg target. Keep up these eco-friendly habits!");
                }
            } else {
                responses.push("I'd love to help with your carbon footprint! First, please enter your daily activities in the form above so I can give you personalized advice.");
            }
        }

        // General tips and advice
        if (message.includes('tip') || message.includes('help') || message.includes('advice') || message.includes('suggestion')) {
            responses.push("Here are my top eco-friendly tips:");
            responses.push("🌱 **Start Small**: Choose one area to focus on first");
            responses.push("📱 **Track Progress**: Monitor your daily habits");
            responses.push("👥 **Share**: Encourage friends and family to join you");
            responses.push("🎯 **Set Goals**: Aim for gradual improvements");
            responses.push("💚 **Celebrate**: Every small change makes a difference!");
        }

        // Greeting responses
        if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
            responses.push("Hello! I'm your Eco AI Assistant. I'm here to help you reduce your carbon footprint and live more sustainably. What would you like to know?");
        }

        // Thank you responses
        if (message.includes('thank') || message.includes('thanks')) {
            responses.push("You're very welcome! I'm here whenever you need eco-friendly advice. Remember, every small step towards sustainability counts! 🌍");
        }

        // Default responses if no specific match
        if (responses.length === 0) {
            const defaultResponses = [
                "That's a great question! I'd be happy to help you with eco-friendly advice. Could you be more specific about what area you'd like to improve?",
                "I'm here to help you reduce your carbon footprint! Try asking about transport, energy, diet, or general sustainability tips.",
                "Let me help you with that! I can provide personalized advice once you share your daily activities in the form above.",
                "Great question! I specialize in carbon footprint reduction. What specific area would you like to focus on - transport, energy, or diet?"
            ];
            responses.push(defaultResponses[Math.floor(Math.random() * defaultResponses.length)]);
        }

        return responses.join('\n\n');
    }

    // ===== SATELLITE ANALYSIS FUNCTIONALITY =====

    initializeSatelliteAnalysis() {
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('satelliteImageInput');
        const analyzeBtn = document.getElementById('analyzeImage');
        const clearBtn = document.getElementById('clearAnalysis');

        // File input change handler
        fileInput.addEventListener('change', (e) => this.handleFileSelect(e));

        // Drag and drop handlers
        uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        uploadArea.addEventListener('drop', (e) => this.handleDrop(e));

        // Click to upload
        uploadArea.addEventListener('click', () => fileInput.click());

        // Analysis button
        analyzeBtn.addEventListener('click', () => this.analyzeSatelliteImage());

        // Clear button
        clearBtn.addEventListener('click', () => this.clearAnalysis());

        // Check server status on initialization
        this.updateServerStatus();
    }

    async updateServerStatus() {
        const indicator = document.getElementById('serverStatusIndicator');
        const text = document.getElementById('serverStatusText');
        
        if (!indicator || !text) return;
        
        const isOnline = await this.checkServerStatus();
        
        if (isOnline) {
            indicator.className = 'status-indicator online';
            text.textContent = 'Server Online';
        } else {
            indicator.className = 'status-indicator offline';
            text.textContent = 'Server Offline';
        }
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (file) {
            this.processSelectedFile(file);
        }
    }

    handleDragOver(event) {
        event.preventDefault();
        event.currentTarget.classList.add('dragover');
    }

    handleDragLeave(event) {
        event.currentTarget.classList.remove('dragover');
    }

    handleDrop(event) {
        event.preventDefault();
        event.currentTarget.classList.remove('dragover');
        
        const files = event.dataTransfer.files;
        if (files.length > 0) {
            this.processSelectedFile(files[0]);
        }
    }

    processSelectedFile(file) {
        // Validate file type
        if (!file.type.startsWith('image/')) {
            this.showError('Please select a valid image file.');
            return;
        }

        // Validate file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
            this.showError('File size must be less than 10MB.');
            return;
        }

        // Store the file for analysis
        this.selectedImageFile = file;

        // Update UI
        this.updateUploadArea(file);
        document.getElementById('analyzeImage').style.display = 'inline-flex';
        document.getElementById('clearAnalysis').style.display = 'inline-flex';
    }

    updateUploadArea(file) {
        const uploadArea = document.getElementById('uploadArea');
        const uploadContent = uploadArea.querySelector('.upload-content');
        
        uploadContent.innerHTML = `
            <i class="fas fa-check-circle" style="color: #10b981;"></i>
            <h4>Image Selected</h4>
            <p>${file.name} (${(file.size / 1024 / 1024).toFixed(1)} MB)</p>
            <button class="btn-secondary" onclick="document.getElementById('satelliteImageInput').click()">
                <i class="fas fa-edit"></i> Change File
            </button>
        `;
    }

    async checkServerStatus() {
        try {
            const response = await fetch('http://127.0.0.1:5000/', {
                method: 'GET',
                timeout: 5000
            });
            return response.status !== undefined;
        } catch (error) {
            console.log('Server status check failed:', error);
            return false;
        }
    }

    async analyzeSatelliteImage() {
        if (!this.selectedImageFile) {
            this.showError('Please select an image first.');
            return;
        }

        const analyzeBtn = document.getElementById('analyzeImage');
        const analysisContainer = document.querySelector('.analysis-container');
        
        // Check server status first
        const serverOnline = await this.checkServerStatus();
        if (!serverOnline) {
            this.showError('Cannot connect to the analysis server. Please make sure the Flask server is running on http://127.0.0.1:5000');
            return;
        }
        
        // Show loading state
        analyzeBtn.disabled = true;
        analyzeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';
        analysisContainer.classList.add('analysis-loading');

        try {
            // Create FormData for file upload
            const formData = new FormData();
            formData.append('file', this.selectedImageFile);

            // Send to Flask backend
            const response = await fetch('http://127.0.0.1:5000/sustainability-analysis', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            
            // Display results
            this.displayAnalysisResults(result);

        } catch (error) {
            console.error('Analysis error:', error);
            
            // Check if it's a connection error
            if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
                this.showError('Cannot connect to the analysis server. Please make sure the Flask server is running on http://127.0.0.1:5000');
            } else if (error.message.includes('HTTP error')) {
                this.showError('Server error occurred. Please try again or check if the Flask server is running properly.');
            } else {
                this.showError('Analysis failed: ' + error.message);
            }
        } finally {
            // Remove loading state
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = '<i class="fas fa-search"></i> Analyze Image';
            analysisContainer.classList.remove('analysis-loading');
        }
    }

    displayAnalysisResults(result) {
        // Show results section
        document.getElementById('analysisResults').style.display = 'block';

        // Update basic results
        document.getElementById('landUseType').textContent = result.land_use_classification.predicted_class;
        document.getElementById('sustainabilityScore').textContent = `${result.sustainability_metrics.overall_score}/100`;
        document.getElementById('sustainabilityGrade').textContent = result.sustainability_metrics.grade;
        
        // Update carbon impact
        const carbonData = result.carbon_footprint;
        const impactText = carbonData.impact_type === 'sequestration' 
            ? `-${Math.abs(carbonData.total_carbon_impact_per_year).toFixed(2)} tons CO₂/year (sequestration)`
            : `${carbonData.total_carbon_impact_per_year.toFixed(2)} tons CO₂/year (emission)`;
        document.getElementById('carbonImpact').textContent = impactText;

        // Update environmental factors
        this.displayEnvironmentalFactors(result.sustainability_metrics.environmental_factors);

        // Update recommendations
        this.displayRecommendations(result.recommendations);

        // Add AI message about the analysis
        this.addAIMessage(`I've analyzed your satellite image! The area appears to be ${result.land_use_classification.predicted_class} with a sustainability score of ${result.sustainability_metrics.overall_score}/100 (Grade: ${result.sustainability_metrics.grade}). ${result.improvement_potential}`);
    }

    displayEnvironmentalFactors(factors) {
        const factorsContainer = document.getElementById('environmentalFactors');
        factorsContainer.innerHTML = '';

        const factorLabels = {
            'carbon_sequestration': 'Carbon Sequestration',
            'biodiversity': 'Biodiversity',
            'water_quality': 'Water Quality',
            'air_quality': 'Air Quality',
            'soil_health': 'Soil Health'
        };

        Object.entries(factors).forEach(([key, value]) => {
            const factorDiv = document.createElement('div');
            factorDiv.className = 'factor-item';
            factorDiv.innerHTML = `
                <div class="factor-label">${factorLabels[key] || key}</div>
                <div class="factor-score">${value}</div>
            `;
            factorsContainer.appendChild(factorDiv);
        });
    }

    displayRecommendations(recommendations) {
        const recommendationsContainer = document.getElementById('recommendationsList');
        recommendationsContainer.innerHTML = '';

        recommendations.forEach(recommendation => {
            const recDiv = document.createElement('div');
            recDiv.className = 'recommendation-item';
            recDiv.innerHTML = `
                <i class="fas fa-lightbulb"></i>
                <span>${recommendation}</span>
            `;
            recommendationsContainer.appendChild(recDiv);
        });
    }

    clearAnalysis() {
        // Reset file input
        document.getElementById('satelliteImageInput').value = '';
        this.selectedImageFile = null;

        // Reset upload area
        const uploadArea = document.getElementById('uploadArea');
        const uploadContent = uploadArea.querySelector('.upload-content');
        uploadContent.innerHTML = `
            <i class="fas fa-cloud-upload-alt"></i>
            <h4>Upload Satellite Image</h4>
            <p>Drop your satellite image here or click to browse</p>
            <input type="file" id="satelliteImageInput" accept="image/*" style="display: none;">
            <button class="btn-secondary" onclick="document.getElementById('satelliteImageInput').click()">
                <i class="fas fa-folder-open"></i> Choose File
            </button>
        `;

        // Hide results and buttons
        document.getElementById('analysisResults').style.display = 'none';
        document.getElementById('analyzeImage').style.display = 'none';
        document.getElementById('clearAnalysis').style.display = 'none';
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.ecoTrack = new EcoTrack();
});