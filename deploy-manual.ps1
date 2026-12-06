# Manual Deployment Script for E-Commerce Application
# Run this script after configuring AWS CLI

$ErrorActionPreference = "Stop"

Write-Host "🚀 Starting Manual Deployment..." -ForegroundColor Cyan

# Configuration
$AWS_REGION = "ap-south-1"
$ECR_REPOSITORY_BACKEND = "ecommerce-backend"
$ECR_REPOSITORY_FRONTEND = "ecommerce-frontend"
$AWS_ACCOUNT_ID = "835597620569"

# Step 1: Login to AWS ECR
Write-Host "`n📦 Logging into AWS ECR..." -ForegroundColor Yellow
aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin "$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com"

# Step 2: Build Backend Image
Write-Host "`n🔨 Building Backend Docker Image..." -ForegroundColor Yellow
Set-Location backend
docker build -t "$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY_BACKEND:latest" .
Set-Location ..

# Step 3: Build Frontend Image
Write-Host "`n🔨 Building Frontend Docker Image..." -ForegroundColor Yellow
Set-Location frontend
docker build --build-arg VITE_API_URL=http://ecommerce-backend-alb-579415662.ap-south-1.elb.amazonaws.com -t "$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY_FRONTEND:latest" .
Set-Location ..

# Step 4: Push Backend Image
Write-Host "`n⬆️  Pushing Backend Image to ECR..." -ForegroundColor Yellow
docker push "$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY_BACKEND:latest"

# Step 5: Push Frontend Image
Write-Host "`n⬆️  Pushing Frontend Image to ECR..." -ForegroundColor Yellow
docker push "$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY_FRONTEND:latest"

# Step 6: Update ECS Services
Write-Host "`n🔄 Updating ECS Services..." -ForegroundColor Yellow
aws ecs update-service --cluster ecommerce-cluster --service ecommerce-backend-task-service-zml2q6me --force-new-deployment --region $AWS_REGION
aws ecs update-service --cluster ecommerce-cluster --service ecommerce-frontend-task-service-wolq9505 --force-new-deployment --region $AWS_REGION

Write-Host "`n✅ Deployment Complete!" -ForegroundColor Green
Write-Host "⏳ Wait 5-10 minutes for services to stabilize." -ForegroundColor Cyan
