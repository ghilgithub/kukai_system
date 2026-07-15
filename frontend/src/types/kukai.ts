// ===========================
// 句会Webシステム TypeScript型定義（設計書対応版）
// ===========================

// ---- ユーザー ----

export interface User {
  id: string;
  username: string;
  email: string;
  password: string; // モック用平文（本番はハッシュ化）
  createdAt: string;
  isDeleted: boolean;
}

// ---- 選（sen）設定 ----

export interface Sen {
  id: string;
  name: string;   // 例: 特選, 並選
  limit: number;  // 0 = 無制限
  score: number;  // 配点
}

// ---- 俳句（投句） ----

export interface Haiku {
  id: string;
  authorId: string;
  text: string;         // 俳句本文
  order: number;        // 清記番号（シャッフル後の番号）
  isConfirmed: boolean; // 確定済みか
}

// ---- 選句（投票） ----

export interface Selection {
  id: string;
  selectorId: string;
  haikuId: string;
  senId: string;
  senName: string;
  score: number;
  comment: string;      // 選評
  isConfirmed: boolean;
}

// ---- 句会フェーズ ----

export type KukaiPhase = 'TOUKU' | 'SENKU' | 'KEKKA' | 'CANCELLED';

// ---- 句会 ----

export interface Kukai {
  id: string;
  name: string;                      // 句会名 (txt_kukai_name)
  detail: string;                    // 句会詳細 (txtarea_kukai_detail)
  hostId: string;                    // 主催者ID
  toukuLimit: number;                // 投句制限数 (num_limit_touku)
  toukuDeadline?: string;            // 投句締切 ISO string (date_touku_deadline)
  senkuDeadline?: string;            // 選句締切 ISO string (date_senku_deadline)
  isPublic: boolean;                 // 公開/非公開 (radio_public/radio_private)
  isClosed: boolean;                 // クローズド (chk_closed)
  toukuOverAction: 'EXCLUDE' | 'EXTEND'; // (radio_touku_over_1/2)
  senkuOverAction: 'FORCE' | 'EXTEND';   // (radio_senku_over_1/2)
  sen: Sen[];                        // 選設定一覧
  phase: KukaiPhase;
  participants: string[];            // 参加者ID一覧
  haikus: Haiku[];
  selections: Selection[];
  inviteCode: string;
  createdAt: string;
}

// ---- マイページ タブ ----

export type MyPageTab = 'TOUKU' | 'SENKU' | 'KEKKA';

// ---- フォーム系 ----

export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterEmailForm {
  email: string;
}

export interface RegisterUserForm {
  username: string;
  password: string;
  rePassword: string;
}

export interface KukaiForm {
  name: string;
  detail: string;
  toukuLimit: number;
  toukuDeadline: string;
  senkuDeadline: string;
  isPublic: boolean;
  isClosed: boolean;
  toukuOverAction: 'EXCLUDE' | 'EXTEND';
  senkuOverAction: 'FORCE' | 'EXTEND';
  sen: Omit<Sen, 'id'>[];
}

// ---- 結果集計 ----

export interface ScoreEntry {
  authorId: string;
  username: string;
  haiku?: Haiku;
  totalPoints: number;
  selectionDetails: {
    selectorName: string;
    senName: string;
    score: number;
    comment: string;
  }[];
}

// ---- トースト ----

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

// ---- AIプロフィール ----

export interface AIProfile {
  id: string;
  name: string;
  avatar: string;
  personality: string;
  commentStyle: string;
  preferredKeywords: string[];
}
