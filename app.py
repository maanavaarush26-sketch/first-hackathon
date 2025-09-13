from flask import Flask, request, jsonify
from tensorflow.keras.models import load_model
import numpy as np
from PIL import Image
import io
from flask_cors import CORS # Needed for local development

app = Flask(__name__)
CORS(app) # Enable CORS for all routes

# Load the trained model when the server starts
MODEL_PATH = 'model.h5'

# Try to load the complete model first, if that fails, rebuild it
try:
    # Try loading the complete model
    model = load_model(MODEL_PATH)
    print("Successfully loaded complete model from model.h5")
except Exception as e:
    print(f"Could not load complete model, rebuilding architecture. Error: {e}")
    from tensorflow.keras.models import Sequential
    from tensorflow.keras.layers import Dense, GlobalAveragePooling2D
    from tensorflow.keras.applications import ResNet50

    # Rebuild the exact same model architecture used for training
    base_model = ResNet50(weights=None, include_top=False, input_shape=(64, 64, 3))
    base_model.trainable = False # It doesn't need to be trainable for inference

    model = Sequential([
        base_model,
        GlobalAveragePooling2D(),
        Dense(10, activation='softmax', dtype='float32')
    ])

    # Now, load only the learned weights into the new model
    model.load_weights(MODEL_PATH)

    # You must compile the model again after loading the weights
    model.compile(
        optimizer='adam',
        loss='sparse_categorical_crossentropy',
        metrics=['accuracy']
    )
    print("Successfully rebuilt and loaded model from model.h5")

# Define the list of your 10 class names
class_names = ['AnnualCrop', 'Forest', 'HerbaceousVegetation', 'Highway', 'Industrial', 'Pasture', 'PermanentCrop', 'Residential', 'River', 'SeaLake']

# Define sustainability scores for each land use type (0-100 scale)
# Higher scores indicate more sustainable land use
sustainability_scores = {
    'Forest': 95,                    # Highest sustainability - carbon sequestration, biodiversity
    'River': 90,                     # Water ecosystems, natural habitat
    'SeaLake': 85,                   # Aquatic ecosystems, natural water bodies
    'HerbaceousVegetation': 80,      # Natural vegetation, good for biodiversity
    'Pasture': 65,                   # Moderate - can be sustainable if managed well
    'PermanentCrop': 60,             # Moderate - perennial crops are better than annual
    'AnnualCrop': 45,                # Lower - intensive agriculture, soil degradation
    'Residential': 35,               # Low - urban development, heat islands
    'Highway': 20,                   # Very low - infrastructure, pollution
    'Industrial': 10                 # Lowest - heavy pollution, resource consumption
}

# Define environmental impact factors for detailed analysis
environmental_factors = {
    'Forest': {
        'carbon_sequestration': 95,
        'biodiversity': 90,
        'water_quality': 85,
        'air_quality': 90,
        'soil_health': 85
    },
    'River': {
        'carbon_sequestration': 70,
        'biodiversity': 95,
        'water_quality': 80,
        'air_quality': 75,
        'soil_health': 70
    },
    'SeaLake': {
        'carbon_sequestration': 75,
        'biodiversity': 90,
        'water_quality': 85,
        'air_quality': 80,
        'soil_health': 60
    },
    'HerbaceousVegetation': {
        'carbon_sequestration': 80,
        'biodiversity': 85,
        'water_quality': 75,
        'air_quality': 80,
        'soil_health': 80
    },
    'Pasture': {
        'carbon_sequestration': 60,
        'biodiversity': 70,
        'water_quality': 65,
        'air_quality': 70,
        'soil_health': 75
    },
    'PermanentCrop': {
        'carbon_sequestration': 55,
        'biodiversity': 60,
        'water_quality': 60,
        'air_quality': 65,
        'soil_health': 70
    },
    'AnnualCrop': {
        'carbon_sequestration': 40,
        'biodiversity': 45,
        'water_quality': 50,
        'air_quality': 55,
        'soil_health': 45
    },
    'Residential': {
        'carbon_sequestration': 20,
        'biodiversity': 25,
        'water_quality': 40,
        'air_quality': 30,
        'soil_health': 35
    },
    'Highway': {
        'carbon_sequestration': 10,
        'biodiversity': 15,
        'water_quality': 30,
        'air_quality': 20,
        'soil_health': 25
    },
    'Industrial': {
        'carbon_sequestration': 5,
        'biodiversity': 10,
        'water_quality': 20,
        'air_quality': 15,
        'soil_health': 20
    }
}

def generate_sustainability_recommendations(land_use_type, sustainability_score):
    """Generate sustainability recommendations based on land use type and score"""
    recommendations = []
    
    if sustainability_score >= 80:
        recommendations.append("Excellent sustainability! This area contributes positively to environmental health.")
        recommendations.append("Consider maintaining current practices and protecting this area from development.")
    elif sustainability_score >= 60:
        recommendations.append("Good sustainability practices. Room for improvement in environmental impact.")
        recommendations.append("Consider implementing sustainable management practices.")
    elif sustainability_score >= 40:
        recommendations.append("Moderate sustainability. Significant improvements needed.")
        recommendations.append("Focus on reducing environmental impact and increasing biodiversity.")
    else:
        recommendations.append("Low sustainability. Immediate action required to improve environmental impact.")
        recommendations.append("Consider implementing green infrastructure and sustainable practices.")
    
    # Specific recommendations based on land use type
    if land_use_type == 'Forest':
        recommendations.append("Maintain forest cover and prevent deforestation.")
        recommendations.append("Consider reforestation programs for degraded areas.")
    elif land_use_type in ['AnnualCrop', 'PermanentCrop']:
        recommendations.append("Implement sustainable agriculture practices (crop rotation, organic farming).")
        recommendations.append("Consider agroforestry to increase biodiversity.")
    elif land_use_type == 'Residential':
        recommendations.append("Implement green building practices and urban green spaces.")
        recommendations.append("Consider rooftop gardens and community gardens.")
    elif land_use_type == 'Industrial':
        recommendations.append("Implement pollution control measures and green technology.")
        recommendations.append("Consider renewable energy sources and waste reduction programs.")
    elif land_use_type == 'Highway':
        recommendations.append("Implement green infrastructure along roadways.")
        recommendations.append("Consider wildlife corridors and noise reduction measures.")
    
    return recommendations

def calculate_area_sustainability_metrics(image_array, predictions):
    """Calculate sustainability metrics for different areas of the image"""
    # This is a simplified version - in practice, you might want to segment the image
    # and analyze different regions separately
    
    # Calculate weighted average sustainability score
    total_score = 0
    total_weight = 0
    
    for i, pred in enumerate(predictions[0]):
        class_name = class_names[i]
        score = sustainability_scores.get(class_name, 0)
        weight = pred
        total_score += score * weight
        total_weight += weight
    
    if total_weight > 0:
        weighted_sustainability = total_score / total_weight
    else:
        weighted_sustainability = 0
    
    return {
        'weighted_sustainability_score': float(weighted_sustainability), # Explicitly cast to float
        'dominant_land_use': class_names[np.argmax(predictions[0])],
        'land_use_distribution': {class_names[i]: float(predictions[0][i]) for i in range(len(class_names))} # Explicitly cast to float
    }

# Define the prediction endpoint
@app.route('/predict', methods=['POST'])
def predict():
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    try:
        # Read the image file from the request
        image_bytes = file.read()
        image = Image.open(io.BytesIO(image_bytes))

        # IMPORTANT: Convert to RGB to ensure 3 channels for the model
        if image.mode != 'RGB':
            image = image.convert('RGB')

        # Preprocess the image to match the model's input
        image = image.resize((64, 64))
        image = np.array(image) / 255.0  # Normalize
        image = np.expand_dims(image, axis=0) # Add batch dimension

        # Make a prediction
        prediction = model.predict(image)
        predicted_class_index = np.argmax(prediction, axis=1)[0]
        predicted_class_name = class_names[predicted_class_index]
        confidence = float(prediction[0][predicted_class_index])
        
        # Calculate sustainability score
        sustainability_score = sustainability_scores.get(predicted_class_name, 0)
        environmental_analysis = environmental_factors.get(predicted_class_name, {})
        
        # Generate sustainability recommendations
        recommendations = generate_sustainability_recommendations(predicted_class_name, sustainability_score)
        
        return jsonify({
            'prediction': predicted_class_name,
            'confidence': confidence,
            'sustainability_score': sustainability_score,
            'environmental_analysis': environmental_analysis,
            'recommendations': recommendations
        })

    except Exception as e:
        print(f"Error during prediction: {e}")
        return jsonify({'error': str(e)}), 500

# Define the sustainability analysis endpoint
@app.route('/sustainability-analysis', methods=['POST'])
def sustainability_analysis():
    """Detailed sustainability analysis endpoint with area-based metrics"""
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    try:
        # Read the image file from the request
        image_bytes = file.read()
        image = Image.open(io.BytesIO(image_bytes))
        
        # IMPORTANT: Convert to RGB to ensure 3 channels for the model
        if image.mode != 'RGB':
            image = image.convert('RGB')
            
        original_size = image.size

        # Preprocess the image to match the model's input
        image_resized = image.resize((64, 64))
        image_array = np.array(image_resized) / 255.0  # Normalize
        image_batch = np.expand_dims(image_array, axis=0) # Add batch dimension

        # Make a prediction
        prediction = model.predict(image_batch)
        predicted_class_index = np.argmax(prediction, axis=1)[0]
        predicted_class_name = class_names[predicted_class_index]
        confidence = float(prediction[0][predicted_class_index])
        
        # Calculate detailed sustainability metrics
        sustainability_score = sustainability_scores.get(predicted_class_name, 0)
        environmental_analysis = environmental_factors.get(predicted_class_name, {})
        area_metrics = calculate_area_sustainability_metrics(image_array, prediction)
        
        # Generate comprehensive recommendations
        recommendations = generate_sustainability_recommendations(predicted_class_name, sustainability_score)
        
        # Calculate carbon footprint estimate (simplified)
        carbon_footprint_estimate = calculate_carbon_footprint_estimate(predicted_class_name, original_size)
        
        # Generate sustainability grade
        sustainability_grade = get_sustainability_grade(sustainability_score)
        
        return jsonify({
            'land_use_classification': {
                'predicted_class': predicted_class_name,
                'confidence': confidence,
                'all_predictions': {class_names[i]: float(prediction[0][i]) for i in range(len(class_names))}
            },
            'sustainability_metrics': {
                'overall_score': sustainability_score,
                'grade': sustainability_grade,
                'weighted_score': area_metrics['weighted_sustainability_score'],
                'environmental_factors': environmental_analysis
            },
            'area_analysis': {
                'image_dimensions': original_size,
                'land_use_distribution': area_metrics['land_use_distribution'],
                'dominant_land_use': area_metrics['dominant_land_use']
            },
            'carbon_footprint': carbon_footprint_estimate,
            'recommendations': recommendations,
            'improvement_potential': calculate_improvement_potential(predicted_class_name, sustainability_score)
        })

    except Exception as e:
        print(f"Error during sustainability analysis: {e}")
        return jsonify({'error': str(e)}), 500

def calculate_carbon_footprint_estimate(land_use_type, image_size):
    """Calculate estimated carbon footprint based on land use and area"""
    # Simplified carbon footprint estimates (tons CO2 per hectare per year)
    carbon_factors = {
        'Forest': -2.5,  # Negative = carbon sequestration
        'River': -0.5,
        'SeaLake': -0.3,
        'HerbaceousVegetation': -1.0,
        'Pasture': 0.2,
        'PermanentCrop': 0.8,
        'AnnualCrop': 1.5,
        'Residential': 3.0,
        'Highway': 2.0,
        'Industrial': 5.0
    }
    
    # Estimate area (assuming satellite image scale - this is simplified)
    # In practice, you'd need actual geographic coordinates and scale
    estimated_area_hectares = (image_size[0] * image_size[1]) / 1000000  # Rough estimate
    
    carbon_per_hectare = carbon_factors.get(land_use_type, 0)
    total_carbon = carbon_per_hectare * estimated_area_hectares
    
    return {
        'carbon_per_hectare_per_year': float(carbon_per_hectare), # Explicitly cast to float
        'estimated_area_hectares': float(estimated_area_hectares), # Explicitly cast to float
        'total_carbon_impact_per_year': float(total_carbon), # Explicitly cast to float
        'impact_type': 'sequestration' if total_carbon < 0 else 'emission'
    }

def get_sustainability_grade(score):
    """Convert sustainability score to letter grade"""
    if score >= 90:
        return 'A+'
    elif score >= 80:
        return 'A'
    elif score >= 70:
        return 'B+'
    elif score >= 60:
        return 'B'
    elif score >= 50:
        return 'C+'
    elif score >= 40:
        return 'C'
    elif score >= 30:
        return 'D+'
    elif score >= 20:
        return 'D'
    else:
        return 'F'

def calculate_improvement_potential(land_use_type, current_score):
    """Calculate potential for sustainability improvement"""
    max_possible_score = max(sustainability_scores.values())
    improvement_potential = max_possible_score - current_score
    
    if improvement_potential <= 10:
        return "Limited improvement potential - already highly sustainable"
    elif improvement_potential <= 30:
        return "Moderate improvement potential - some sustainable practices can be implemented"
    elif improvement_potential <= 50:
        return "High improvement potential - significant sustainable practices can be implemented"
    else:
        return "Very high improvement potential - major sustainable transformation possible"

if __name__ == '__main__':
    # Make sure you have the required libraries installed:
    # pip install Flask tensorflow scikit-learn numpy Pillow flask-cors
    app.run(debug=True)
