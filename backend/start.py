#!/usr/bin/env python3
"""
Startup script for Chatty backend.
This script handles database initialization and starts the FastAPI server.
"""

import subprocess, sys
from pathlib import Path

def run_command(command, description):
    """Run a command and handle errors."""
    print(f"Running: {description}")
    try:
        result = subprocess.run(command, shell=True, check=True, capture_output=True, text=True)
        if result.stdout:
            print(result.stdout)
        return True
    except subprocess.CalledProcessError as e:
        print(f"Error: {e}")
        if e.stderr:
            print(f"Error output: {e.stderr}")
        return False

def main():
    """Main startup function."""
    print("🚀 Starting Chatty Backend...")
    
    # Check if .env file exists
    if not Path(".env").exists():
        print("⚠️  .env file not found. Please copy .env.example to .env and configure it.")
        return False
    
    # Create uploads directory
    Path("uploads").mkdir(exist_ok=True)
    print("📁 Created uploads directory")
    
    # Start the server
    print("🌟 Starting FastAPI server...")
    print("📍 Server will be available at: http://localhost:8000")
    print("📚 API docs will be available at: http://localhost:8000/docs")
    
    try:
        subprocess.run([sys.executable, "main.py"], check=True)
    except KeyboardInterrupt:
        print("\n👋 Server stopped by user")
    except Exception as e:
        print(f"❌ Error starting server: {e}")
        return False
    
    return True

if __name__ == "__main__":
    success = main()
    if not success:
        sys.exit(1)
