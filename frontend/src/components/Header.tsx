'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import styles from './Header.module.css';

export default function Header() {
  const { currentUser, logout } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    showToast('ログアウトしました', 'info');
    router.push('/');
    setMenuOpen(false);
  };

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        {/* H-01: ロゴ */}
        <Link
          href={currentUser ? '/mypage' : '/'}
          id="img_logo_header"
          className={styles.logo}
        >
          <span className={styles.logoMark}>句</span>
          <span className={styles.logoText}>句会システム</span>
        </Link>

        <nav className={styles.nav}>
          {currentUser ? (
            /* ログイン時 */
            <div className={styles.userMenu}>
              <button
                className={styles.userBtn}
                onClick={() => setMenuOpen(v => !v)}
                aria-expanded={menuOpen}
              >
                {/* H-03: マイページリンク */}
                <span id="lnk_mypage" className={styles.username}>
                  {currentUser.username}
                </span>
                <span className={styles.arrow}>{menuOpen ? '▲' : '▼'}</span>
              </button>
              {menuOpen && (
                <div className={styles.dropdown}>
                  <Link href="/mypage" className={styles.dropdownItem} onClick={() => setMenuOpen(false)}>
                    マイページ
                  </Link>
                  <Link href="/kukai" className={styles.dropdownItem} onClick={() => setMenuOpen(false)}>
                    句会一覧
                  </Link>
                  <Link href="/kukai/new" className={styles.dropdownItem} onClick={() => setMenuOpen(false)}>
                    句会を作成
                  </Link>
                  <Link href="/mypage/edit" className={styles.dropdownItem} onClick={() => setMenuOpen(false)}>
                    ユーザ情報変更
                  </Link>
                  <hr className={styles.dropdownDivider} />
                  <button className={`${styles.dropdownItem} ${styles.logoutItem}`} onClick={handleLogout}>
                    ログアウト
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* 未ログイン時 */
            <>
              <Link href="/kukai" className={styles.navLink}>句会一覧</Link>
              {/* H-02: ログインボタン */}
              <Link
                href="/login"
                id="btn_login_header"
                className="btn btn-primary btn-sm"
              >
                ログイン
              </Link>
            </>
          )}
        </nav>
      </div>
      {/* ドロップダウン外クリックで閉じる */}
      {menuOpen && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 99 }}
          onClick={() => setMenuOpen(false)}
        />
      )}
    </header>
  );
}
