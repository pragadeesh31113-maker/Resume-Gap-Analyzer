---
description: How to rotate your Gemini API key when quota is exhausted
---

If you see "429 Too Many Requests" or "Quota Exceeded" errors in the console, follow these steps to rotate your API key.

1.  **Get a New Key**
    *   Go to [Google AI Studio](https://aistudio.google.com/app/apikey).
    *   Click "Create API key" -> "Create API key in new project" (this gives you a fresh quota).
    *   Copy the new key string.

2.  **Update Environment Variable**
    *   Open the file `.env` in your project root.
    *   Find the line starting with `VITE_GEMINI_API_KEY=`.
    *   Replace the old key with your new key.
    
    ```env
    VITE_GEMINI_API_KEY=your_new_key_here
    ```

3.  **Restart Application**
    *   Stop the running server in your terminal (Ctrl+C).
    *   Start it again to load the new key:
    
    ```bash
    // turbo
    npm run dev
    ```

> [!TIP]
> Google AI Studio allows multiple free projects. creating a key in a *new* project is the best way to reset your free tier quota immediately.
