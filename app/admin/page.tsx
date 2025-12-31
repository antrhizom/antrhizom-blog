'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '@/lib/firebase';
import { calculateReadTime } from '@/lib/utils';
import RichTextEditor from '@/app/components/RichTextEditor';
import styles from './admin.module.css';

// Admin Authentication Component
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
          {error && <p className={styles.authError}>{error}</p>}
          <button type="submit">Anmelden</button>
        </form>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [author, setAuthor] = useState('');
  const [categories, setCategories] = useState('');
  const [tags, setTags] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [featured, setFeatured] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue')
      .replace(/ß/g, 'ss')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Bitte wähle eine Bilddatei aus');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Bild ist zu groß. Maximum 5MB');
        return;
      }
      
      setImageFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      
      // Clear URL input if file is selected
      setCoverImage('');
    }
  };

  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile) return null;
    
    setUploading(true);
    try {
      const timestamp = Date.now();
      const filename = `${timestamp}-${imageFile.name}`;
      const storageRef = ref(storage, `blog-images/${filename}`);
      
      await uploadBytes(storageRef, imageFile);
      const downloadURL = await getDownloadURL(storageRef);
      
      return downloadURL;
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Fehler beim Hochladen des Bildes');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim() || !author.trim()) {
      alert('Bitte fülle alle Pflichtfelder aus');
      return;
    }

    setSubmitting(true);
    try {
      const slug = generateSlug(title);
      const readTime = calculateReadTime(content);
      
      // Upload image if file is selected
      let finalImageUrl = coverImage.trim();
      if (imageFile) {
        const uploadedUrl = await uploadImage();
        if (uploadedUrl) {
          finalImageUrl = uploadedUrl;
        }
      }
      
      const newPost = {
        title: title.trim(),
        content: content.trim(),
        excerpt: excerpt.trim() || content.trim().substring(0, 200) + '...',
        author: author.trim(),
        slug,
        categories: categories.trim() 
          ? categories.split(',').map(c => c.trim()).filter(Boolean)
          : [],
        tags: tags.trim() 
          ? tags.split(',').map(t => t.trim()).filter(Boolean)
          : [],
        coverImage: finalImageUrl || null,
        featured: featured,
        readTime,
        createdAt: serverTimestamp(),
      };
      
      await addDoc(collection(db, 'posts'), newPost);
      alert('Artikel erfolgreich erstellt!');
      router.push('/');
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Fehler beim Erstellen des Artikels');
    } finally {
      setSubmitting(false);
    }
  };

  const wordCount = content.trim().split(/\s+/).length;
  const estimatedReadTime = calculateReadTime(content);

  return (
    <AdminAuth>
      <div className={styles.container}>
        <nav className={styles.nav}>
          <Link href="/">← Zurück zur Übersicht</Link>
        </nav>

        <div className={styles.content}>
          <div className={styles.headerSection}>
            <h1>Neuer Artikel</h1>
            <div className={styles.stats}>
              <span>{wordCount} Wörter</span>
              <span>•</span>
              <span>{estimatedReadTime} Min. Lesezeit</span>
            </div>
          </div>
          
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.mainFields}>
              <div className={styles.field}>
                <label htmlFor="title">Titel *</label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Titel des Artikels"
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="author">Autor *</label>
                <input
                  id="author"
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Dein Name"
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="excerpt">Zusammenfassung (optional)</label>
                <textarea
                  id="excerpt"
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Kurze Zusammenfassung für die Übersicht"
                  rows={3}
                />
                <small className={styles.hint}>
                  Falls leer, werden die ersten 200 Zeichen verwendet
                </small>
              </div>

              <div className={styles.field}>
                <label htmlFor="content">Inhalt * (Markdown unterstützt)</label>
                <RichTextEditor
                  value={content}
                  onChange={setContent}
                  placeholder="Schreibe deinen Artikel hier... Nutze die Buttons für Formatierung oder Markdown."
                  isAdmin={true}
                  rows={20}
                />
                <small className={styles.hint}>
                  Markdown-Tipps: **fett**, *kursiv*, ## Überschrift, - Listenpunkt, [Link](url)
                </small>
              </div>
            </div>

            <div className={styles.sidebar}>
              <div className={styles.sidebarSection}>
                <h3>Titelbild</h3>
                
                <div className={styles.field}>
                  <label htmlFor="imageFile">Bild hochladen</label>
                  <input
                    id="imageFile"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className={styles.fileInput}
                  />
                  <small className={styles.hint}>
                    JPG, PNG oder WebP (max. 5MB)
                  </small>
                </div>

                <div className={styles.divider}>
                  <span>oder</span>
                </div>

                <div className={styles.field}>
                  <label htmlFor="coverImage">Bild-URL</label>
                  <input
                    id="coverImage"
                    type="url"
                    value={coverImage}
                    onChange={(e) => {
                      setCoverImage(e.target.value);
                      setImageFile(null);
                      setImagePreview('');
                    }}
                    placeholder="https://beispiel.com/bild.jpg"
                    disabled={!!imageFile}
                  />
                  <small className={styles.hint}>
                    URL zu einem Bild (z.B. von Unsplash)
                  </small>
                </div>

                {(imagePreview || coverImage) && (
                  <div className={styles.imagePreview}>
                    <img src={imagePreview || coverImage} alt="Vorschau" />
                  </div>
                )}
              </div>

              <div className={styles.sidebarSection}>
                <h3>Kategorisierung</h3>
                
                <div className={styles.field}>
                  <label htmlFor="categories">Kategorien</label>
                  <input
                    id="categories"
                    type="text"
                    value={categories}
                    onChange={(e) => setCategories(e.target.value)}
                    placeholder="z.B. Innovation, Strategie, Technologie"
                  />
                  <small className={styles.hint}>
                    Mehrere Kategorien mit Komma trennen
                  </small>
                </div>

                <div className={styles.field}>
                  <label htmlFor="tags">Tags</label>
                  <input
                    id="tags"
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="z.B. KI, Cloud, Digitalisierung"
                  />
                  <small className={styles.hint}>
                    Mehrere Tags mit Komma trennen
                  </small>
                </div>
              </div>

              <div className={styles.sidebarSection}>
                <h3>Einstellungen</h3>
                
                <label className={styles.checkbox}>
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                  />
                  <span>Als Featured-Artikel markieren</span>
                </label>
                <small className={styles.hint}>
                  Featured-Artikel werden prominent auf der Startseite angezeigt
                </small>
              </div>
            </div>

            <button type="submit" disabled={submitting || uploading} className={styles.submitBtn}>
              {uploading ? 'Bild wird hochgeladen...' : submitting ? 'Wird veröffentlicht...' : 'Artikel veröffentlichen'}
            </button>
          </form>
        </div>
      </div>
    </AdminAuth>
  );
}
