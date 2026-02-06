#!/bin/bash

echo "🚀 TIGVELI SECURE DASHBOARD SETUP"
echo "=================================="
echo

# Check if we're in the backend directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the backend directory"
    echo "Usage: cd backend && ./setup.sh"
    exit 1
fi

echo "✅ Setting up Tigveli Secure Dashboard System"
echo

# Step 1: Install dependencies
echo "📦 Installing Node.js dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi
echo "✅ Dependencies installed successfully"
echo

# Step 2: Create .env file
if [ ! -f ".env" ]; then
    echo "⚙️  Creating environment configuration..."
    cp .env.template .env
    echo "✅ .env file created from template"
    echo
    
    echo "🔑 NEXT STEPS:"
    echo "1. Get your Airtable API key from: https://airtable.com/account"
    echo "2. Edit the .env file and add your API key:"
    echo "   AIRTABLE_API_KEY=your_actual_api_key_here"
    echo "3. Generate a secure session secret (32+ characters)"
    echo
    echo "📝 Your Airtable is already configured:"
    echo "   ✅ Base ID: appPjrGLph0617HyE"
    echo "   ✅ Creditors Table: tblvNnGhCIC9EeXoL" 
    echo "   ✅ Users Table: tblesgk0BPNJ4Cht6"
    echo "   ✅ Debtors Table: tblklnfcxjnIkEuiX"
    echo
else
    echo "✅ .env file already exists"
fi

# Step 3: Check if API key is configured
if grep -q "YOUR_AIRTABLE_API_KEY_HERE" .env 2>/dev/null; then
    echo "⚠️  WARNING: Please configure your Airtable API key in .env file"
    echo "   Edit AIRTABLE_API_KEY=YOUR_AIRTABLE_API_KEY_HERE"
    echo
fi

echo "🎯 SETUP COMPLETE!"
echo
echo "📋 TO START THE SERVER:"
echo "   npm start                    # Production mode"
echo "   npm run dev                  # Development mode"
echo
echo "🔗 YOUR AIRTABLE TABLES:"
echo "   Creditors: https://airtable.com/appPjrGLph0617HyE/tblvNnGhCIC9EeXoL/viw9BlhMZD7AUKcE0?blocks=hide"
echo "   Users:     https://airtable.com/appPjrGLph0617HyE/tblesgk0BPNJ4Cht6/viwoj8f3tXXEQnLxx?blocks=hide"  
echo "   Debtors:   https://airtable.com/appPjrGLph0617HyE/tblklnfcxjnIkEuiX/viwPl1AC4YOI1ULJ4?blocks=hide"
echo
echo "📚 Documentation: See README.md for detailed setup instructions"
echo