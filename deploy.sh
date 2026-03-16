#!/bin/bash

# FocusFlow Deployment Script
echo "🚀 Deploying FocusFlow to Netlify Drop..."

# Create a clean deployment folder
mkdir -p deploy
cp index.html styles.css script.js manifest.json README.md deploy/

# Create deployment zip
cd deploy
zip -r ../focusflow-deploy.zip .
cd ..
rm -rf deploy

echo "✅ Deployment package created: focusflow-deploy.zip"
echo "📋 Next steps:"
echo "1. Go to https://app.netlify.com/drop"
echo "2. Drag and drop focusflow-deploy.zip"
echo "3. Get your live URL and update it in the HTML meta tags"
