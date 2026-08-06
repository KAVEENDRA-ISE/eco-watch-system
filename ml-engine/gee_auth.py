import os
import ee
from dotenv import load_dotenv

# 1. Load the .env file from the root directory
# Since this script is inside 'ml-engine', we look one folder up for '.env'
load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))

def authenticate_gee():
    print("Starting Earth Engine Authentication...")
    
    # 2. Trigger the browser login
    # You only need to do this once. After successful login, 
    # you can comment this next line out.
    ee.Authenticate()

    # 3. Get the project ID from your .env file
    project_id = os.getenv('GEE_PROJECT_ID')

    if not project_id:
        print("❌ Error: GEE_PROJECT_ID not found in .env file.")
        print("Ensure your .env file contains: GEE_PROJECT_ID=algae-bloom-final")
        return

    try:
        # 4. Initialize using the ID from your .env
        ee.Initialize(project=project_id) 
        print(f"✅ Success! Earth Engine Initialized.")
        print(f"📡 Connected to project: {project_id}")
    except Exception as e:
        print("❌ Initialization failed. Please check your permissions or Project ID.")
        print(f"Error Details: {e}")

if __name__ == "__main__":
    authenticate_gee()