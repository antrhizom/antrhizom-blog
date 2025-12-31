'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import styles from './edit-about.module.css';

// Simple admin auth component
function AdminAuth({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const auth = sessionStorage.getItem('admin_auth');
    if (auth === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const adminPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'anthrizom2024';
    
    if (password === adminPassword) {
      sessionStorage.setItem('admin_auth', 'true');
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('Falsches Passwort');
      setPassword('');
    }
  };

  if (isAuthenticated) {
    return <>{children}</>;
  }

  return (
    <div className={styles.authContainer}>
      <div className={styles.authBox}>
        <h1>Admin-Zugang</h1>
        <p>Bitte gib das Admin-Passwort ein</p>
        <form onSubmit={handleLogin} className={styles.authForm}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Passwort"
            autoFocus
          />
          {error && <p className={styles.error}>{error}</p>}
          <button type="submit">Anmelden</button>
        </form>
      </div>
    </div>
  );
}

export default function EditAboutPage() {
  const router = useRouter();
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const docRef = doc(db, 'pages', 'about');
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setContent(docSnap.data().content || '');
        } else {
          // Default content
          setContent(`# Über Anthrizom

Willkommen bei Anthrizom – deiner Plattform für Praxis im Rahmen der digitalen Transformation.

Hier teilen wir Einblicke, Erfahrungen und praktische Ansätze rund um die Digitalisierung von Unternehmen und Organisationen.

## Was dich erwartet

- Digitale Geschäftsmodelle und Innovation
- Change Management und Organisationsentwicklung
- Technologie-Trends und deren praktische Anwendung
- Erfahrungsberichte aus Transformationsprojekten

## Kontakt

Hast du Fragen? Kontaktiere uns gerne!`);
        }
      } catch (error) {
        console.error('Error fetching about content:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const docRef = doc(db, 'pages', 'about');
      await setDoc(docRef, {
        content: content.trim(),
        updatedAt: new Date(),
      });
      alert('Info-Seite erfolgreich gespeichert!');
      router.push('/about');
    } catch (error) {
      console.error('Error saving about content:', error);
      alert('Fehler beim Speichern');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminAuth>
      <div className={styles.container}>
        <nav className={styles.nav}>
          <Link href="/about">← Zurück zur Info-Seite</Link>
        </nav>

        <div className={styles.content}>
          <h1>Info-Seite bearbeiten</h1>
          <p className={styles.hint}>
            Du kannst Markdown verwenden: **fett**, *kursiv*, ## Überschrift, - Liste
          </p>

          {loading ? (
            <p>Lädt...</p>
          ) : (
            <>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className={styles.editor}
                rows={20}
              />
              
              <div className={styles.actions}>
                <button 
                  onClick={handleSave} 
                  disabled={saving}
                  className={styles.saveBtn}
                >
                  {saving ? 'Wird gespeichert...' : 'Speichern'}
                </button>
                <Link href="/about" className={styles.cancelBtn}>
                  Abbrechen
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </AdminAuth>
  );
}
