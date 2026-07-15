// ===========================
// localStorage ラッパー（モック永続化層）
// ===========================

import { User, Kukai } from '@/types/kukai';

const KEYS = {
  USERS: 'kukai_users',
  KUKAIS: 'kukai_list',
  CURRENT_USER_ID: 'kukai_current_user_id',
  PENDING_EMAIL: 'kukai_pending_email',
  RESET_TOKEN: 'kukai_reset_token',
} as const;

// ---- ユーザー ----

export function getUsers(): User[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(KEYS.USERS);
  return raw ? JSON.parse(raw) : [];
}

export function saveUsers(users: User[]): void {
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
}

export function getUserById(id: string): User | undefined {
  return getUsers().find(u => u.id === id && !u.isDeleted);
}

export function getUserByEmail(email: string): User | undefined {
  return getUsers().find(u => u.email === email && !u.isDeleted);
}

export function createUser(user: User): void {
  const users = getUsers();
  users.push(user);
  saveUsers(users);
}

export function updateUser(updated: User): void {
  const users = getUsers().map(u => u.id === updated.id ? updated : u);
  saveUsers(users);
}

// ---- 現在のログインユーザー ----

export function getCurrentUserId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(KEYS.CURRENT_USER_ID);
}

export function setCurrentUserId(id: string | null): void {
  if (id === null) {
    localStorage.removeItem(KEYS.CURRENT_USER_ID);
  } else {
    localStorage.setItem(KEYS.CURRENT_USER_ID, id);
  }
}

export function getCurrentUser(): User | undefined {
  const id = getCurrentUserId();
  if (!id) return undefined;
  return getUserById(id);
}

// ---- 句会 ----

export function getKukais(): Kukai[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(KEYS.KUKAIS);
  return raw ? JSON.parse(raw) : [];
}

export function saveKukais(kukais: Kukai[]): void {
  localStorage.setItem(KEYS.KUKAIS, JSON.stringify(kukais));
}

export function getKukaiById(id: string): Kukai | undefined {
  return getKukais().find(k => k.id === id);
}

export function createKukai(kukai: Kukai): void {
  const kukais = getKukais();
  kukais.push(kukai);
  saveKukais(kukais);
}

export function updateKukai(updated: Kukai): void {
  const kukais = getKukais().map(k => k.id === updated.id ? updated : k);
  saveKukais(kukais);
}

// ---- 仮登録メールモック ----

export function setPendingEmail(email: string): void {
  localStorage.setItem(KEYS.PENDING_EMAIL, email);
}

export function getPendingEmail(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(KEYS.PENDING_EMAIL);
}

export function clearPendingEmail(): void {
  localStorage.removeItem(KEYS.PENDING_EMAIL);
}

// ---- パスワードリセットトークンモック ----

export function setResetToken(email: string, token: string): void {
  localStorage.setItem(KEYS.RESET_TOKEN, JSON.stringify({ email, token }));
}

export function getResetToken(): { email: string; token: string } | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(KEYS.RESET_TOKEN);
  return raw ? JSON.parse(raw) : null;
}

export function clearResetToken(): void {
  localStorage.removeItem(KEYS.RESET_TOKEN);
}

// ---- UUID生成 ----

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// ---- 招待コード生成 ----

export function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

// ---- 初期モックデータ投入 ----

export function initializeMockData(): void {
  if (typeof window === 'undefined') return;
  if (localStorage.getItem('kukai_initialized')) return;

  const mockUser: User = {
    id: 'user-demo',
    username: '俳句太郎',
    email: 'demo@example.com',
    password: 'Password1!',
    createdAt: new Date().toISOString(),
    isDeleted: false,
  };

  const mockUser2: User = {
    id: 'user-demo2',
    username: '花子',
    email: 'hanako@example.com',
    password: 'Password1!',
    createdAt: new Date().toISOString(),
    isDeleted: false,
  };

  saveUsers([mockUser, mockUser2]);

  const now = new Date();
  const toukuDeadline = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString();
  const senkuDeadline = new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000).toISOString();

  const mockKukai: Kukai = {
    id: 'kukai-demo',
    name: '夏の句会 2026',
    detail: '夏をテーマにした句会です。皆さんの一句をお待ちしています。',
    hostId: 'user-demo',
    toukuLimit: 2,
    toukuDeadline,
    senkuDeadline,
    isPublic: true,
    isClosed: false,
    toukuOverAction: 'EXCLUDE',
    senkuOverAction: 'FORCE',
    sen: [
      { id: 'sen-1', name: '特選', limit: 1, score: 3 },
      { id: 'sen-2', name: '並選', limit: 3, score: 1 },
    ],
    phase: 'TOUKU',
    participants: ['user-demo', 'user-demo2'],
    haikus: [],
    selections: [],
    inviteCode: 'DEMO2026',
    createdAt: now.toISOString(),
  };

  const mockKukaiSenku: Kukai = {
    id: 'kukai-demo-senku',
    name: '秋の雅句会',
    detail: '秋の情景を詠んだ句を募集中。選句フェーズです。',
    hostId: 'user-demo',
    toukuLimit: 1,
    toukuDeadline: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    senkuDeadline,
    isPublic: true,
    isClosed: false,
    toukuOverAction: 'EXCLUDE',
    senkuOverAction: 'FORCE',
    sen: [
      { id: 'sen-a', name: '特選', limit: 1, score: 3 },
      { id: 'sen-b', name: '並選', limit: 2, score: 1 },
    ],
    phase: 'SENKU',
    participants: ['user-demo', 'user-demo2', 'ai-basho', 'ai-akiko', 'ai-sosei', 'ai-reiko', 'ai-ryusei'],
    haikus: [
      { id: 'h1', authorId: 'user-demo', text: '秋暮れや　古寺の鐘に　溶ける雲', order: 1, isConfirmed: true },
      { id: 'h2', authorId: 'user-demo2', text: '紅葉踏む　音のひとつも　惜しまれて', order: 2, isConfirmed: true },
      { id: 'h_senku_3', authorId: 'ai-basho', text: 'つくつくほうし　遠のきゆけり　秋の空', order: 3, isConfirmed: true },
      { id: 'h_senku_4', authorId: 'ai-akiko', text: '風立ちぬ　落ち葉の舞いに　道迷う', order: 4, isConfirmed: true },
      { id: 'h_senku_5', authorId: 'ai-sosei', text: '月明かり　湖面に揺れる　枯れ芦', order: 5, isConfirmed: true },
      { id: 'h_senku_6', authorId: 'ai-reiko', text: '秋刀魚焼く　煙たなびく　路地の奥', order: 6, isConfirmed: true },
      { id: 'h_senku_7', authorId: 'ai-ryusei', text: '秋の川　急ぎの水も　みな海へ', order: 7, isConfirmed: true },
    ],
    selections: [],
    inviteCode: 'AKIAKU1',
    createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  };

  const mockKukaiKekka: Kukai = {
    id: 'kukai-demo-kekka',
    name: '春の句会 2026',
    detail: '春の句会の結果発表です。',
    hostId: 'user-demo2',
    toukuLimit: 1,
    isPublic: true,
    isClosed: false,
    toukuOverAction: 'EXCLUDE',
    senkuOverAction: 'FORCE',
    sen: [
      { id: 'sen-x', name: '特選', limit: 1, score: 3 },
      { id: 'sen-y', name: '並選', limit: 2, score: 1 },
    ],
    phase: 'KEKKA',
    participants: ['user-demo', 'user-demo2', 'ai-reiko', 'ai-akiko', 'ai-sosei', 'ai-basho'],
    haikus: [
      { id: 'h3', authorId: 'user-demo', text: '花びらや　水面に描く　儚き夢', order: 1, isConfirmed: true },
      { id: 'h4', authorId: 'user-demo2', text: '春暁や　遠き山並み　にじむ霞', order: 2, isConfirmed: true },
      { id: 'h_kekka_5', authorId: 'ai-reiko', text: '桜散る　午後の静けさ　ひとり座す', order: 3, isConfirmed: true },
      { id: 'h_kekka_6', authorId: 'ai-akiko', text: 'ひとひらの　桜が誘う　旅心', order: 4, isConfirmed: true },
      { id: 'h_kekka_7', authorId: 'ai-sosei', text: '満開や　星も集まる　夜の宴', order: 5, isConfirmed: true },
    ],
    selections: [
      { id: 's1', selectorId: 'user-demo2', haikuId: 'h3', senId: 'sen-x', senName: '特選', score: 3, comment: '花びらと水面の対比が美しい。心に響く一句。', isConfirmed: true },
      { id: 's2', selectorId: 'user-demo', haikuId: 'h4', senId: 'sen-x', senName: '特選', score: 3, comment: '春暁の霞に山並みが溶け込む幻想的な情景。', isConfirmed: true },
      { id: 's3', selectorId: 'ai-reiko', haikuId: 'h3', senId: 'sen-y', senName: '並選', score: 1, comment: '儚い夢という言葉が春の季語と響き合っている。', isConfirmed: true },
      { id: 's4', selectorId: 'ai-akiko', haikuId: 'h_kekka_5', senId: 'sen-x', senName: '特選', score: 3, comment: '静けさの中の孤独が凛としていて美しいです。', isConfirmed: true },
      { id: 's5', selectorId: 'ai-sosei', haikuId: 'h_kekka_6', senId: 'sen-x', senName: '特選', score: 3, comment: '旅心が桜の一ひらによって触発される描写が良い。', isConfirmed: true },
      { id: 's6', selectorId: 'ai-basho', haikuId: 'h4', senId: 'sen-y', senName: '並選', score: 1, comment: '遠き山並みの表現に広がりを感じます。', isConfirmed: true },
      { id: 's7', selectorId: 'user-demo', haikuId: 'h_kekka_7', senId: 'sen-y', senName: '並選', score: 1, comment: '満開の夜に星が集まる賑やかさが目に浮かぶ。', isConfirmed: true },
      { id: 's8', selectorId: 'user-demo2', haikuId: 'h_kekka_5', senId: 'sen-y', senName: '並選', score: 1, comment: 'お茶を飲みながらひとり静かに眺める景が良い。', isConfirmed: true },
    ],
    inviteCode: 'HARU2026',
    createdAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  };

  saveKukais([mockKukai, mockKukaiSenku, mockKukaiKekka]);
  localStorage.setItem('kukai_initialized', 'true');
}
