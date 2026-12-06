# Security Policy

## Sicherheitslücke melden
Bitte **kein** öffentliches Issue anlegen. Meldung vertraulich über GitHub: **Security → Report a vulnerability** (Private vulnerability reporting) in diesem Repository.
Wir bestätigen den Eingang innerhalb von 3 Werktagen.

## Unterstützte Versionen
Nur die jeweils neueste Release-Version erhält Sicherheitsupdates.

## Sicherheitsmaßnahmen in diesem Projekt
- Secret-Scan (gitleaks) als Pre-Commit-Hook und in der CI
- Dependency-Scan (trivy) bei jedem Push und wöchentlich
- SAST (semgrep) und IaC-/Dockerfile-Scan (trivy config) in der CI
- Image-Scan (trivy image) vor jedem Release; das Home-Assistant-Add-on nimmt nur veröffentlichte Versionen
- Secrets ausschließlich in CI/CD-Variablen bzw. Secret-Store
