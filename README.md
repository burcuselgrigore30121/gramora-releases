# Gramora — descărcări / downloads

Aici sunt doar fișierele de instalare Gramora. Codul sursă nu este public.
This repository only hosts Gramora installers. The source code is not public.

**Ultima versiune / Latest release:** [Releases → Latest](../../releases/latest)

## Windows
1. Descarcă `Gramora-…-Setup-x64.exe`.
2. Pornește-l. Installerul nu este încă semnat, așa că Windows poate afișa „Windows a protejat computerul”: apasă **Mai multe informații → Rulează oricum**.
3. Nu sunt necesare drepturi de administrator. Datele stau în `%LOCALAPPDATA%\Gramora` și rămân pe disc și după dezinstalare.

## Linux (x86_64)
1. Descarcă `Gramora-…-x86_64.AppImage`.
2. Fă-l executabil: click dreapta → Proprietăți → „Permite executarea ca program”, sau `chmod +x Gramora-*.AppImage`.
3. Pornește-l cu dublu-click.

## Verificare / Integrity
Fiecare versiune are `SHA256SUMS.txt`. Pe Linux: `sha256sum -c SHA256SUMS.txt`. Pe Windows (PowerShell): `Get-FileHash .\Gramora-…-Setup-x64.exe -Algorithm SHA256`.

Versiunile „beta” sunt de test. Datele rămân doar pe calculatorul tău (mod local, fără cont).
Beta versions are for testing. In local mode your data stays on your computer.
