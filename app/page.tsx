'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { collection, query, orderBy, getDocs, where, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { BlogPost } from '@/types';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { calculateReadTime } from '@/lib/utils';
import styles from './page.module.css';

export default function Home() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [featuredPost, setFeaturedPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        // Fetch featured post
        const featuredQuery = query(
          collection(db, 'posts'), 
          where('featured', '==', true),
          orderBy('createdAt', 'desc'),
          limit(1)
        );
        const featuredSnapshot = await getDocs(featuredQuery);
        if (!featuredSnapshot.empty) {
          const featured = {
            id: featuredSnapshot.docs[0].id,
            ...featuredSnapshot.docs[0].data(),
            createdAt: featuredSnapshot.docs[0].data().createdAt?.toDate() || new Date(),
          } as BlogPost;
          setFeaturedPost(featured);
        }

        // Fetch all posts
        const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const postsData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate() || new Date(),
        })) as BlogPost[];
        setPosts(postsData);
      } catch (error) {
        console.error('Error fetching posts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  const filteredPosts = selectedCategory
    ? posts.filter(post => post.categories?.includes(selectedCategory))
    : posts;

  const displayPosts = featuredPost 
    ? filteredPosts.filter(p => p.id !== featuredPost.id)
    : filteredPosts;

  const categories = Array.from(
    new Set(posts.flatMap(post => post.categories || []))
  );

  // Fallback-Bilder für Artikel ohne Bild
  const getPlaceholderImage = (index: number) => {
    const colors = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
    ];
    return colors[index % colors.length];
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className="fade-in">Anthrizom</h1>
          <p className={styles.subtitle}>Praxis im Rahmen der digitalen Transformation</p>
        </div>
      </header>

      <nav className={styles.nav}>
        <Link href="/">Artikel</Link>
        <Link href="/about">Info</Link>
        <Link href="/newsletter">Newsletter</Link>
        <Link href="/admin">Admin</Link>
      </nav>

      <main className={styles.main}>
        {loading ? (
          <p className={styles.loading}>Lädt...</p>
        ) : posts.length === 0 ? (
          <div className={styles.empty}>
            <p>Noch keine Artikel vorhanden.</p>
            <Link href="/admin" className={styles.adminLink}>
              Ersten Artikel erstellen →
            </Link>
          </div>
        ) : (
          <>
            {categories.length > 0 && (
              <div className={styles.categoryFilter}>
                <button
                  className={!selectedCategory ? styles.active : ''}
                  onClick={() => setSelectedCategory(null)}
                >
                  Alle
                </button>
                {categories.map(category => (
                  <button
                    key={category}
                    className={selectedCategory === category ? styles.active : ''}
                    onClick={() => setSelectedCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            )}

            <div className={styles.tilesGrid}>
              {displayPosts.map((post, index) => (
                <Link 
                  key={post.id} 
                  href={`/post/${post.slug}`}
                  className={`${styles.tile} ${index === 0 ? styles.tileLarge : ''}`}
                  style={{ 
                    animationDelay: `${index * 0.1}s`,
                  }}
                >
                  <div 
                    className={styles.tileBackground}
                    style={{
                      backgroundImage: post.coverImage 
                        ? `url(${post.coverImage})` 
                        : getPlaceholderImage(index)
                    }}
                  />
                  <div className={styles.tileOverlay} />
                  <div className={styles.tileContent}>
                    {post.categories && post.categories.length > 0 && (
                      <span className={styles.tileCategory}>
                        {post.categories[0]}
                      </span>
                    )}
                    <h2 className={styles.tileTitle}>{post.title}</h2>
                    <p className={styles.tileExcerpt}>{post.excerpt}</p>
                    <div className={styles.tileMeta}>
                      <time>{format(post.createdAt, 'd. MMM yyyy', { locale: de })}</time>
                      <span>•</span>
                      <span>{calculateReadTime(post.content)} Min.</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <div className={styles.footerSection}>
            <h3>Anthrizom</h3>
            <p>Digitale Transformation in der Praxis</p>
          </div>
          <div className={styles.footerSection}>
            <h4>Links</h4>
            <Link href="/about">Über uns</Link>
            <Link href="/newsletter">Newsletter</Link>
          </div>
          <div className={styles.footerSection}>
            <h4>Kontakt</h4>
            <p>info@anthrizom.com</p>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <p>© 2024 Anthrizom. Alle Rechte vorbehalten.</p>
        </div>
      </footer>
    </div>
  );
}
