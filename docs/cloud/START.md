# Start the Cloud workspace

Use the existing checkout at `/workspace/Web-game`. Each task is isolated. Create a Git worktree only if the user explicitly requests one. Read AGENTS.md, README.md, ROADMAP.md and `git status` before editing. The tested host has Node 24, Python 3, Chromium and Playwright. The game requires no keys or account.

Run `bash docs/cloud/install.sh` to refresh dependencies. This resets node_modules including any cached source files. A running service needs to be started in each session. Run these commands from the repository root in separate long-lived sessions.

| Command | Readiness |
| --- | --- |
| npm run dev -- --port 5183 --strictPort | curl -fsS http://localhost:5183/ returns the src/main.ts entry |
| npm run build followed by npm run preview -- --port 4210 --strictPort | curl -fsS http://localhost:4210/ returns the built HTML |

Use the following in a third session.

```bash
export DEV_URL=http://localhost:5183/
export GAME_URL=http://localhost:4210/
python3 tests/menu.py
python3 tests/poses.py
python3 tests/combo.py
python3 tests/cities.py
python3 tests/benchmark.py
CHECK_OFFLINE=1 npm run smoke
python3 tests/photo.py
npm run portable
python3 tests/portable.py
```
