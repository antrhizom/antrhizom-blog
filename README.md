# Anthrizom Blog

Minimalistischer Blog für Praxis im Rahmen der digitalen Transformation.

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + TypeScript
- **Styling**: CSS Modules mit minimalistischer Ästhetik
- **Backend**: Firebase Firestore
- **Hosting**: Vercel
- **Version Control**: GitHub

## Features

✅ Blog-Posts mit Markdown-Support  
✅ Kommentarfunktion in Echtzeit  
✅ Admin-Bereich zum Erstellen neuer Artikel  
✅ Responsive Design  
✅ SEO-optimiert durch Next.js SSR  

## Setup-Anleitung

### 1. Firebase-Projekt erstellen

1. Gehe zu [Firebase Console](https://console.firebase.google.com/)
2. Erstelle ein neues Projekt (z.B. "anthrizom-blog")
3. Aktiviere Firestore Database:
   - Gehe zu "Build" > "Firestore Database"
   - Klicke "Create database"
   - Wähle "Start in test mode" (für Entwicklung)
   - Wähle eine Region (z.B. europe-west3)

4. Hole deine Firebase-Konfiguration:
   - Gehe zu Project Settings (Zahnrad-Symbol)
   - Scrolle zu "Your apps"
   - Klicke auf "</>" (Web)
   - Registriere deine App
   - Kopiere die Config-Werte

### 2. Lokales Setup

```bash
# Repository klonen
git clone <dein-repo>
cd anthrizom-blog

# Dependencies installieren
npm install

# .env.local Datei erstellen
cp .env.example .env.local
```

### 3. Environment Variables

Bearbeite `.env.local` und füge deine Firebase-Credentials ein:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=dein-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=dein-projekt.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=dein-projekt-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=dein-projekt.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef123456
```

### 4. Firestore-Sicherheitsregeln

Gehe in der Firebase Console zu Firestore > Rules und setze:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Posts: Jeder kann lesen, nur du kannst schreiben
    match /posts/{postId} {
      allow read: if true;
      allow write: if false; // Später durch Authentication ersetzen
    }
    
    // Comments: Jeder kann lesen und schreiben
    match /comments/{commentId} {
      allow read: if true;
      allow write: if true;
    }
  }
}
```

**Wichtig**: Für Produktion solltest du Authentication hinzufügen!

### 5. Lokal starten

```bash
npm run dev
```

Öffne [http://localhost:3000](http://localhost:3000)

### 6. Auf Vercel deployen

1. Pushe deinen Code zu GitHub:
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <dein-github-repo-url>
git push -u origin main
```

2. Gehe zu [Vercel](https://vercel.com)
3. Importiere dein GitHub Repository
4. Füge die Environment Variables hinzu (gleiche wie in .env.local)
5. Deploye!

6. Verbinde deine Domain anthrizom.com:
   - Gehe zu Project Settings > Domains
   - Füge anthrizom.com hinzu
   - Folge den DNS-Anweisungen

## Projekt-Struktur

```
anthrizom-blog/
├── app/
│   ├── layout.tsx          # Root Layout mit Fonts
│   ├── page.tsx            # Homepage mit Blog-Liste
│   ├── globals.css         # Globale Styles
│   ├── post/[slug]/        # Dynamische Post-Seiten
│   ├── admin/              # Admin-Bereich
│   └── about/              # Info-Seite
├── lib/
│   └── firebase.ts         # Firebase-Konfiguration
├── types/
│   └── index.ts            # TypeScript-Typen
└── public/                 # Statische Assets
```

## Verwendung

### Artikel erstellen

1. Gehe zu `/admin`
2. Fülle das Formular aus:
   - **Titel**: Headline des Artikels
   - **Autor**: Dein Name
   - **Zusammenfassung**: Kurzer Teaser (optional)
   - **Inhalt**: Haupttext mit Markdown-Support
3. Klicke "Artikel veröffentlichen"

### Markdown-Syntax

```markdown
# Überschrift 1
## Überschrift 2
### Überschrift 3

**Fettdruck**
*Kursiv*

- Listenpunkt 1
- Listenpunkt 2

1. Nummerierte Liste
2. Punkt 2

> Zitat

[Link](https://example.com)
```

## Nächste Schritte

### Empfohlene Erweiterungen:

1. **Authentication**: 
   - Firebase Auth für Admin-Bereich
   - Nur authentifizierte User können Posts erstellen

2. **Image Upload**:
   - Firebase Storage für Bilder
   - Markdown-Image-Support

3. **Rich Text Editor**:
   - Integration eines WYSIWYG-Editors
   - Alternative zu reinem Markdown

4. **Make.com Integration**:
   - Webhook bei neuen Posts
   - Newsletter-Versand
   - Social Media Posting

5. **SEO-Optimierungen**:
   - Meta Tags pro Post
   - Open Graph Images
   - Sitemap-Generierung

6. **Analytics**:
   - Vercel Analytics
   - Google Analytics

## Troubleshooting

**Problem**: "Firebase not configured"  
**Lösung**: Überprüfe, ob alle Environment Variables in `.env.local` gesetzt sind

**Problem**: "Permission denied" bei Posts  
**Lösung**: Überprüfe Firestore Rules in Firebase Console

**Problem**: Kommentare werden nicht angezeigt  
**Lösung**: Stelle sicher, dass die Firestore Collection "comments" existiert

## Support

Bei Fragen oder Problemen, erstelle ein Issue im GitHub Repository.

## Lizenz

MIT
