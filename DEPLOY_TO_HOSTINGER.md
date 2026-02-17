# Deploying to Hostinger Business/Cloud Hosting (No VPS)

Since you are on **Hostinger Business Cloud**, you don't need to install PM2 manually. Hostinger's **hPanel** (Node.js Manager) acts as the process manager for you—it keeps your site running automatically!

Follow these steps to deploy using the **Node.js** tool in your dashboard.

---

### Phase 1: Upload Your Code
1. **Zip your project**:
   - Go to your local project folder: `c:\Users\kfrem\OneDrive\Unified_Dev_Workstation\my-garage`
   - Select ALL files (except `node_modules` and `.git` and `.next`) -> Right Click -> **Compress to ZIP**.
   - *Why skip node_modules?* It's huge and we will install it on the server.
   - *Why skip .next?* We will build it on the server.
2. **Upload to Hostinger**:
   - Log in to **hPanel** -> **Websites** -> **Manage** -> **File Manager**.
   - Go to `public_html`.
   - Create a folder called `garage` (or stick to root if it's the only site).
   - **Upload** your ZIP file and **Right Click -> Extract**.

### Phase 2: Configure Node.js in hPanel
1. Go back to Dashboard -> **Advanced** -> **Node.js**.
2. **Create Configuration**:
   - **Node.js Version**: Select **18** or **20** (Recommended).
   - **Application Mode**: **Production**.
   - **Application Root**: Enter the path where you extracted files (e.g., `public_html/garage`).
   - **Application Startup File**: `node_modules/next/dist/bin/next`
     *(copy this path exactly - it tells Hostinger where the Next.js executable is)*.
3. Click **Create**.

### Phase 3: Install & Build
1. Click the **"NPM Install"** button in the Node.js settings.
   - Wait for it to finish (this installs all dependencies).
2. **Build the App**:
   - Hostinger Cloud doesn't always have a "Build" button in the UI. You might need to run the build command manually.
   - **Option A (SSH - Best)**:
     - Enable SSH in Hostinger Dashboard.
     - Connect: `ssh u123456789@your-ip`
     - Navigate: `cd domains/yourdomain.com/public_html/garage`
     - Run: `npm run build`
   - **Option B (Run Script via UI)**:
     - In the Node.js section, look for "Run NPM Command".
     - Type: `build`
     - Click **Run**.
     - Check the output/logs to ensure it says "Compiled successfully".

### Phase 4: Start the Server
1. In the Node.js section, ensure the status is **Enabled**.
2. Click **Restart** to boot up the application.
3. Click **"Open Website"**.

---

## Troubleshooting

### "403 Forbidden" or "Index of /"
- This means Node.js isn't catching the request.
- Ensure your **Application Startup File** is exactly `node_modules/next/dist/bin/next`.
- Ensure you clicked **"Save"** and **"Restart"**.

### "Internal Server Error"
- Check the **Environment Variables**.
- In the file `.env.local`, you have your Supabase keys. Hostinger needs these too.
- In **Node.js Settings**, likely under "Environment Variables" or via your `.env.local` file (uploaded in Phase 1). Ensure that file exists on the server!

### Styles Missing?
- If the site loads but looks broken, ensure you ran `npm run build` successfully on the server. Next.js needs this step to generate the CSS.
