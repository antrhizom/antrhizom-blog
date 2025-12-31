'use client';

import { useState, useRef } from 'react';
import styles from './RichTextEditor.module.css';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  isAdmin?: boolean;
  rows?: number;
}

export default function RichTextEditor({ value, onChange, placeholder, isAdmin = false, rows = 5 }: RichTextEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertTag = (openTag: string, closeTag: string, placeholder: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end) || placeholder;
    const before = value.substring(0, start);
    const after = value.substring(end);

    const newValue = before + openTag + selectedText + closeTag + after;
    onChange(newValue);

    // Set cursor position after insertion
    setTimeout(() => {
      textarea.focus();
      const newPos = start + openTag.length + selectedText.length;
      textarea.setSelectionRange(newPos, newPos);
    }, 0);
  };

  const insertLink = () => {
    const url = prompt('URL eingeben:');
    if (!url) return;
    
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end) || 'Link';
    
    insertTag(`<a href="${url}">`, '</a>', selectedText);
  };

  return (
    <div className={styles.editor}>
      {isAdmin && (
        <div className={styles.toolbar}>
          <button
            type="button"
            onClick={() => insertTag('<b>', '</b>', 'fetter Text')}
            className={styles.toolBtn}
            title="Fett"
          >
            <strong>B</strong>
          </button>
          
          <button
            type="button"
            onClick={() => insertTag('<i>', '</i>', 'kursiver Text')}
            className={styles.toolBtn}
            title="Kursiv"
          >
            <em>I</em>
          </button>
          
          <button
            type="button"
            onClick={() => insertTag('<u>', '</u>', 'unterstrichener Text')}
            className={styles.toolBtn}
            title="Unterstrichen"
          >
            <u>U</u>
          </button>

          <div className={styles.divider}></div>
          
          <button
            type="button"
            onClick={insertLink}
            className={styles.toolBtn}
            title="Link einfügen"
          >
            🔗
          </button>
          
          <button
            type="button"
            onClick={() => insertTag('<br>', '', '')}
            className={styles.toolBtn}
            title="Zeilenumbruch"
          >
            ↵
          </button>

          <div className={styles.divider}></div>

          <button
            type="button"
            onClick={() => insertTag('<ul>\n  <li>', '</li>\n</ul>', 'Listenpunkt')}
            className={styles.toolBtn}
            title="Liste"
          >
            ≡
          </button>
        </div>
      )}
      
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={styles.textarea}
        rows={rows}
        required
      />
      
      {isAdmin && (
        <div className={styles.hint}>
          💡 Tipp: Markiere Text und klicke dann auf einen Button, um ihn zu formatieren
        </div>
      )}
    </div>
  );
}
