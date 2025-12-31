'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import ReactMarkdown from 'react-markdown';
import styles from './about.module.css';

export default function AboutPage() {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const docRef = doc(db, 'pages', 'about');
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setContent(docSnap.data().content || '');
        } else {
          // Default content if not yet created
          setContent(`# Über Anthrizom

Willkommen bei Anthrizom – deiner Plattform für Praxis im Rahmen der digitalen Transformation.

Hier teilen wir Einblicke, Erfahrungen und praktische Ansätze rund um die Digitalisierung von Unternehmen und Organisationen. Unser Fokus liegt auf umsetzbaren Strategien und realen Fallbeispielen.

## Was dich erwartet

In unserem Blog findest du Artikel zu Themen wie:

- Digitale Geschäftsmodelle und Innovation
- Change Management und Organisationsentwicklung
- Technologie-Trends und deren praktische Anwendung
- Erfahrungsberichte aus Transformationsprojekten

## Kontakt

Hast du Fragen oder möchtest du dich austauschen? Schreib uns gerne einen Kommentar unter unseren Artikeln oder kontaktiere uns direkt.`);
        }
      } catch (error) {
        console.error('Error fetching about content:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, []);

  return (
    <div className={styles.container}>
      <nav className={styles.nav}>
        <Link href="/">← Zurück</Link>
        <Link href="/about/edit" className={styles.editLink}>✏️ Bearbeiten</Link>
      </nav>

      <article className={styles.content}>
        {loading ? (
          <p className={styles.loading}>Lädt...</p>
        ) : (
          <div className="fade-in">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        )}
      </article>
    </div>
  );
}
