# Gramora — downloads

Find out what every print really costs. Gramora is a native desktop and Android app for 3D printing:
it picks up print jobs from your slicer, tracks filament spools and AMS slots, calculates the real cost of every print
and keeps your printer, filaments, projects and money in one place — synced across your devices with one account.

This repository only hosts the installers and the download page. The source code is not public.

**Download page:** https://burcuselgrigore30121.github.io/gramora-releases/
**Latest release:** [Releases → Latest](https://github.com/burcuselgrigore30121/gramora-releases/releases/latest)
**Try it in the browser (demo data):** https://burcuselgrigore30121.github.io/gramora-demo/

| System | File |
|---|---|
| Windows 10/11 (x64) | `Gramora-Setup-x64.exe` — not code-signed yet: SmartScreen → **More info → Run anyway** |
| Ubuntu / Debian | `gramora_amd64.deb` — `sudo apt install ./gramora_amd64.deb` |
| Other Linux (x86_64) | `Gramora-x86_64.AppImage` — make it executable, then run it |
| Android 8+ | `Gramora.apk` — allow installing from your browser when asked |

Every release includes `SHA256SUMS.txt` (`sha256sum -c SHA256SUMS.txt`). Installed apps check for signed updates on their own.

Gramora is in **early beta**. Things may change, and feedback is welcome.
