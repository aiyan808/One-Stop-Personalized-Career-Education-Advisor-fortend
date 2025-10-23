# Environment Setup Guide

## Required Environment Variables

Create a `.env` file in the `project/` directory with the following variables:

```env
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_url_here
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here

# Backend API Configuration
VITE_API_URL=http://localhost:5000/api

# Development Configuration
VITE_APP_ENV=development
```

## Backend Environment Variables

Create a `.env` file in the `eduguide_backend/` directory with:

```env
# Supabase Configuration
SUPABASE_URL=your_supabase_url_here
SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Server Configuration
PORT=5000
NODE_ENV=development
```

## Setup Instructions

1. **Frontend Setup:**
   ```bash
   cd project
   npm install
   # Create .env file with the variables above
   npm run dev
   ```

2. **Backend Setup:**
   ```bash
   cd eduguide_backend
   npm install
   # Create .env file with the variables above
   npm run dev
   ```

3. **Start Both Services:**
   - Backend: `http://localhost:5000`
   - Frontend: `http://localhost:5173` (or the port shown in terminal)

## API Integration Status

✅ **Completed:**
- API service files created
- TypeScript interfaces defined
- Error handling implemented
- Analytics tracking ready
- Newsletter subscription ready

🔄 **Next Steps:**
- Update components to use backend APIs
- Test API integration
- Configure environment variables
