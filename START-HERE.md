# Place AI — local Docker edition

This package contains the full source from Place AI's main branch at
`5be3e0ef98b02ab382313636b4a7f7345f40c2a8`, including the animated
Visualizer subtopics from PR #3. The only package additions are this guide
and the Windows launchers. No personal data, local database, or account
credentials were copied.

## Start on Windows

1. Extract the ZIP. Don't run it directly from the compressed folder.
2. Start Docker Desktop and wait for the Linux container engine to be ready.
3. Double-click **Start-Place-AI.cmd**, or open PowerShell in this folder and
   run:

   ```powershell
   docker compose -p place-ai-updated up --build -d
   ```

   The first build needs internet access to download packages and images.
   Docker runs the database, queue, object storage, web app, and judge.
   You don't need to install Node.js or a compiler on Windows.
4. Open [Place AI locally](http://127.0.0.1:4173/). To see this change directly,
   open [Visualizer](http://127.0.0.1:4173/visualize) and tap **Arrays & search**.
   The subtopics branch out and slide into view. Select **Binary search** to
   open the lesson.

## Check the Docker judge

In Arena, open **Array Sum**. Try **Run** with the sample and expect output
`15` for values `1 2 3 4 5`. Next, submit a correct solution and check for an
Accepted verdict. This confirms your local judge, not just the frontend, is
running.

```powershell
docker compose -p place-ai-updated ps --all
docker compose -p place-ai-updated logs --tail=100 seed web worker
```

`seed` and `judge-image` can show Exited (0) after doing their one-time jobs.
If port 4173 is already in use, stop the older Place AI stack from Docker
Desktop or its original directory before starting this one. Do not delete
its volumes. The updated stack uses the separate project name
`place-ai-updated`, so its database starts fresh.

Use **Stop-Place-AI.cmd** or `docker compose -p place-ai-updated down` to stop
the stack without deleting its database. After editing source, run the start
command again to rebuild the affected image.

## Share with Ashrath

This ZIP is for local work and can be shared as-is. Nothing is published to
Netlify by starting it. When sending a revised archive, exclude `.env`,
`node_modules`, `.git`, generated build files, and private local data.
