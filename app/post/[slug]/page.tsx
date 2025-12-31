'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { doc, getDoc, collection, query, where, orderBy, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { BlogPost, Comment } from '@/types';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import ReactMarkdown from 'react-markdown';
import { calculateReadTime } from '@/lib/utils';
import RichTextEditor from '@/app/components/RichTextEditor';
import styles from './post.module.css';

export default function PostPage() {
  const params = useParams();
  const router = useRouter();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentContent, setCommentContent] = useState('');
  const [commentPassword, setCommentPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showAdminField, setShowAdminField] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const postsRef = collection(db, 'posts');
        const q = query(postsRef, where('slug', '==', params.slug));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          const postDoc = querySnapshot.docs[0];
          const postData = {
            id: postDoc.id,
            ...postDoc.data(),
            createdAt: postDoc.data().createdAt?.toDate() || new Date(),
          } as BlogPost;
          setPost(postData);
          
          // Fetch comments
          const commentsRef = collection(db, 'comments');
          const commentsQuery = query(
            commentsRef,
            where('postId', '==', postDoc.id),
            orderBy('createdAt', 'asc')
          );
          const commentsSnapshot = await getDocs(commentsQuery);
          const commentsData = commentsSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate() || new Date(),
          })) as Comment[];
          setComments(commentsData);
        }
      } catch (error) {
        console.error('Error fetching post:', error);
      } finally {
        setLoading(false);
      }
    };

    if (params.slug) {
      fetchPost();
    }
  }, [params.slug]);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post || !commentAuthor.trim() || !commentContent.trim()) return;

    setSubmitting(true);
    try {
      // Check if admin password is correct
      const adminPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'anthrizom2024';
      const isAdmin = commentPassword === adminPassword;
      
      const newComment = {
        postId: post.id,
        author: commentAuthor.trim(),
        content: commentContent.trim(),
        createdAt: serverTimestamp(),
        approved: true,
        isAdmin: isAdmin,
      };
      
      await addDoc(collection(db, 'comments'), newComment);
      
      // Refresh comments
      const commentsRef = collection(db, 'comments');
      const commentsQuery = query(
        commentsRef,
        where('postId', '==', post.id),
        orderBy('createdAt', 'asc')
      );
      const commentsSnapshot = await getDocs(commentsQuery);
      const commentsData = commentsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      })) as Comment[];
      setComments(commentsData);
      
      setCommentAuthor('');
      setCommentContent('');
      setCommentPassword('');
      setShowAdminField(false);
    } catch (error) {
      console.error('Error submitting comment:', error);
      alert('Fehler beim Speichern des Kommentars');
    } finally {
      setSubmitting(false);
    }
  };

  const handleShare = (platform: string) => {
    if (!post) return;
    const url = window.location.href;
    const text = post.title;
    
    const shareUrls: { [key: string]: string } = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    };
    
    if (shareUrls[platform]) {
      window.open(shareUrls[platform], '_blank', 'width=600,height=400');
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <p className={styles.loading}>Lädt...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className={styles.container}>
        <p className={styles.notFound}>Artikel nicht gefunden</p>
        <Link href="/" className={styles.backLink}>← Zurück zur Übersicht</Link>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <nav className={styles.nav}>
        <Link href="/">← Zurück</Link>
      </nav>

      <article className={styles.article}>
        <header className={styles.header}>
          {post.categories && post.categories.length > 0 && (
            <div className={styles.categories}>
              {post.categories.map(cat => (
                <span key={cat} className={styles.category}>{cat}</span>
              ))}
            </div>
          )}
          <time className={styles.date}>
            {format(post.createdAt, 'd. MMMM yyyy', { locale: de })}
          </time>
          <h1 className="fade-in">{post.title}</h1>
          <div className={styles.meta}>
            <span className={styles.author}>von {post.author}</span>
            <span>•</span>
            <span>{calculateReadTime(post.content)} Min. Lesezeit</span>
          </div>
        </header>

        <div className={styles.content}>
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </div>

        {post.tags && post.tags.length > 0 && (
          <div className={styles.tags}>
            {post.tags.map(tag => (
              <span key={tag} className={styles.tag}>{tag}</span>
            ))}
          </div>
        )}

        <div className={styles.shareSection}>
          <h3>Artikel teilen</h3>
          <div className={styles.shareButtons}>
            <button onClick={() => handleShare('twitter')} className={styles.shareBtn}>
              Twitter
            </button>
            <button onClick={() => handleShare('linkedin')} className={styles.shareBtn}>
              LinkedIn
            </button>
            <button onClick={() => handleShare('facebook')} className={styles.shareBtn}>
              Facebook
            </button>
          </div>
        </div>
      </article>

      <section className={styles.commentsSection}>
        <h2>Kommentare ({comments.length})</h2>
        
        <form onSubmit={handleSubmitComment} className={styles.commentForm}>
          <input
            type="text"
            placeholder="Dein Name"
            value={commentAuthor}
            onChange={(e) => setCommentAuthor(e.target.value)}
            required
          />
          
          <div className={styles.adminToggle}>
            <button 
              type="button"
              onClick={() => setShowAdminField(!showAdminField)}
              className={styles.toggleBtn}
            >
              {showAdminField ? '🔓 Admin-Modus aktiv' : '🔒 Admin-Modus'}
            </button>
          </div>

          {showAdminField && (
            <input
              type="password"
              placeholder="Admin-Passwort"
              value={commentPassword}
              onChange={(e) => setCommentPassword(e.target.value)}
              className={styles.adminPassword}
            />
          )}

          <RichTextEditor
            value={commentContent}
            onChange={setCommentContent}
            placeholder={showAdminField ? "Dein Kommentar... (nutze die Buttons für Formatierung)" : "Dein Kommentar..."}
            isAdmin={showAdminField}
          />

          <button type="submit" disabled={submitting} className={styles.submitBtn}>
            {submitting ? 'Wird gespeichert...' : 'Kommentar abschicken'}
          </button>
        </form>

        <div className={styles.commentsList}>
          {comments.length === 0 ? (
            <p className={styles.noComments}>Noch keine Kommentare. Sei der Erste!</p>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className={`${styles.comment} ${comment.isAdmin ? styles.adminComment : ''}`}>
                <div className={styles.commentHeader}>
                  <strong>
                    {comment.author}
                    {comment.isAdmin && <span className={styles.adminBadge}>Admin</span>}
                  </strong>
                  <time>{format(comment.createdAt, 'd. MMM yyyy, HH:mm', { locale: de })}</time>
                </div>
                {comment.isAdmin ? (
                  <div 
                    className={styles.commentHtml}
                    dangerouslySetInnerHTML={{ __html: comment.content }}
                  />
                ) : (
                  <p>{comment.content}</p>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
