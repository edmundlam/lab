---
name: pl-lan
description: Host Pilot Life 2 on the local network so the owner can playtest on a phone. Use for "pl-lan", "host it on the LAN", or "let me playtest on my phone".
---

# pl-lan

1. Pick the branch to serve. The owner usually means the worktree with the newest work. Run all commands in that checkout, and run `git branch --show-current` so you can say which branch is served.
2. Start the server in the background, bound to all interfaces:
   `cd pilot-life-v2 && python3 -m http.server 8000 --bind 0.0.0.0`
   If port 8000 is busy, use another port. Do not stop a process you did not start.
3. Get the Wi-Fi address with `ipconfig getifaddr en0`. If it prints nothing, try `en1`.
4. Tell the owner the URL `http://<address>:8000/`, the branch served, and that the phone must be on the same network.
5. Add `?seed=NAME` to the URL to give a tester a fixed run, and `&mode=full` for FULL TRIP.
6. When the playtest ends, stop only the server you started, by its process id.
