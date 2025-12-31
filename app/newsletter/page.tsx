'use client';

import { useState } from 'react';
import Link from 'next/link';
import { collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import styles from './newsletter.module.css';

export default function NewsletterPage() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email.trim()) {
      setError('Bitte gib eine E-Mail-Adresse ein');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Bitte gib eine gültige E-Mail-Adresse ein');
      return;
    }

    setSubmitting(true);
    try {
      // Check if email already exists
      const q = query(collection(db, 'newsletter'), where('email', '==', email.toLowerCase()));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        setError('Diese E-Mail-Adresse ist bereits registriert');
        setSubmitting(false);
        return;
      }

      // Add to newsletter collection
      await addDoc(collection(db, 'newsletter'), {
        email: email.toLowerCase().trim(),
        name: name.trim() || null,
        subscribedAt: serverTimestamp(),
        active: true,
      });
      
      setSuccess(true);
      setEmail('');
      setName('');
    } catch (error) {
      console.error('Error subscribing:', error);
      setError('Ein Fehler ist aufgetreten. Bitte versuche es später erneut.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <nav className={styles.nav}>
        <Link href="/">← Zurück</Link>
      </nav>

      <div className={styles.content}>
        <div className={styles.hero}>
          <h1 className="fade-in">Newsletter abonnieren</h1>
          <p className={styles.subtitle}>
            Bleib auf dem Laufenden über neue Artikel und Entwicklungen 
            rund um die digitale Transformation.
          </p>
        </div>

        {success ? (
          <div className={styles.success}>
            <div className={styles.successIcon}>✓</div>
            <h2>Erfolgreich angemeldet!</h2>
            <p>
              Danke für dein Interesse. Du erhältst ab sofort Updates zu neuen 
              Artikeln auf Anthrizom.
            </p>
            <Link href="/" className={styles.homeLink}>
              Zurück zur Startseite
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.field}>
              <label htmlFor="name">Name (optional)</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dein Name"
                disabled={submitting}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="email">E-Mail-Adresse *</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="deine@email.de"
                required
                disabled={submitting}
              />
            </div>

            {error && <p className={styles.error}>{error}</p>}

            <button type="submit" disabled={submitting} className={styles.submitBtn}>
              {submitting ? 'Wird verarbeitet...' : 'Jetzt abonnieren'}
            </button>

            <p className={styles.privacy}>
              Mit der Anmeldung stimmst du zu, dass wir dir E-Mails mit Updates 
              zu neuen Artikeln senden. Du kannst dich jederzeit abmelden.
            </p>
          </form>
        )}

        <div className={styles.benefits}>
          <h3>Was du erhältst:</h3>
          <ul>
            <li>Benachrichtigungen über neue Artikel</li>
            <li>Exklusive Einblicke und Behind-the-Scenes</li>
            <li>Praxisnahe Tipps zur digitalen Transformation</li>
            <li>Keine Spam-Mails, nur wertvolle Inhalte</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
