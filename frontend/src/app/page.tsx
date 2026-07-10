import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: '句会Webシステム - オンラインで俳句を楽しもう',
  description: 'WEBで句会をはじめよう。投句・選句・結果発表まで、俳句の集いをオンラインで完結。',
};

export default function TopPage() {
  return (
    <div className={styles.wrap}>
      {/* ヒーローセクション */}
      <section className={styles.hero}>
        <div className={styles.heroBg} aria-hidden="true">
          {/* 装飾的な墨絵風エレメント */}
          <div className={styles.inkCircle1} />
          <div className={styles.inkCircle2} />
          <div className={styles.inkCircle3} />
        </div>

        <div className={styles.heroContent}>
          <p className={styles.eyebrow}>Web句会システム</p>
          <h1 className={styles.heroTitle}>
            <span className={styles.heroTitleLine1}>言葉を結ぶ</span>
            <span className={styles.heroTitleLine2}>句会の場</span>
          </h1>
          {/* 1: lbl_top */}
          <p id="lbl_top" className={styles.heroDesc}>
            俳句の集い、「句会」をWebで。<br />
            投句から選句、そして感動の結果発表まで、<br className={styles.brHide} />
            すべてをオンラインで完結できます。
          </p>
          <div className={styles.heroActions}>
            {/* 2: btn_go_register */}
            <Link href="/register" id="btn_go_register" className="btn btn-primary btn-lg">
              新規アカウント登録
            </Link>
            <Link href="/login" className="btn btn-ghost btn-lg">
              ログイン
            </Link>
          </div>
        </div>

        {/* 俳句装飾（縦書き） */}
        <div className={styles.heroHaiku} aria-hidden="true">
          <span className="haiku-vertical" style={{ opacity: 0.15, fontSize: '1.4rem', lineHeight: 2.4, letterSpacing: '0.2em', color: 'var(--color-ink)' }}>
            古池や蛙飛び込む水の音
          </span>
        </div>
      </section>

      {/* 特徴セクション */}
      <section className={styles.features}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>句会の流れ</h2>
            <p className={styles.sectionDesc}>3つのフェーズで、本格的な句会体験を</p>
          </div>
          <div className={styles.featureGrid}>
            <div className={`card ${styles.featureCard}`}>
              <div className={styles.featureIcon} style={{ background: 'var(--color-indigo-pale)', color: 'var(--color-indigo)' }}>投</div>
              <h3 className={styles.featureName}>投句フェーズ</h3>
              <p className={styles.featureText}>
                兼題（テーマ）に合わせて俳句を投稿。締切まで何度でも推敲できます。
              </p>
            </div>
            <div className={`card ${styles.featureCard}`}>
              <div className={styles.featureIcon} style={{ background: 'var(--color-gold-pale)', color: 'var(--color-gold)' }}>選</div>
              <h3 className={styles.featureName}>選句フェーズ</h3>
              <p className={styles.featureText}>
                作者を伏せた状態で全句を読み、心に響いた句を選評とともに選びます。
              </p>
            </div>
            <div className={`card ${styles.featureCard}`}>
              <div className={styles.featureIcon} style={{ background: 'var(--color-crimson-pale)', color: 'var(--color-crimson)' }}>発</div>
              <h3 className={styles.featureName}>結果発表</h3>
              <p className={styles.featureText}>
                得票を集計し、選評と作者を一気に公開。ドラマチックな瞬間をお届けします。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className={styles.cta}>
        <div className="container">
          <div className={styles.ctaCard}>
            <h2 className={styles.ctaTitle}>さあ、句会を始めよう</h2>
            <p className={styles.ctaDesc}>
              アカウントを作成して、句会を主催するか、公開されている句会に参加しましょう。
            </p>
            <Link href="/register" className="btn btn-gold btn-lg">
              無料でアカウントを作成
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
