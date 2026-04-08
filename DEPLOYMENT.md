# Deployment Guide: Gen-Z Exam Pro

Follow these steps to deploy your application to GitHub and Netlify with permanent cloud database support.

## 1. Prepare Your Cloud Database (Supabase)
Since Netlify does not support local files, you **must** use Supabase for your papers to be visible.
1. Create a project at [supabase.com](https://supabase.com).
2. Go to **Settings > API** and copy your **Project URL** and **anon key**.
3. Go to **Storage** and create a bucket named `papers`. Make it **Public**.

## 2. Push to GitHub
1. Create a new repository on [GitHub](https://github.com).
2. Push your code:
   ```bash
   git add .
   git commit -m "Prepare for Netlify deployment"
   git push origin main
   ```

## 3. Deploy to Netlify
1. Log in to [Netlify](https://app.netlify.com).
2. Click **Add new site > Import an existing project**.
3. Select your GitHub repository.
4. **Build settings**:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
5. Click **Deploy**.

## 4. Set Environment Variables
Go to your site on Netlify: **Site configuration > Environment variables**. Add these keys:
- `VITE_API_URL`: `/api`
- `GEMINI_API_KEY`: (Your Google Gemini Key)
- `SUPABASE_URL`: (From Supabase settings)
- `SUPABASE_KEY`: (From Supabase settings)
- `JWT_SECRET`: (Any random string for security)

## 5. All Done!
Your site is now live! Any papers you publish will be saved to Supabase and visible forever.
