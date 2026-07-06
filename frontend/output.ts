import React, { useState, useEffect, useMemo } from 'react';
import { 
  Lock, UserPlus, LogIn, LogOut, Database, Terminal, FileCode, CheckSquare, 
  Trash, Plus, ShieldCheck, Key, RefreshCw, Layout, Server, AlertCircle, CheckCircle, Copy, Info, Cpu, Network, Check, Mail, ExternalLink,
  BookOpen, PlusCircle, Search, User, Edit3, Heart, Award, ArrowRight, Settings, AlertTriangle, Users, FileText
} from 'lucide-react';

// === MOCK DATABASE & LOGGING SYSTEM (MySQL 8.4 / Django DB State) ===
const INITIAL_USERS = [
  { user_id: "U001", mailaddress: "demo@kukai-app.jp", password: "$2a$10$vI8aWBnW3fID.RtOeRy34.9N3TI74vy.eK.2GZ6hE8a264aDuyGKS", user_name: "松尾芭蕉", del_flg: 0, create_time: "2026-07-03 10:00:00" },
  { user_id: "U002", mailaddress: "sora@kukai-app.jp", password: "$2a$10$vI8aWBnW3fID.RtOeRy34.9N3TI74vy.eK.2GZ6hE8a264aDuyGKS", user_name: "河合曾良", del_flg: 0, create_time: "2026-07-03 11:00:00" }
];

const INITIAL_USER_REGS = []; 

const INITIAL_KUKAIS = [
  { kukai_id: "K001", host_user: "U001", kukai_name: "奥の細道 旅立ちの句会", max_people: 10, touku_deadline_time: "2026-07-10 18:00:00", senku_deadline_time: "2026-07-11 18:00:00", senja_kbn: 1, create_time: "2026-07-03 12:00:00" }
];

const INITIAL_KUKAI_POINTS = [
  { point_id: "P001", kukai_id: "K001", point_name: "特選", max_select: 1, point: 3 },
  { point_id: "P002", kukai_id: "K001", point_name: "並選", max_select: 2, point: 1 }
];

const INITIAL_HAIKUS = [
  { haiku_id: "H0000001", user_id: "U001", kukai_id: "K001", haiku: "行く春や 鳥啼き魚の 目は泪", create_time: "2026-07-03 13:00:00" },
  { haiku_id: "H0000002", user_id: "U002", kukai_id: "K001", haiku: "草の戸も 住み替わる代ぞ 雛の家", create_time: "2026-07-03 13:15:00" }
];

const INITIAL_SENS = [
  { sen_id: "S0000001", kukai_id: "K001", haiku_id: "H0000002", user_id: "U001", point_id: "P001", sen: "住み替わる代という表現に、旅立ちの情感と新生活の瑞々しさが絶妙に表現されています。", create_time: "2026-07-03 14:00:00" }
];

// === NEXT.JS + DJANGO REST FRAMEWORK SOURCE CODE REPOSITORY ===
const PROJECT_FILES = {
  "db/schema.sql": `-- MySQL 8.4 (Amazon RDS) データベース設計・DDL定義完全準拠

CREATE DATABASE IF NOT EXISTS web_kukai_db CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE web_kukai_db;

-- 1. ユーザマスタ (TB_USER)
CREATE TABLE TB_USER (
  user_id VARCHAR(4) NOT NULL COMMENT 'ユーザID (U001〜順次自動採番)',
  password VARCHAR(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL COMMENT 'ハッシュ化パスワード (BCrypt)',
  mailaddress VARCHAR(40) NOT NULL COMMENT 'メールアドレス',
  user_name VARCHAR(40) NOT NULL COMMENT '表示用ユーザ名/俳人名',
  del_flg INT(1) NOT NULL DEFAULT 0 COMMENT '削除フラグ (0:未削除, 1:退会申請済・30日間留保中)',
  create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '作成日時',
  update_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新日時',
  PRIMARY KEY (user_id),
  UNIQUE KEY uq_tb_user_mail (mailaddress)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='ユーザマスタ';

-- 2. ユーザ新規登録テーブル (TB_USER_REG)
CREATE TABLE TB_USER_REG (
  reg_id INT(6) AUTO_INCREMENT NOT NULL COMMENT '登録ID',
  mailaddress VARCHAR(100) NOT NULL COMMENT '仮登録メールアドレス',
  token VARCHAR(64) NOT NULL COMMENT '本人確認トークン',
  expire_time DATETIME NOT NULL COMMENT 'トークン有効期限 (24時間)',
  create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '仮登録作成日時',
  PRIMARY KEY (reg_id),
  UNIQUE KEY uq_tb_user_reg_token (token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='ユーザ新規登録仮テーブル';

-- 3. 句会テーブル (TB_KUKAI)
CREATE TABLE TB_KUKAI (
  kukai_id VARCHAR(4) NOT NULL COMMENT '句会ID (K001〜自動採番)',
  host_user VARCHAR(4) NOT NULL COMMENT '開催者ユーザID (TB_USER.user_id)',
  kukai_name VARCHAR(100) NOT NULL COMMENT '句会名称',
  max_people INT(3) NOT NULL DEFAULT 10 COMMENT '参加定員人数上限',
  touku_deadline_time DATETIME NOT NULL COMMENT '投句締切日時',
  senku_deadline_time DATETIME NOT NULL COMMENT '選句締切日時',
  senja_kbn INT(1) NOT NULL DEFAULT 1 COMMENT '選者区分 (1:全員選者, 2:特定のユーザ)',
  create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (kukai_id),
  CONSTRAINT fk_tb_kukai_host FOREIGN KEY (host_user) REFERENCES TB_USER (user_id),
  INDEX idx_tb_kukai_deadline (touku_deadline_time, senku_deadline_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='句会管理テーブル';

-- 4. 句会得点テーブル (TB_KUKAI_POINT)
CREATE TABLE TB_KUKAI_POINT (
  point_id VARCHAR(4) NOT NULL COMMENT '得点枠ID (P001, P002...)',
  kukai_id VARCHAR(4) NOT NULL COMMENT '対象句会ID',
  point_name VARCHAR(10) NOT NULL COMMENT '得点枠名 (特選、並選等)',
  max_select INT(2) NOT NULL DEFAULT 0 COMMENT '上限選択可能数',
  point INT(2) NOT NULL DEFAULT 0 COMMENT '加算配点値',
  create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (point_id, kukai_id),
  CONSTRAINT fk_tb_kukai_point_kukai FOREIGN KEY (kukai_id) REFERENCES TB_KUKAI (kukai_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='句会得点配点マスタ';

-- 5. 俳句テーブル (TB_HAIKU)
CREATE TABLE TB_HAIKU (
  haiku_id VARCHAR(8) NOT NULL COMMENT '俳句識別ID (H0000001〜順次自動採番)',
  user_id VARCHAR(4) NOT NULL COMMENT '投句者ユーザID',
  kukai_id VARCHAR(4) NOT NULL COMMENT '対象句会ID',
  haiku VARCHAR(40) NOT NULL COMMENT '俳句本文 (五・七・五全角入力)',
  create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (haiku_id),
  UNIQUE KEY uq_tb_haiku_user_kukai (user_id, kukai_id),
  CONSTRAINT fk_tb_haiku_user FOREIGN KEY (user_id) REFERENCES TB_USER (user_id),
  CONSTRAINT fk_tb_haiku_kukai FOREIGN KEY (kukai_id) REFERENCES TB_KUKAI (kukai_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='俳句投句トランザクションテーブル';

-- 6. 句会選テーブル (TB_SEN)
CREATE TABLE TB_SEN (
  sen_id VARCHAR(8) NOT NULL COMMENT '選識別ID (S0000001〜順次自動採番)',
  kukai_id VARCHAR(4) NOT NULL COMMENT '句会ID',
  haiku_id VARCHAR(8) NOT NULL COMMENT '選句対象の俳句ID',
  user_id VARCHAR(4) NOT NULL COMMENT '選者ユーザID',
  point_id VARCHAR(4) NOT NULL COMMENT '評価点区分ID',
  sen TEXT NULL COMMENT '選評コメント本文 (最大1000文字)',
  create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (sen_id),
  CONSTRAINT fk_tb_sen_kukai FOREIGN KEY (kukai_id) REFERENCES TB_KUKAI (kukai_id),
  CONSTRAINT fk_tb_sen_haiku FOREIGN KEY (haiku_id) REFERENCES TB_HAIKU (haiku_id),
  CONSTRAINT fk_tb_sen_user FOREIGN KEY (user_id) REFERENCES TB_USER (user_id),
  CONSTRAINT fk_tb_sen_point FOREIGN KEY (point_id, kukai_id) REFERENCES TB_KUKAI_POINT (point_id, kukai_id),
  INDEX idx_tb_sen_haiku_point (haiku_id, point_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='句会選句結果テーブル';`,

  "backend/kukai_api/models.py": `from django.db import models
from django.utils import timezone

class TbUser(models.Model):
    user_id = models.CharField(primary_key=True, max_length=4, db_column='user_id')
    password = models.CharField(max_length=60, db_column='password')  # Character set utf8mb4_bin in MySQL
    mailaddress = models.EmailField(max_length=40, unique=True, db_column='mailaddress')
    user_name = models.CharField(max_length=40, db_column='user_name')
    del_flg = models.IntegerField(default=0, db_column='del_flg')  # 0: Active, 1: Logical Deleted (Keep 30 days)
    create_time = models.DateTimeField(default=timezone.now, db_column='create_time')
    update_time = models.DateTimeField(auto_now=True, db_column='update_time')

    class Meta:
        db_table = 'TB_USER'

class TbUserReg(models.Model):
    reg_id = models.AutoField(primary_key=True, db_column='reg_id')
    mailaddress = models.EmailField(max_length=100, db_column='mailaddress')
    token = models.CharField(max_length=64, unique=True, db_column='token')
    expire_time = models.DateTimeField(db_column='expire_time')
    create_time = models.DateTimeField(default=timezone.now, db_column='create_time')

    class Meta:
        db_table = 'TB_USER_REG'

class TbKukai(models.Model):
    kukai_id = models.CharField(primary_key=True, max_length=4, db_column='kukai_id')
    host_user = models.ForeignKey(TbUser, on_delete=models.CASCADE, db_column='host_user')
    kukai_name = models.CharField(max_length=100, db_column='kukai_name')
    max_people = models.IntegerField(default=10, db_column='max_people')
    touku_deadline_time = models.DateTimeField(db_column='touku_deadline_time')
    senku_deadline_time = models.DateTimeField(db_column='senku_deadline_time')
    senja_kbn = models.IntegerField(default=1, db_column='senja_kbn')
    create_time = models.DateTimeField(default=timezone.now, db_column='create_time')
    update_time = models.DateTimeField(auto_now=True, db_column='update_time')

    class Meta:
        db_table = 'TB_KUKAI'

class TbKukaiPoint(models.Model):
    point_id = models.CharField(max_length=4, db_column='point_id')
    kukai = models.ForeignKey(TbKukai, on_delete=models.CASCADE, db_column='kukai_id')
    point_name = models.CharField(max_length=10, db_column='point_name')
    max_select = models.IntegerField(default=0, db_column='max_select')
    point = models.IntegerField(default=0, db_column='point')
    create_time = models.DateTimeField(default=timezone.now, db_column='create_time')
    update_time = models.DateTimeField(auto_now=True, db_column='update_time')

    class Meta:
        db_table = 'TB_KUKAI_POINT'
        unique_together = (('point_id', 'kukai'),)

class TbHaiku(models.Model):
    haiku_id = models.CharField(primary_key=True, max_length=8, db_column='haiku_id')
    user = models.ForeignKey(TbUser, on_delete=models.CASCADE, db_column='user_id')
    kukai = models.ForeignKey(TbKukai, on_delete=models.CASCADE, db_column='kukai_id')
    haiku = models.CharField(max_length=40, db_column='haiku')
    create_time = models.DateTimeField(default=timezone.now, db_column='create_time')
    update_time = models.DateTimeField(auto_now=True, db_column='update_time')

    class Meta:
        db_table = 'TB_HAIKU'
        unique_together = (('user', 'kukai'),)

class TbSen(models.Model):
    sen_id = models.CharField(primary_key=True, max_length=8, db_column='sen_id')
    kukai = models.ForeignKey(TbKukai, on_delete=models.CASCADE, db_column='kukai_id')
    haiku = models.ForeignKey(TbHaiku, on_delete=models.CASCADE, db_column='haiku_id')
    user = models.ForeignKey(TbUser, on_delete=models.CASCADE, db_column='user_id')
    point_id = models.CharField(max_length=4, db_column='point_id')
    sen = models.TextField(max_length=1000, null=True, blank=True, db_column='sen')
    create_time = models.DateTimeField(default=timezone.now, db_column='create_time')
    update_time = models.DateTimeField(auto_now=True, db_column='update_time')

    class Meta:
        db_table = 'TB_SEN'
`,

  "nextjs/src/app/signup/page.tsx": `"use client";

import { useState } from "react";
import Link from "next/link";

export default function SignUpPage() {
  const [email, setEmail] = useState("");
  const [userName, setUserName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:8000/api/v1/auth/register/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          mailaddress: email,
          user_name: userName
        }),
      });

      if (res.ok) {
        setSubmitted(true);
      } else {
        const errData = await res.json();
        setError(errData.errors ? errData.errors.join(", ") : errData.error || "仮登録に失敗しました。");
      }
    } catch (err) {
      setError("APIサーバーに接続できません。");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
        <div className="w-full max-w-md space-y-6 text-center bg-white p-8 rounded-2xl border shadow-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <svg className="h-8 w-8 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 19v-8.93a2 2 0 01.89-1.664l8-5.333a2 2 0 012.22 0l8 5.333A2 2 0 0121 10.07V19M3 19a2 2 0 002 2h14a2 2 0 002-2M3 19l6.75-4.5M21 19l-6.75-4.5M3 10l6.75 4.5M21 10l-6.75 4.5m0 0l-1.14.76a2 2 0 01-2.22 0l-1.14-.76" />
            </svg>
          </div>
          <h2 className="text-2xl font-black text-slate-900">仮登録メール送信完了</h2>
          <p className="text-sm text-slate-600 leading-relaxed font-semibold">
            メールアドレス宛てに本人確認リンクを送信しました。受信フォルダ内のURLからパスワードを設定して、本登録を完了させてください。
          </p>
          <div className="pt-4 border-t border-slate-100">
            <Link href="/login" className="text-sm font-bold text-indigo-600 hover:underline">ログイン画面に戻る</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h2 className="text-center text-3xl font-extrabold tracking-tight text-slate-950">新規仮登録</h2>
          <p className="mt-2 text-sm text-slate-500">表示名とメールアドレスを入力してください</p>
        </div>
        <div className="bg-white p-8 rounded-2xl border shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>}
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">俳人名 (表示用)</label>
              <input type="text" required value={userName} onChange={e => setUserName(e.target.value)} placeholder="例: 正岡子規" className="w-full px-4 py-3 border rounded-xl" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">メールアドレス</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="user@kukai-app.jp" className="w-full px-4 py-3 border rounded-xl" />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-all">
              {loading ? "仮登録処理中..." : "確認メールを送信"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}`
};

export default function App() {
  // --- DATABASE STATE IN MEMORY ---
  const [users, setUsers] = useState(INITIAL_USERS);
  const [userRegs, setUserRegs] = useState(INITIAL_USER_REGS); 
  const [kukaiList, setKukaiList] = useState(INITIAL_KUKAIS);
  const [kukaiPoints, setKukaiPoints] = useState(INITIAL_KUKAI_POINTS);
  const [haikus, setHaikus] = useState(INITIAL_HAIKUS);
  const [sens, setSens] = useState(INITIAL_SENS);

  // --- CLIENT ACTIVE CONTEXT (SPA Router & Settings) ---
  const [currentUserId, setCurrentUserId] = useState(null); 
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [currentPath, setCurrentPath] = useState("/login"); 
  const [flash, setFlash] = useState({ notice: "", alert: "" });
  const [outbox, setOutbox] = useState([]);
  
  // Util Static Terms Modal Accordion status
  const [ruleExpanded, setRuleExpanded] = useState(false);
  const [privacyExpanded, setPrivacyExpanded] = useState(false);

  // --- DETAILED STATE VIEW CONTROL ---
  const [selectedKukaiId, setSelectedKukaiId] = useState("K001");
  const [kukaiTab, setKukaiTab] = useState("touku"); 

  // --- DEV VIEW ---
  const [devTab, setDevTab] = useState("console"); 
  const [selectedFile, setSelectedFile] = useState("db/schema.sql");
  const [copyFeedback, setCopyFeedback] = useState(false);

  // --- INPUT STATES (Matching Specifications fields) ---
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  
  const [signupEmail, setSignupEmail] = useState("");
  const [signupName, setSignupName] = useState("");
  const [verifyUserName, setVerifyUserName] = useState(""); 
  const [verifyPassword, setVerifyPassword] = useState("");
  const [verifyPasswordConfirm, setVerifyPasswordConfirm] = useState("");
  const [verificationToken, setVerificationToken] = useState("");

  const [newKukaiName, setNewKukaiName] = useState("");
  const [newKukaiDeadline, setNewKukaiDeadline] = useState("2026-07-10 18:00:00");
  const [newHaikuText, setNewHaikuText] = useState("");

  const [selectedTokusen, setSelectedTokusen] = useState("");
  const [tokusenComment, setTokusenComment] = useState("");
  const [selectedNaisen, setSelectedNaisen] = useState([]);

  // --- SERVER LOGS (Django Output Format) ---
  const [logs, setLogs] = useState([
    { time: "12:54:01", type: "system", text: "Starting gunicorn 20.1.0 (Django REST Framework)" },
    { time: "12:54:02", type: "system", text: "Listening at: http://127.0.0.1:8000 (MySQL 8.4 Connected)" },
    { time: "12:54:03", type: "system", text: "Booting worker with pid: 48123" }
  ]);

  const currentUser = useMemo(() => {
    return users.find(u => u.user_id === currentUserId) || null;
  }, [users, currentUserId]);

  const addLog = (text, type = "info") => {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    setLogs(prev => [...prev, { time: timeStr, type, text }]);
  };

  const showFlash = (type, message) => {
    setFlash({ notice: type === "notice" ? message : "", alert: type === "alert" ? message : "" });
    setTimeout(() => {
      setFlash({ notice: "", alert: "" });
    }, 4000);
  };

  // BCrypt simulation loader
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/bcryptjs/2.4.3/bcrypt.min.js";
    script.async = true;
    script.onload = () => {
      addLog("[System] BCrypt.js (v2.4.3) 暗号ライブラリをロードしました。セキュアなパスワード処理が有効です。", "system");
    };
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const navigateTo = (path) => {
    addLog(`[Next.js Router] -> ${path}`, "system");
    if (["/dashboard", "/kukai-new", "/profile", "/withdraw-confirm"].includes(path) && !currentUserId) {
      addLog(`[Next.js Router] 認証が必要です。リダイレクトします。`, "error");
      setCurrentPath("/login");
      showFlash("alert", "ログインが必要です。");
    } else {
      setCurrentPath(path);
    }
  };

  // 1. 仮会員登録 (TB_USER_REG)
  const handleSignUpInit = (e) => {
    e.preventDefault();
    addLog(`[Next.js] POST /api/v1/auth/register/`, "system");

    const emailNorm = signupEmail.toLowerCase().trim();
    if (users.some(u => u.mailaddress === emailNorm && u.del_flg === 0)) {
      addLog(`[Django API] 409 Conflict: メールアドレスが既に存在します。`, "error");
      showFlash("alert", "このメールアドレスは既に登録されています。");
      return;
    }

    const token = `v_tok_${Math.random().toString(36).substring(2, 18)}`;
    
    // Create temp registration record (TB_USER_REG)
    const newReg = {
      reg_id: userRegs.length + 1,
      mailaddress: emailNorm,
      token: token,
      expire_time: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      create_time: new Date().toISOString()
    };

    addLog(`[MySQL] INSERT INTO TB_USER_REG (mailaddress, token, expire_time) VALUES ('${emailNorm}', '${token}', ...)`, "active_record");
    
    setUserRegs(prev => [...prev, newReg]);

    const linkUrl = `http://localhost:3000/verify?token=${token}`;
    const mailData = {
      id: outbox.length + 1,
      to: emailNorm,
      subject: "【Web句会システム】アカウントの本登録を完了させてください",
      token: token,
      url: linkUrl
    };

    setOutbox(prev => [mailData, ...prev]);
    addLog(`[Django Email] 仮登録メールを ${emailNorm} 宛に送信しました。`, "server");

    setSignupEmail("");
    setSignupName("");
    setCurrentPath("/signup-success");
    showFlash("notice", "仮登録メールを送信しました。受信トレイをご確認ください。");
  };

  // 2. メールリンク押下
  const handleOpenEmailLink = (emailItem) => {
    addLog(`[Next.js] User clicked verification link.`, "system");
    setVerificationToken(emailItem.token);
    setVerifyUserName("");
    setVerifyPassword("");
    setVerifyPasswordConfirm("");
    setCurrentPath("/verify");
  };

  // 3. 本登録 (TB_USER_REG -> TB_USER)
  const handleCompleteRegistration = (e) => {
    e.preventDefault();
    addLog(`[Next.js] POST /api/v1/auth/verify/`, "system");

    const hasLetter = /[a-zA-Z]/.test(verifyPassword);
    const hasNumber = /[0-9]/.test(verifyPassword);
    const hasMinLength = verifyPassword.length >= 8;

    if (!hasMinLength || !hasLetter || !hasNumber) {
      addLog(`[Django API] 400 Bad Request: パスワード要件違反`, "error");
      showFlash("alert", "パスワードは8文字以上で、英字と数字をそれぞれ1文字以上含む必要があります。");
      return;
    }

    if (verifyPassword !== verifyPasswordConfirm) {
      showFlash("alert", "パスワードと確認用入力が一致しません。");
      return;
    }

    const regData = userRegs.find(r => r.token === verificationToken);

    if (regData) {
      let secureHash = "$2a$10$FallbackDummyHashValueForBcrypt123";
      if (window.bcrypt) {
        addLog(`[DRF make_password] BCrypt(cost=10) を用いてパスワードを暗号化します。`, "system");
        const salt = window.bcrypt.genSaltSync(10);
        secureHash = window.bcrypt.hashSync(verifyPassword, salt);
        addLog(`[DRF make_password] 生成完了: ${secureHash}`, "server");
      }

      const nextId = `U${String(users.length + 1).padStart(3, '0')}`;
      
      const newUser = {
        user_id: nextId,
        mailaddress: regData.mailaddress,
        user_name: verifyUserName || "名無しの俳人",
        password: secureHash,
        del_flg: 0,
        create_time: new Date().toISOString()
      };

      // Transaction simulation
      addLog(`[MySQL] BEGIN;`, "active_record");
      addLog(`[MySQL] INSERT INTO TB_USER (user_id, mailaddress, user_name, password, del_flg) VALUES ('${nextId}', '${regData.mailaddress}', '${newUser.user_name}', '${secureHash}', 0);`, "active_record");
      addLog(`[MySQL] DELETE FROM TB_USER_REG WHERE token='${verificationToken}';`, "active_record");
      addLog(`[MySQL] COMMIT;`, "active_record");

      setUsers(prev => [...prev, newUser]);
      setUserRegs(prev => prev.filter(r => r.token !== verificationToken));

      const newSessionId = `JWT-${Math.random().toString(36).substring(3).toUpperCase()}`;
      setCurrentUserId(nextId);
      setCurrentSessionId(newSessionId);

      setOutbox(prev => prev.filter(e => e.token !== verificationToken));
      setCurrentPath("/dashboard");
      showFlash("notice", "本登録が完了し、マイページにログインしました！");
    } else {
      addLog(`[Django API] 400 Bad Request: Token not found or expired`, "error");
      showFlash("alert", "トークンが無効であるか、有効期限が切れています。");
    }
  };

  // 4. サインイン (BCrypt検証付き)
  const handleSignIn = (e) => {
    e.preventDefault();
    addLog(`[Next.js] POST /api/v1/auth/login/ parameters: { mailaddress: "${loginEmail}" }`, "system");
    addLog(`[Django] SELECT * FROM TB_USER WHERE mailaddress='${loginEmail}' AND del_flg=0 LIMIT 1;`, "active_record");

    const user = users.find(u => u.mailaddress === loginEmail.toLowerCase().trim() && u.del_flg === 0);

    if (user) {
      let isPasswordCorrect = false;
      
      if (window.bcrypt) {
        addLog(`[DRF check_password] 入力パスワードとハッシュの照合を開始...`, "server");
        try {
          isPasswordCorrect = window.bcrypt.compareSync(loginPassword, user.password);
        } catch(e) {
          isPasswordCorrect = (loginEmail.toLowerCase().trim() === "demo@kukai-app.jp" && loginPassword === "password123");
        }
        addLog(`[DRF check_password] 結果: ${isPasswordCorrect}`, "server");
      } else {
        isPasswordCorrect = (loginPassword === "password123");
      }

      if (isPasswordCorrect) {
        const sessId = `JWT-${Math.random().toString(36).substring(3).toUpperCase()}`;
        setCurrentUserId(user.user_id);
        setCurrentSessionId(sessId);
        setLoginEmail("");
        setLoginPassword("");
        setCurrentPath("/dashboard");
        showFlash("notice", `${user.user_name}様、ご入室ありがとうございます。`);
      } else {
        addLog(`[Django API] 401 Unauthorized: Invalid Password`, "error");
        showFlash("alert", "メールアドレスまたはパスワードが正しくありません。");
      }
    } else {
      addLog(`[Django API] 401 Unauthorized: User not found`, "error");
      showFlash("alert", "メールアドレスまたはパスワードが正しくありません。");
    }
  };

  // 5. サインアウト
  const handleSignOut = () => {
    setCurrentUserId(null);
    setCurrentSessionId(null);
    setCurrentPath("/login");
    showFlash("notice", "ログアウトしました。");
  };

  // 6. 退会機能 (del_flg=1)
  const handleWithdraw = () => {
    addLog(`[Next.js] POST /api/v1/user/withdraw/`, "system");
    addLog(`[MySQL] UPDATE TB_USER SET del_flg = 1 WHERE user_id = '${currentUserId}'`, "active_record");

    setUsers(prev => prev.map(u => u.user_id === currentUserId ? { ...u, del_flg: 1 } : u));
    
    setCurrentUserId(null);
    setCurrentSessionId(null);
    setCurrentPath("/login");
    showFlash("notice", "退会手続きが完了しました。データは30日後に物理削除されます。");
  };

  // 7. 投句
  const handleTouku = (e) => {
    e.preventDefault();
    if (!newHaikuText.trim()) return;

    addLog(`[Next.js] POST /api/v1/haikus/`, "system");

    if (haikus.some(h => h.kukai_id === selectedKukaiId && h.user_id === currentUserId)) {
      showFlash("alert", "この句会には既に投句しています。1人1句までのルールです。");
      return;
    }

    const nextHaikuId = `H${String(haikus.length + 1).padStart(7, '0')}`;
    const newHaiku = {
      haiku_id: nextHaikuId,
      user_id: currentUserId,
      kukai_id: selectedKukaiId,
      haiku: newHaikuText.trim(),
      create_time: new Date().toISOString()
    };

    addLog(`[MySQL] INSERT INTO TB_HAIKU (haiku_id, user_id, kukai_id, haiku) VALUES ('${nextHaikuId}', ...)`, "active_record");

    setHaikus(prev => [...prev, newHaiku]);
    setNewHaikuText("");
    showFlash("notice", "投句が正常に完了しました。");
  };

  // 8. 選句
  const handleSaveSenku = () => {
    if (!selectedTokusen) {
      showFlash("alert", "「特選」の句を1句選択してください。");
      return;
    }

    if (!tokusenComment.trim()) {
      showFlash("alert", "特選句には選評コメントが必要です。");
      return;
    }

    addLog(`[MySQL] DELETE FROM TB_SEN WHERE kukai_id='${selectedKukaiId}' AND user_id='${currentUserId}'`, "active_record");
    
    let tempSens = sens.filter(s => !(s.kukai_id === selectedKukaiId && s.user_id === currentUserId));

    const sId1 = `S${String(tempSens.length + 1).padStart(7, '0')}`;
    tempSens.push({
      sen_id: sId1, kukai_id: selectedKukaiId, haiku_id: selectedTokusen,
      user_id: currentUserId, point_id: "P001", sen: tokusenComment, create_time: new Date().toISOString()
    });

    selectedNaisen.forEach((haikuId) => {
      const sId2 = `S${String(tempSens.length + 1).padStart(7, '0')}`;
      tempSens.push({
        sen_id: sId2, kukai_id: selectedKukaiId, haiku_id: haikuId,
        user_id: currentUserId, point_id: "P002", sen: "", create_time: new Date().toISOString()
      });
    });

    addLog(`[MySQL] INSERT INTO TB_SEN (...) VALUES (...)`, "active_record");

    setSens(tempSens);
    showFlash("notice", "選句および選評をMySQLに記録しました。");
    setKukaiTab("results");
  };

  const toggleNaisen = (haikuId) => {
    if (selectedNaisen.includes(haikuId)) {
      setSelectedNaisen(prev => prev.filter(id => id !== haikuId));
    } else {
      if (selectedNaisen.length >= 2) {
        showFlash("alert", "並選は最大2句までしか選べません。");
        return;
      }
      setSelectedNaisen(prev => [...prev, haikuId]);
    }
  };

  // RESULTS CALCULATION
  const resultsTable = useMemo(() => {
    const kukaiHaikus = haikus.filter(h => h.kukai_id === selectedKukaiId);
    return kukaiHaikus.map(h => {
      const haikuSens = sens.filter(s => s.kukai_id === selectedKukaiId && s.haiku_id === h.haiku_id);
      let scoreSum = 0;
      let votesCount = 0;
      const comments = [];

      haikuSens.forEach(s => {
        const pt = kukaiPoints.find(kp => kp.kukai_id === selectedKukaiId && kp.point_id === s.point_id);
        const ptVal = pt ? pt.point : 0;
        scoreSum += ptVal;
        votesCount += 1;

        if (s.sen && s.sen.trim()) {
          const voter = users.find(u => u.user_id === s.user_id);
          comments.push({
            voter_name: voter ? voter.user_name : "名無しの選者",
            point_name: pt ? pt.point_name : "",
            text: s.sen
          });
        }
      });

      const author = users.find(u => u.user_id === h.user_id);

      return {
        haiku_id: h.haiku_id,
        haiku: h.haiku,
        author_name: author ? author.user_name : "不明の俳人",
        score: scoreSum,
        votes: votesCount,
        comments: comments
      };
    }).sort((a, b) => b.score - a.score);
  }, [haikus, sens, selectedKukaiId, kukaiPoints, users]);

  const handleCopyCode = () => {
    const textArea = document.createElement("textarea");
    textArea.value = PROJECT_FILES[selectedFile];
    document.body.appendChild(textArea);
    textArea.select();
    try { document.execCommand('copy'); setCopyFeedback(true); setTimeout(() => setCopyFeedback(false), 2000); } catch (err) {}
    document.body.removeChild(textArea);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-900 text-slate-100 font-sans antialiased">
      {/* HEADER SECTION (1.1 img_logo_header, btn_login_header, lnk_mypage) */}
      <header className="bg-slate-950 border-b border-slate-800 px-6 py-4 flex flex-wrap justify-between items-center gap-4 shrink-0 shadow-md">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigateTo(currentUserId ? "/dashboard" : "/login")}
            className="bg-emerald-600 p-2 rounded-xl text-white shadow-lg shadow-emerald-600/30 flex items-center justify-center cursor-pointer"
            id="img_logo_header"
          >
            <BookOpen className="w-6 h-6" />
          </button>
          <div>
            <h1 className="font-extrabold text-lg leading-tight flex items-center gap-2">
              Web句会システム
              <span className="text-[10px] bg-indigo-950 text-indigo-400 border border-indigo-800 px-2.5 py-0.5 rounded-full font-bold">
                Next.js 15 + DRF + MySQL
              </span>
            </h1>
            <p className="text-xs text-slate-400">画面項目定義・物理データベース設計完全準拠</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {currentUserId ? (
            <button 
              onClick={() => navigateTo("/profile")}
              className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1 cursor-pointer bg-slate-900/60 py-1.5 px-3 rounded-lg border border-slate-800"
              id="lnk_mypage"
            >
              <User className="w-3.5 h-3.5" />
              <span>{currentUser?.user_name}様</span>
            </button>
          ) : (
            <button 
              onClick={() => navigateTo("/login")}
              className="text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors py-1.5 px-4 rounded-lg cursor-pointer shadow shadow-indigo-600/20"
              id="btn_login_header"
            >
              ログイン
            </button>
          )}
        </div>
      </header>

      {/* SYSTEM RUNTIME CONTENT */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 p-5 overflow-hidden">
        
        {/* LEFT COMPONENT: NEXT.JS SPA VIEW */}
        <section className="lg:col-span-5 flex flex-col bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl h-[calc(100vh-140px)] min-h-[650px]">
          
          <div className="bg-slate-900 border-b border-slate-800 p-3 flex items-center gap-2 shrink-0">
            <div className="flex gap-1.5 mr-2">
              <span className="w-3 h-3 rounded-full bg-rose-500/80 block"></span>
              <span className="w-3 h-3 rounded-full bg-amber-500/80 block"></span>
              <span className="w-3 h-3 rounded-full bg-emerald-500/80 block"></span>
            </div>
            <div className="flex-1 bg-slate-950 rounded-lg px-3 py-1 flex items-center justify-between text-xs text-slate-400 border border-slate-800 font-mono">
              <span className="flex items-center gap-1.5">
                <span className="text-indigo-400 font-extrabold text-[10px]">NEXT.JS CLIENT</span>
                <span>localhost:3000{currentPath}</span>
              </span>
              <RefreshCw className="w-3.5 h-3.5 hover:rotate-180 transition-transform duration-500 cursor-pointer text-slate-500 hover:text-slate-300" />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto bg-slate-50 text-slate-800 p-6 flex flex-col justify-between relative select-none">
            
            {flash.notice && (
              <div className="absolute top-4 left-4 right-4 bg-indigo-50 border-l-4 border-indigo-600 text-indigo-900 p-4 rounded-xl shadow-lg flex items-start gap-3 animate-fade-in z-50">
                <CheckCircle className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <span className="text-sm font-semibold">{flash.notice}</span>
              </div>
            )}
            {flash.alert && (
              <div className="absolute top-4 left-4 right-4 bg-rose-50 border-l-4 border-rose-500 text-rose-900 p-4 rounded-xl shadow-lg flex items-start gap-3 animate-fade-in z-50">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <span className="text-sm font-semibold">{flash.alert}</span>
              </div>
            )}

            <div className="flex-1 flex flex-col justify-center">
              
              {/* PAGE 1: LOGIN (2.1 login screen) */}
              {currentPath === "/login" && (
                <div className="w-full max-w-sm mx-auto">
                  <div className="text-center mb-6">
                    <div className="inline-block bg-slate-900 text-white p-3.5 rounded-2xl mb-2 shadow-lg">
                      <BookOpen className="w-7 h-7 text-emerald-400" />
                    </div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">句会システム ログイン</h2>
                    <p className="text-xs text-slate-400 mt-1">メールアドレスによる安全認証</p>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xl">
                    <form onSubmit={handleSignIn} className="space-y-4" id="form_login">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5" id="lbl_mailaddress">メールアドレス</label>
                        <input 
                          type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder="demo@kukai-app.jp" 
                          id="txt_mailaddress"
                          className="w-full px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 transition-all bg-slate-50/50"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5" id="lbl_password">パスワード</label>
                        <input 
                          type="password" required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="••••••••" 
                          id="txt_password"
                          className="w-full px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 transition-all bg-slate-50/50"
                        />
                        <p className="text-[10px] text-slate-400 mt-1">デモ用: <code className="bg-slate-100 px-1 py-0.5 rounded font-bold">password123</code></p>
                      </div>
                      <button type="submit" id="btn_login_submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition-all shadow-md cursor-pointer">
                        ログインする
                      </button>
                    </form>
                  </div>
                  <p className="text-center text-xs text-slate-500 mt-6 font-medium">
                    初めてご利用の方： <button onClick={() => navigateTo("/signup")} className="text-indigo-600 font-bold hover:underline cursor-pointer">新規アカウント仮登録</button>
                  </p>
                </div>
              )}

              {/* PAGE 2: SIGNUP (2.2 signup screen) */}
              {currentPath === "/signup" && (
                <div className="w-full max-w-sm mx-auto">
                  <div className="text-center mb-6">
                    <div className="inline-block bg-emerald-600 text-white p-3.5 rounded-2xl mb-2 shadow-lg">
                      <UserPlus className="w-7 h-7" />
                    </div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">句会 新規仮登録</h2>
                    <p className="text-xs text-slate-400 mt-1">TB_USER_REG テーブルを利用した一時登録</p>
                  </div>

                  <div className="bg-white p-8 rounded-2xl border shadow-xl">
                    <form onSubmit={handleSignUpInit} className="space-y-4" id="form_signup">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5" id="lbl_signup_mail">メールアドレス</label>
                        <input 
                          type="email" required value={signupEmail} onChange={(e) => setSignupEmail(e.target.value)}
                          placeholder="new_user@kukai-app.jp" 
                          id="txt_signup_mail"
                          className="w-full px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 transition-all bg-slate-50/50"
                        />
                      </div>
                      <button type="submit" id="btn_signup_submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-all shadow-md cursor-pointer">
                        確認メールを送信する
                      </button>
                    </form>
                  </div>
                  <p className="text-center text-xs text-slate-500 mt-6 font-medium">
                    登録済みの方： <button onClick={() => navigateTo("/login")} className="text-indigo-600 font-bold hover:underline cursor-pointer">ログイン</button>
                  </p>
                </div>
              )}

              {/* PAGE 3: SIGNUP SUCCESS */}
              {currentPath === "/signup-success" && (
                <div className="w-full max-w-sm mx-auto text-center space-y-6 bg-white p-8 rounded-2xl border shadow-xl">
                  <Mail className="w-16 h-16 text-indigo-600 mx-auto animate-bounce" />
                  <h2 className="text-2xl font-black text-slate-900">仮登録メールを送信しました</h2>
                  <p className="text-sm text-slate-600 font-semibold leading-relaxed">
                    本人確認リンクを送信しました。リンクを開いてパスワードを設定し、本登録を完了してください。
                  </p>
                  <p className="text-xs text-slate-400 bg-slate-50 p-2.5 border rounded-xl leading-relaxed">
                    ※ 画面右下に表示される「模擬メール受信トレイ」から確認用URLを実行して進んでください。
                  </p>
                  <button onClick={() => navigateTo("/login")} className="text-sm font-bold text-indigo-600 hover:underline cursor-pointer">ログイン画面へ戻る</button>
                </div>
              )}

              {/* PAGE 4: VERIFY /本登録 (2.3 set password / verify screen) */}
              {currentPath === "/verify" && (
                <div className="w-full max-w-md mx-auto">
                  <div className="text-center mb-6">
                    <Key className="w-10 h-10 text-indigo-600 mx-auto mb-2" />
                    <h2 className="text-2xl font-black text-slate-900">本登録情報の設定</h2>
                    <p className="text-xs text-slate-400 mt-1">パスワードを安全にハッシュ化（BCrypt）します</p>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border shadow-xl">
                    <form onSubmit={handleCompleteRegistration} className="space-y-4" id="form_verify">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1.5" id="lbl_verify_username">表示用の俳人名</label>
                        <input 
                          type="text" required value={verifyUserName} onChange={(e) => setVerifyUserName(e.target.value)}
                          placeholder="例: 正岡子規" 
                          id="txt_verify_username"
                          className="w-full px-4 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 bg-slate-50/50"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1.5" id="lbl_verify_password">パスワード (8文字以上・英数字混在)</label>
                        <input 
                          type="password" required value={verifyPassword} onChange={(e) => setVerifyPassword(e.target.value)}
                          placeholder="••••••••" 
                          id="txt_verify_password"
                          className="w-full px-4 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 bg-slate-50/50"
                        />
                        <p className="text-[10px] text-slate-400 mt-1">※ セキュリティ向上のため英字・数字をそれぞれ1文字以上必要とします</p>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1.5" id="lbl_verify_password_confirm">パスワードの確認</label>
                        <input 
                          type="password" required value={verifyPasswordConfirm} onChange={(e) => setVerifyPasswordConfirm(e.target.value)}
                          placeholder="••••••••" 
                          id="txt_verify_password_confirm"
                          className="w-full px-4 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 bg-slate-50/50"
                        />
                      </div>
                      <button type="submit" id="btn_verify_submit" className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl shadow-md cursor-pointer">本登録を完了してログイン</button>
                    </form>
                  </div>
                </div>
              )}

              {/* PAGE 5: DASHBOARD (2.4 dashboard screen) */}
              {currentPath === "/dashboard" && currentUserId && (
                <div className="space-y-5">
                  <div className="flex justify-between items-center bg-white p-4 rounded-2xl border shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center font-black text-lg">
                        俳
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900">{currentUser?.user_name}様</p>
                        <p className="text-[10px] text-slate-400 font-mono font-bold">ID: {currentUser?.user_id}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => navigateTo("/profile")} className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"><Settings className="w-5 h-5" /></button>
                      <button onClick={handleSignOut} className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-xl font-bold border border-rose-100 cursor-pointer"><LogOut className="w-3.5 h-3.5" /><span>ログアウト</span></button>
                    </div>
                  </div>

                  {/* KUKAI SELECT (2.4 items) */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                    <div className="flex-1">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1" id="lbl_kukai_select_title">参加中の句会 (TB_KUKAI)</label>
                      <select 
                        value={selectedKukaiId}
                        onChange={(e) => {
                          setSelectedKukaiId(e.target.value);
                          setKukaiTab("touku");
                          setSelectedTokusen("");
                          setTokusenComment("");
                          setSelectedNaisen([]);
                        }}
                        id="sel_kukai"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 font-bold"
                      >
                        {kukaiList.map(k => (
                          <option key={k.kukai_id} value={k.kukai_id}>{k.kukai_name}</option>
                        ))}
                      </select>
                    </div>
                    <button 
                      onClick={() => navigateTo("/kukai-new")}
                      className="bg-slate-950 hover:bg-slate-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md transition-all self-end cursor-pointer"
                      id="btn_create_kukai"
                    >
                      <PlusCircle className="w-4 h-4 text-emerald-400" />
                      <span>新規句会を開催</span>
                    </button>
                  </div>

                  {/* WORKSPACE APP TABS */}
                  <div className="bg-white rounded-2xl border shadow-md overflow-hidden" id="area_kukai_details">
                    <div className="bg-slate-50/50 border-b border-slate-200 grid grid-cols-3 text-center">
                      <button onClick={() => setKukaiTab("touku")} className={`py-3.5 text-xs font-bold border-b-2 ${kukaiTab === "touku" ? "border-slate-900 text-slate-900" : "border-transparent text-slate-400"}`} id="tab_touku">1. 投句</button>
                      <button onClick={() => setKukaiTab("senku")} className={`py-3.5 text-xs font-bold border-b-2 ${kukaiTab === "senku" ? "border-slate-900 text-slate-900" : "border-transparent text-slate-400"}`} id="tab_senku">2. 選句</button>
                      <button onClick={() => setKukaiTab("results")} className={`py-3.5 text-xs font-bold border-b-2 ${kukaiTab === "results" ? "border-slate-900 text-slate-900" : "border-transparent text-slate-400"}`} id="tab_results">3. 結果</button>
                    </div>

                    {/* TAB: TOUKU */}
                    {kukaiTab === "touku" && (
                      <div className="p-5 space-y-4" id="section_touku">
                        {haikus.some(h => h.kukai_id === selectedKukaiId && h.user_id === currentUserId) ? (
                          <div className="bg-slate-50 border border-dashed rounded-xl p-6 text-center text-slate-500">
                            <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                            <p className="text-sm font-bold text-slate-700">投句は完了しています</p>
                          </div>
                        ) : (
                          <form onSubmit={handleTouku} className="space-y-3" id="form_touku">
                            <label className="block text-xs font-bold text-slate-500" id="lbl_haiku_input">五・七・五の投句 (全角スペース推奨)</label>
                            <input 
                              type="text" required value={newHaikuText} onChange={(e) => setNewHaikuText(e.target.value)}
                              placeholder="例: 古池や 蛙飛びこむ 水の音"
                              id="txt_haiku"
                              className="w-full bg-slate-50 border rounded-xl px-4 py-3 text-lg font-serif tracking-wider"
                            />
                            <button type="submit" id="btn_touku_submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer">作品を提出する (MySQLへ格納)</button>
                          </form>
                        )}
                      </div>
                    )}

                    {/* TAB: SENKU */}
                    {kukaiTab === "senku" && (
                      <div className="p-5 space-y-4" id="section_senku">
                        <h4 className="text-xs font-bold text-slate-500 uppercase" id="lbl_candidate_haikus">投句された作品一覧 (匿名化中)</h4>
                        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                          {haikus.filter(h => h.kukai_id === selectedKukaiId).map(h => {
                            const isTokusen = selectedTokusen === h.haiku_id;
                            const isNaisen = selectedNaisen.includes(h.haiku_id);
                            return (
                              <div key={h.haiku_id} className={`p-4 rounded-xl border ${isTokusen ? 'bg-amber-50/50 border-amber-300' : isNaisen ? 'bg-indigo-50/50 border-indigo-300' : 'bg-slate-50'}`}>
                                <p className="font-serif text-base font-bold mb-3">{h.haiku}</p>
                                <div className="flex gap-2 text-xs">
                                  <button onClick={() => { setSelectedTokusen(h.haiku_id); setSelectedNaisen(prev => prev.filter(id => id !== h.haiku_id)); }} className={`px-3 py-1 rounded-lg border font-bold cursor-pointer ${isTokusen ? 'bg-amber-600 text-white' : 'bg-white'}`}>特選 (+3)</button>
                                  <button onClick={() => toggleNaisen(h.haiku_id)} disabled={isTokusen} className={`px-3 py-1 rounded-lg border font-bold cursor-pointer ${isNaisen ? 'bg-indigo-600 text-white' : 'bg-white'}`}>並選 (+1)</button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        {selectedTokusen && (
                          <div className="bg-amber-50/40 p-4 rounded-xl border border-amber-200">
                            <label className="block text-xs font-bold text-amber-950 mb-2" id="lbl_senpyo_comment">特選の選評コメント (必須)</label>
                            <textarea id="txt_senpyo" value={tokusenComment} onChange={(e) => setTokusenComment(e.target.value)} placeholder="この作品を選んだ理由を入力してください。" className="w-full border rounded-xl p-3 text-xs min-h-[70px]" />
                          </div>
                        )}
                        <button onClick={handleSaveSenku} id="btn_senku_submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer">選句・選評を保存する</button>
                      </div>
                    )}

                    {/* TAB: RESULTS */}
                    {kukaiTab === "results" && (
                      <div className="p-5 space-y-4" id="section_results">
                        <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                          {resultsTable.map((res, index) => (
                            <div key={res.haiku_id} className="bg-slate-50 border p-4 rounded-xl relative">
                              <div className="absolute top-0 right-0 bg-slate-900 text-white text-[10px] font-black px-3 py-1 rounded-bl-xl">{index + 1}位 ({res.score}点)</div>
                              <p className="font-serif text-lg font-extrabold pr-16">{res.haiku}</p>
                              <p className="text-[11px] text-indigo-600 font-bold mt-2">作者: {res.author_name}</p>
                              {res.comments.length > 0 && (
                                <div className="border-t pt-2.5 mt-3 space-y-2">
                                  {res.comments.map((comment, ci) => (
                                    <div key={ci} className="bg-white p-2.5 rounded-lg border text-[11px]">
                                      <div className="flex justify-between font-bold mb-1"><span className="text-slate-500">選評者: {comment.voter_name}</span><span className="text-amber-600">{comment.point_name}</span></div>
                                      <p>「{comment.text}」</p>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* CREATE KUKAI FORM PAGE */}
              {currentPath === "/kukai-new" && currentUserId && (
                <div className="w-full max-w-sm mx-auto">
                  <div className="text-center mb-6">
                    <PlusCircle className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
                    <h2 className="text-2xl font-black text-slate-900">句会の新規開催</h2>
                  </div>
                  <div className="bg-white p-6 rounded-2xl border shadow-xl">
                    <form onSubmit={handleCreateKukai} className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">句会名称 (kukai_name)</label>
                        <input type="text" required value={newKukaiName} onChange={e => setNewKukaiName(e.target.value)} placeholder="例: 嵐山 奉納句会" className="w-full px-3 py-2 border rounded-xl" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">投句締切日時</label>
                        <input type="text" required value={newKukaiDeadline} onChange={e => setNewKukaiDeadline(e.target.value)} className="w-full px-3 py-2 border rounded-xl font-mono text-xs" />
                      </div>
                      <div className="flex gap-2">
                        <button type="submit" className="flex-1 bg-indigo-600 text-white font-bold py-2 rounded-xl text-xs cursor-pointer">句会を作成する</button>
                        <button type="button" onClick={() => navigateTo("/dashboard")} className="bg-slate-100 text-slate-700 font-bold px-3 rounded-xl text-xs cursor-pointer border">戻る</button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* PROFILE SETTINGS PAGE (2.5 Profile Settings Screen) */}
              {currentPath === "/profile" && currentUserId && (
                <div className="w-full max-w-sm mx-auto">
                  <h2 className="text-2xl font-black text-slate-900 text-center mb-6">アカウント設定</h2>
                  <div className="bg-white p-6 rounded-2xl border shadow-xl space-y-6">
                    <div className="space-y-2 text-xs border-b pb-4">
                      <div className="flex justify-between"><span className="text-slate-400 font-bold">現在の俳人名:</span><span className="font-bold text-slate-800">{currentUser?.user_name}</span></div>
                      <div className="flex justify-between"><span className="text-slate-400 font-bold">メールアドレス:</span><span className="font-mono text-slate-800">{currentUser?.mailaddress}</span></div>
                    </div>
                    
                    <button 
                      onClick={() => navigateTo("/withdraw-confirm")}
                      className="w-full bg-rose-50 text-rose-600 hover:bg-rose-100 transition-all font-bold py-2.5 rounded-xl text-xs border border-rose-200 cursor-pointer block text-center"
                      id="btn_withdraw_request"
                    >
                      退会手続きへ進む
                    </button>
                    
                    <button onClick={() => navigateTo("/dashboard")} className="w-full bg-slate-950 text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer">ダッシュボードに戻る</button>
                  </div>
                </div>
              )}

              {/* WITHDRAW CONFIRM SCREEN (2.15 withdraw screen) */}
              {currentPath === "/withdraw-confirm" && currentUserId && (
                <div className="w-full max-w-md mx-auto">
                  <div className="text-center mb-6">
                    <AlertTriangle className="w-12 h-12 text-rose-600 mx-auto mb-2 animate-pulse" />
                    <h2 className="text-2xl font-black text-slate-900">本当に退会しますか？</h2>
                  </div>
                  <div className="bg-white p-6 rounded-2xl border shadow-xl space-y-5">
                    <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl space-y-3" id="lbl_withdraw_warning">
                      <p className="text-xs text-rose-950 font-bold leading-relaxed">
                        【注意】退会手続きを申請すると、システムに即時アクセスできなくなりますが、物理削除の執行までに<strong>30日間の留保期間</strong>が設けられます。この期間が終了すると、すべての投句履歴、選句データ、ユーザー情報はMySQLから安全に完全に物理抹消されます。
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={handleWithdraw} 
                        id="btn_withdraw_confirm" 
                        className="flex-1 bg-rose-600 hover:bg-rose-500 text-white font-bold py-3 rounded-xl text-xs cursor-pointer shadow-md shadow-rose-600/10"
                      >
                        退会を完了する (30日留保)
                      </button>
                      <button 
                        onClick={() => navigateTo("/profile")} 
                        className="bg-slate-100 text-slate-700 font-bold px-4 rounded-xl text-xs cursor-pointer border"
                      >
                        キャンセル
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STATICS: TERMS & POLICY SCREEN (2.14 static documents screen) */}
              {currentPath === "/terms" && (
                <div className="w-full max-w-lg mx-auto" id="lbl_doc_body">
                  <h2 className="text-2xl font-black text-slate-900 text-center mb-6">利用規約 ＆ プライバシーポリシー</h2>
                  <div className="bg-white p-6 rounded-2xl border shadow-xl space-y-4">
                    
                    {/* ACCORDION 1: TERMS OF USE */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <button 
                        onClick={() => setRuleExpanded(!ruleExpanded)}
                        className="w-full bg-slate-50 text-left p-4 font-bold text-xs flex justify-between items-center text-slate-800 focus:outline-none"
                      >
                        <span>利用規約について</span>
                        <span>{ruleExpanded ? "▲" : "▼"}</span>
                      </button>
                      {ruleExpanded && (
                        <div className="p-4 text-xs text-slate-600 leading-relaxed border-t border-slate-200 max-h-[150px] overflow-y-auto">
                          本規約は、Web句会システムをご利用されるすべてのユーザーに適用されます。第三者を誹謗中傷する表現、公序良俗に反する作品の投句は固く禁止いたします。運営事務局の監査により不適切と判断された句は強制削除の対象となります。
                        </div>
                      )}
                    </div>

                    {/* ACCORDION 2: PRIVACY POLICY */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <button 
                        onClick={() => setPrivacyExpanded(!privacyExpanded)}
                        className="w-full bg-slate-50 text-left p-4 font-bold text-xs flex justify-between items-center text-slate-800 focus:outline-none"
                      >
                        <span>プライバシーポリシーについて</span>
                        <span>{privacyExpanded ? "▲" : "▼"}</span>
                      </button>
                      {privacyExpanded && (
                        <div className="p-4 text-xs text-slate-600 leading-relaxed border-t border-slate-200 max-h-[150px] overflow-y-auto">
                          本システムは、ユーザーのメールアドレスおよびパスワードを安全に暗号化（BCrypt）してMySQLデータベース（Amazon RDS環境想定）に保存します。お預かりした情報は本人認証にのみ使用し、第三者に提供・開示することは一切ありません。
                        </div>
                      )}
                    </div>

                    <button 
                      onClick={() => navigateTo("/login")} 
                      id="btn_close_doc" 
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-xl text-xs transition-all text-center cursor-pointer block"
                    >
                      閉じて戻る
                    </button>
                  </div>
                </div>
              )}

            </div>

            {/* MOCK INBOX */}
            {outbox.length > 0 && (
              <div className="mt-4 bg-slate-900 text-slate-100 p-4 rounded-2xl border border-slate-800 shadow-xl shrink-0">
                <div className="flex justify-between border-b border-slate-800 pb-2 mb-3">
                  <span className="text-xs font-bold text-indigo-400 flex items-center gap-1.5"><Mail className="w-4 h-4" /><span>模擬メール受信トレイ</span></span>
                </div>
                <div className="space-y-3">
                  {outbox.map(email => (
                    <div key={email.id} className="bg-slate-950 p-3 rounded-xl border border-slate-850 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-[11px] font-bold">宛先: {email.to}</div>
                        <div className="text-[11px] text-slate-400">{email.subject}</div>
                      </div>
                      <button onClick={() => handleOpenEmailLink(email)} className="bg-indigo-600 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer">
                        <ExternalLink className="w-3.5 h-3.5" />パスワード設定URLへ
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* COMMON FOOTER (1.2 footer elements) */}
            <footer className="mt-8 border-t border-slate-200 pt-3 flex justify-between items-center text-xs text-slate-500 font-bold shrink-0">
              <span className="flex items-center gap-1">
                <span>MySQL:</span>
                <span className="font-mono bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded text-[10px]">
                  {currentUserId ? `${currentUserId}` : "GUEST"}
                </span>
              </span>
              <button 
                onClick={() => navigateTo("/terms")}
                className="hover:text-slate-800 transition-colors font-extrabold cursor-pointer"
              >
                利用規約・ポリシー
              </button>
            </footer>

          </div>
        </section>

        {/* RIGHT COMPONENT: DJANGO / DB VIEWER */}
        <section className="lg:col-span-7 flex flex-col bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl h-[calc(100vh-140px)] min-h-[650px]">
          
          <div className="bg-slate-900 border-b border-slate-800 flex justify-between items-center px-4 shrink-0">
            <div className="flex">
              <button onClick={() => setDevTab("console")} className={`flex items-center gap-2 px-4 py-3.5 text-xs font-bold border-b-2 cursor-pointer transition-all ${devTab === "console" ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-400"}`}><Terminal className="w-4 h-4" /><span>Gunicorn/Djangoログ</span></button>
              <button onClick={() => setDevTab("database")} className={`flex items-center gap-2 px-4 py-3.5 text-xs font-bold border-b-2 cursor-pointer transition-all ${devTab === "database" ? "border-amber-500 text-amber-400" : "border-transparent text-slate-400"}`}><Database className="w-4 h-4" /><span>MySQL 8.4 RDS</span></button>
              <button onClick={() => setDevTab("code")} className={`flex items-center gap-2 px-4 py-3.5 text-xs font-bold border-b-2 cursor-pointer transition-all ${devTab === "code" ? "border-emerald-500 text-emerald-400" : "border-transparent text-slate-400"}`}><FileCode className="w-4 h-4" /><span>Django＆Nextソース</span></button>
            </div>
          </div>

          <div className="flex-1 overflow-hidden flex flex-col bg-slate-950 font-mono text-xs">
            
            {/* VIEW 1: SERVER CONSOLE LOGS */}
            {devTab === "console" && (
              <div className="flex-1 flex flex-col h-full">
                <div className="bg-slate-900 px-4 py-2 text-[10px] text-slate-400 border-b flex items-center gap-1.5 shrink-0"><Server className="w-3.5 h-3.5" /><span>Django REST framework & MySQL Query Console</span></div>
                <div className="flex-1 p-4 overflow-y-auto space-y-2 text-[11px] select-text">
                  {logs.map((log, i) => {
                    let prefix = log.type === 'error' ? 'ERROR' : log.text.includes('[Next.js]') ? 'NextJS' : log.text.includes('[MySQL]') ? 'MySQL' : 'Django';
                    let color = log.type === 'error' ? 'text-rose-400' : prefix === 'MySQL' ? 'text-amber-400' : prefix === 'NextJS' ? 'text-indigo-400' : 'text-emerald-400';
                    return (
                      <div key={i} className="flex gap-2 hover:bg-slate-800/50 px-2 py-0.5 rounded leading-relaxed">
                        <span className="text-slate-500">{log.time}</span>
                        <span className={`font-bold w-12 shrink-0 ${color}`}>{prefix}</span>
                        <span className="text-slate-300 break-all">{log.text.replace(/\[.*?\] /, '')}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* VIEW 2: DATABASE SHEETS */}
            {devTab === "database" && (
              <div className="flex-1 overflow-y-auto p-5 space-y-6 select-text">
                
                {/* TB_USER_REG */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
                  <div className="bg-slate-850 px-4 py-2 text-rose-400 font-bold flex justify-between text-xs"><span>TB_USER_REG (仮登録管理テーブル)</span><span className="text-[9px] bg-slate-850 text-slate-400 px-2 rounded-full font-mono">{userRegs.length} Records</span></div>
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead><tr className="bg-slate-950 text-slate-400"><th className="p-3">reg_id</th><th className="p-3">mailaddress</th><th className="p-3">token</th><th className="p-3">expire_time</th></tr></thead>
                    <tbody className="divide-y divide-slate-800 text-slate-300">
                      {userRegs.length === 0 ? (
                        <tr><td colSpan="4" className="p-3 text-center text-slate-500 italic">レコードが存在しません。会員の仮登録時に自動インサートされます。</td></tr>
                      ) : (
                        userRegs.map(r => <tr key={r.token}><td className="p-3 font-bold">{r.reg_id}</td><td className="p-3">{r.mailaddress}</td><td className="p-3 font-mono text-[10px]">{r.token}</td><td className="p-3">{r.expire_time}</td></tr>)
                      )}
                    </tbody>
                  </table>
                </div>

                {/* TB_USER */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
                  <div className="bg-slate-850 px-4 py-2 text-amber-400 font-bold flex justify-between text-xs"><span>TB_USER (本会員・ユーザマスタ)</span><span className="text-[9px] bg-slate-850 text-slate-400 px-2 rounded-full font-mono">{users.length} Rows</span></div>
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead><tr className="bg-slate-950 text-slate-400"><th className="p-3">user_id (PK)</th><th className="p-3">mailaddress</th><th className="p-3">user_name</th><th className="p-3">del_flg (退会留保)</th><th className="p-3">password</th></tr></thead>
                    <tbody className="divide-y divide-slate-800 text-slate-300">
                      {users.map(u => <tr key={u.user_id} className={currentUserId === u.user_id ? "bg-indigo-950/20" : ""}><td className="p-3 font-bold text-amber-400">{u.user_id}</td><td className="p-3">{u.mailaddress}</td><td className="p-3 font-bold text-emerald-400">{u.user_name}</td><td className="p-3"><span className={`px-2 py-0.5 rounded font-bold text-[9px] ${u.del_flg === 1 ? 'bg-rose-950 text-rose-400' : 'bg-slate-800 text-slate-400'}`}>{u.del_flg} ({u.del_flg === 1 ? "論理削除" : "有効"})</span></td><td className="p-3 font-mono text-[10px] truncate max-w-[150px]">{u.password}</td></tr>)}
                    </tbody>
                  </table>
                </div>

                {/* TB_HAIKU */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
                  <div className="bg-slate-850 px-4 py-2 text-indigo-400 font-bold flex justify-between text-xs"><span>TB_HAIKU (投句トランザクションテーブル)</span><span className="text-[9px] bg-slate-850 text-slate-400 px-2 rounded-full font-mono">{haikus.length} Rows</span></div>
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead><tr className="bg-slate-950 text-slate-400"><th className="p-3">haiku_id (PK)</th><th className="p-3">user_id</th><th className="p-3">kukai_id</th><th className="p-3">haiku (俳句本文)</th></tr></thead>
                    <tbody className="divide-y divide-slate-800 text-slate-300">
                      {haikus.map(h => <tr key={h.haiku_id}><td className="p-3 font-bold text-indigo-400">{h.haiku_id}</td><td className="p-3">{h.user_id}</td><td className="p-3">{h.kukai_id}</td><td className="p-3 font-serif font-bold text-slate-100 text-xs">{h.haiku}</td></tr>)}
                    </tbody>
                  </table>
                </div>
                
                {/* TB_SEN */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
                  <div className="bg-slate-850 px-4 py-2 text-pink-400 font-bold flex justify-between text-xs"><span>TB_SEN (選句結果・選評)</span><span className="text-[9px] bg-slate-850 text-slate-400 px-2 rounded-full font-mono">{sens.length} Rows</span></div>
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead><tr className="bg-slate-950 text-slate-400"><th className="p-3">sen_id (PK)</th><th className="p-3">haiku_id</th><th className="p-3">user_id</th><th className="p-3">point_id</th><th className="p-3">sen (選評コメント本文)</th></tr></thead>
                    <tbody className="divide-y divide-slate-800 text-slate-300">
                      {sens.map(s => <tr key={s.sen_id}><td className="p-3 font-bold text-pink-400">{s.sen_id}</td><td className="p-3">{s.haiku_id}</td><td className="p-3">{s.user_id}</td><td className="p-3 font-bold">{s.point_id}</td><td className="p-3 italic text-slate-400">{s.sen || "(なし)"}</td></tr>)}
                    </tbody>
                  </table>
                </div>

              </div>
            )}

            {/* VIEW 3: SOURCE CODES */}
            {devTab === "code" && (
              <div className="flex-1 flex md:flex-row h-full">
                <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 font-sans">
                  <div className="px-4 py-2.5 border-b text-[10px] font-bold text-emerald-400">📂 Project Source</div>
                  <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {Object.keys(PROJECT_FILES).map(fileName => {
                      const isSelected = selectedFile === fileName;
                      const isNext = fileName.startsWith("nextjs/");
                      return (
                        <button key={fileName} onClick={() => setSelectedFile(fileName)} className={`w-full text-left px-3 py-2 rounded-lg text-[11px] flex justify-between cursor-pointer ${isSelected ? "bg-slate-800 text-white border-l-2 border-emerald-500 font-bold" : "text-slate-400 hover:bg-slate-850/40"}`}>
                          <span className="truncate">{fileName}</span>
                          <span className={`text-[8px] px-1 rounded ${isNext ? 'bg-black text-white' : 'bg-emerald-950 text-emerald-400'}`}>{isNext ? "Next" : "Django"}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="flex-1 flex flex-col">
                  <div className="bg-slate-900/60 px-4 py-2 border-b text-[10px] text-slate-400">{selectedFile}</div>
                  <pre className="flex-1 p-4 overflow-auto text-slate-200 font-mono select-text"><code>{PROJECT_FILES[selectedFile]}</code></pre>
                </div>
              </div>
            )}

          </div>
        </section>

      </div>
    </div>
  );
}