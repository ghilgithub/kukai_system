import React from 'react';
import Link from 'next/link';
import styles from './Footer.module.css';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.left}>
          <span className={styles.copy}>© {year} 句会Webシステム</span>
        </div>
        <nav className={styles.links}>
          {/* F-01: 利用規約リンク */}
          <Link href="/terms" id="lnk_rule" className={styles.link}>
            利用規約
          </Link>
          {/* F-02: プライバシーポリシーリンク */}
          <Link href="/privacy" id="lnk_privacy" className={styles.link}>
            プライバシーポリシー
          </Link>
        </nav>
      </div>
    </footer>
  );
}
