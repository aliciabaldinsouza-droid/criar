Instructions to push this project to GitHub

1) Initialize repo (if not already):

```
git init
git add .
git commit -m "Initial AI Creative Studio"
```

2) Create remote (on GitHub) and push:

```
git remote add origin git@github.com:YOUR_USERNAME/ai-creative-studio.git
git branch -M main
git push -u origin main
```

3) Add `.gitignore` entries for secrets and large assets (if not present):

```
node_modules/
.env.local
.env
public/uploads/
public/videos/
```

4) For CI / Deployment (example GitHub Actions), set secrets `SUPABASE_URL`, `SUPABASE_KEY`, `MONGO_URI`, `ELEVENLABS_KEY`, `D_ID_API_KEY`, `NEXT_PUBLIC_API_URL`.

5) If you want, I can generate a `workflow` YAML for deployment to Vercel or a Docker-based deployment.
