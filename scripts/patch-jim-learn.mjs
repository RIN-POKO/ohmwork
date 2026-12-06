import fs from "node:fs"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "..")
const kitSrc = path.join(root, "node_modules/jim-learn/dist/kit/src")

if (!fs.existsSync(kitSrc)) {
  console.log("jim-learn not installed yet; skipping patch.")
  process.exit(0)
}

function writeIfChanged(rel, content) {
  const file = path.join(kitSrc, rel)
  const prev = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : ""
  if (prev !== content) {
    fs.writeFileSync(file, content, "utf8")
    return true
  }
  return false
}

function replaceInFile(rel, fn) {
  const file = path.join(kitSrc, rel)
  const prev = fs.readFileSync(file, "utf8")
  const next = fn(prev)
  if (next !== prev) {
    fs.writeFileSync(file, next, "utf8")
    return true
  }
  return false
}

let patched = 0

// 1. locale.d.ts
if (
  writeIfChanged(
    "locale.d.ts",
    `export type Locale = "zh" | "en" | "ja";
export declare const LOCALES: Locale[];
export declare const DEFAULT_LOCALE: Locale;
export type Published = Record<Locale, boolean>;
export declare const LANG_TAG: Record<Locale, string>;
export declare const OG_LOCALE: Record<Locale, string>;
export declare const LOCALE_NAME: Record<Locale, string>;
export declare function localeOf(pathname: string): Locale;
export declare function stripLocale(pathname: string): string;
export declare function withLocale(path: string, locale: Locale): string;
export type Localized<T> = {
    zh: T;
    en?: NoInfer<T>;
    ja?: NoInfer<T>;
};
export declare function pick<T>(words: Localized<T>, locale: Locale): T;
`,
  )
)
  patched++

// 2. locale.js
if (
  writeIfChanged(
    "locale.js",
    `export const LOCALES = ["ja", "zh", "en"];
export const DEFAULT_LOCALE = "ja";
/** BCP 47, for <html lang> and hreflang. */
export const LANG_TAG = { zh: "zh-CN", en: "en", ja: "ja" };
/** Open Graph's own format. */
export const OG_LOCALE = { zh: "zh_CN", en: "en_US", ja: "ja_JP" };
/** What the language switch calls each language, in that language. */
export const LOCALE_NAME = { zh: "中文", en: "English", ja: "日本語" };
const PREFIX = { ja: "", zh: "/zh", en: "/en" };
/** The language a path is in: "/en" and "/en/…" are English, "/zh" and "/zh/…" are Chinese, everything else Japanese. */
export function localeOf(pathname) {
    if (pathname === "/en" || pathname.startsWith("/en/"))
        return "en";
    if (pathname === "/zh" || pathname.startsWith("/zh/"))
        return "zh";
    return "ja";
}
/** The path without its language prefix: "/en/learn/x" → "/learn/x", "/zh/learn/x" → "/learn/x", "/en" → "/". */
export function stripLocale(pathname) {
    const locale = localeOf(pathname);
    if (locale === DEFAULT_LOCALE)
        return pathname;
    const rest = pathname.slice(PREFIX[locale].length);
    return rest === "" ? "/" : rest;
}
/**
 * A site path in a language: ("/learn/x", "en") → "/en/learn/x"; ("/", "zh") → "/zh". Query strings and
 * hashes are kept. External links, hashes on their own and paths already in a language pass through.
 */
export function withLocale(path, locale) {
    if (!path.startsWith("/") || path.startsWith("//"))
        return path;
    if (localeOf(path) !== DEFAULT_LOCALE)
        path = stripLocale(path);
    if (locale === DEFAULT_LOCALE)
        return path;
    const [, rest = ""] = path.match(/^\\/([^?#]*)/) ?? [];
    return PREFIX[locale] + (rest === "" ? "" : \`/\${rest}\`) + path.slice(1 + rest.length);
}
/** The words for a language, falling back to Japanese then Chinese. */
export function pick(words, locale) {
    return words[locale] || words.ja || words.zh;
}
`,
  )
)
  patched++

// 3. site-config.d.ts
if (
  replaceInFile("site-config.d.ts", (s) => {
    let next = s
    if (!next.includes("imageJa?: string;")) {
      next = next
        .replace(
          `    en?: {\n        title: string;\n        description: string;\n    };`,
          `    en?: {\n        title: string;\n        description: string;\n    };\n    ja?: {\n        title: string;\n        description: string;\n    };`,
        )
        .replace(`    imageEn?: string;`, `    imageEn?: string;\n    imageJa?: string;`)
    }
    if (!next.includes("zh?:")) {
      next = next.replace(
        `    en?: {\n        title: string;\n        description: string;\n    };`,
        `    zh?: {\n        title: string;\n        description: string;\n    };\n    en?: {\n        title: string;\n        description: string;\n    };`,
      )
    }
    return next
  })
)
  patched++

// 4. site-config.js
if (
  writeIfChanged(
    "site-config.js",
    `export function defineSite(site) {
    return site;
}
/** Which languages are published, Japanese always. */
export function publishedOf(site) {
    return { ja: true, zh: site.published?.zh ?? true, en: site.published?.en ?? false };
}
`,
  )
)
  patched++

// 5. curriculum.d.ts
if (
  replaceInFile("curriculum.d.ts", (s) => {
    if (s.includes("LEVELS_JA")) return s
    return s
      .replace(
        `export declare const LEVELS_EN: Record<Level, string>;`,
        `export declare const LEVELS_EN: Record<Level, string>;\nexport declare const LEVELS_JA: Record<Level, string>;`,
      )
      .replace(
        `export declare function defineCurriculum(stages: Stage[], en?: CurriculumEn): Curriculum;`,
        `export declare function defineCurriculum(stages: Stage[], en?: CurriculumEn, ja?: CurriculumEn): Curriculum;`,
      )
  })
)
  patched++

// 6. curriculum.js
if (
  writeIfChanged(
    "curriculum.js",
    `export const LEVELS_EN = { 入门: "Beginner", 基础: "Core", 进阶: "Advanced" };
export const LEVELS_JA = { 入门: "入門", 基础: "基礎", 进阶: "応用" };
/** A badge tone per level, on the lesson and chapter pages. */
export const LEVEL_TONE = { 入门: "success", 基础: "info", 进阶: "warning" };
export const lessonPath = (key) => \`/learn/\${key}\`;
export const chapterPath = (chapterId) => \`/learn/\${chapterId}\`;
export function defineCurriculum(stages, en = {}, ja = {}) {
    const byLocale = { en, ja };
    const CHAPTERS = stages.flatMap((s) => s.chapters);
    const LESSONS = stages
        .flatMap((stage) => stage.chapters.flatMap((chapter) => chapter.lessons.map((lesson) => ({ stage, chapter, lesson, key: \`\${chapter.id}/\${lesson.slug}\`, index: 0 }))))
        .map((ref, index) => ({ ...ref, index }));
    const byKey = new Map(LESSONS.map((l) => [l.key, l]));
    return {
        STAGES: stages,
        CHAPTERS,
        LESSONS,
        findLesson: (chapterId, slug) => byKey.get(\`\${chapterId}/\${slug}\`),
        findChapter(chapterId) {
            for (const stage of stages) {
                const chapter = stage.chapters.find((c) => c.id === chapterId);
                if (chapter)
                    return { stage, chapter };
            }
            return undefined;
        },
        lessonPath,
        chapterPath,
        stageText: (stage, locale) => (locale !== "zh" && byLocale[locale]?.stages?.[stage.id]) || stage,
        chapterText: (chapter, locale) => (locale !== "zh" && byLocale[locale]?.chapters?.[chapter.id]) || chapter,
        lessonText: (key, lesson, locale) => (locale !== "zh" && byLocale[locale]?.lessons?.[key]) || lesson,
        levelText: (level, locale) => (locale === "en" ? LEVELS_EN[level] : locale === "ja" ? LEVELS_JA[level] : level),
    };
}
`,
  )
)
  patched++

// 7. config.js & config.d.ts (re-export LEVELS_JA)
if (
  replaceInFile("config.js", (s) =>
    s.includes("LEVELS_JA") ? s : s.replace("LEVELS_EN, LEVEL_TONE", "LEVELS_EN, LEVELS_JA, LEVEL_TONE"),
  )
)
  patched++
if (
  replaceInFile("config.d.ts", (s) =>
    s.includes("LEVELS_JA") ? s : s.replace("LEVELS_EN, LEVEL_TONE", "LEVELS_EN, LEVELS_JA, LEVEL_TONE"),
  )
)
  patched++

// 8. glossary.d.ts & glossary.js
if (
  replaceInFile("glossary.d.ts", (s) => {
    if (s.includes("ja?: string;")) return s
    return s.replace(
      `    textEn?: string;`,
      `    textEn?: string;\n    ja?: string;\n    textJa?: string;`,
    )
  })
)
  patched++

if (
  writeIfChanged(
    "glossary.js",
    `/**
 * An entry's words in a language.
 */
export function glossaryText(entry, locale) {
    if (locale === "en")
        return { term: entry.en ?? entry.term, alt: entry.en ? entry.term : undefined, text: entry.textEn ?? entry.text };
    if (locale === "ja")
        return { term: entry.ja ?? entry.term, alt: entry.en, text: entry.textJa ?? entry.text };
    return { term: entry.term, alt: entry.en, text: entry.text };
}
`,
  )
)
  patched++

// 9. lib/strings.d.ts & lib/strings.js
if (
  replaceInFile("lib/strings.d.ts", (s) => {
    if (s.includes("export declare const ja")) return s
    return s.replace(
      "export declare const en: typeof zh;",
      "export declare const en: typeof zh;\nexport declare const ja: typeof zh;",
    )
  })
)
  patched++

if (
  replaceInFile("lib/strings.js", (s) => {
    if (s.includes("export const ja = {")) return s
    const jaBlock = `export const ja = {
    locale: "ja-JP",
    close: "閉じる",
    cancel: "キャンセル",
    retry: "再試行",
    undo: "元に戻す",
    required: "必須",
    moreInfo: "詳細",
    discardTitle: "未保存の変更を破棄しますか？",
    discardBody: "閉じると、先ほどの変更は失われます。",
    discardConfirm: "変更を破棄",
    discardKeep: "編集を続ける",
    selectPlaceholder: "選択してください",
    searchPlaceholder: "検索",
    noOptions: "一致する項目がありません",
    removeItem: (label) => \`「\${label}」を削除\`,
    searching: "検索中",
    searchFailed: "検索に失敗しました",
    createOption: (query) => \`「\${query}」を作成\`,
    createFailed: "作成に失敗しました",
    renameHint: "Enter キーで名前を変更",
    nameRequired: "名前を入力してください",
    renameFailed: "名前の変更に失敗しました。再試行してください。",
    saving: "保存中",
    emptyTitle: "まだ内容がありません",
    noMatchTitle: "条件に一致する結果がありません",
    noMatchAction: "絞り込みを解除",
    noPermissionTitle: "閲覧権限がありません",
    noPermissionBody: "権限が必要な場合は管理者にお問い合わせください。",
    errorTitle: "読み込みに失敗しました",
    errorBody: "通信状態を確認して再試行してください。",
    selectedCount: (n) => \`\${n} 件選択中\`,
    clearSelection: "選択を解除",
    selectPage: "このページをすべて選択",
    selectRow: (title) => \`「\${title}」を選択\`,
    totalCount: (n) => \`全 \${n} 件\`,
    pageOf: (p, total) => \`\${p} / \${total}\`,
    perPage: (n) => \`\${n} 件/ページ\`,
    prevPage: "前のページ",
    nextPage: "次のページ",
    rowActions: "その他の操作",
    all: "すべて",
    yes: "はい",
    no: "いいえ",
    clear: "クリア",
    unsaved: "未保存の変更があります",
    save: "保存",
    discard: "破棄",
    saved: "保存しました",
    openMenu: "メニューを開く",
    collapseSidebar: "サイドバーを閉じる",
    expandSidebar: "サイドバーを開く",
    back: "戻る",
    resizePanel: "幅を調整",
    filters: "絞り込み",
    andMore: (n) => \` ほか \${n} 件\`,
    commandPlaceholder: "検索またはコマンドを入力",
    commandEmpty: "一致する結果がありません",
    commandNavigate: "選択",
    commandRun: "開く",
    uploadTitle: "アップロード",
    uploadProgress: (done, total) => \`アップロード中 · \${done}/\${total}\`,
    uploadSummary: (added, exists, failed) => [added && \`\${added} 件追加\`, exists && \`\${exists} 件既存\`, failed && \`\${failed} 件失敗\`].filter(Boolean).join("、"),
    uploadWaiting: "待機中",
    uploadUploading: "アップロード中",
    uploadPercent: (p) => \`アップロード中 \${p}%\`,
    uploadAdded: "追加済み",
    uploadExists: "既存",
    uploadFailed: "失敗",
    uploadFailedWith: (reason) => \`失敗：\${reason}\`,
    collapse: "折りたたむ",
    expand: "展開する",
    notifications: "通知",
    copy: "コピー",
    copied: "コピーしました",
    copyFailed: "コピーに失敗しました",
    previousItem: "前へ",
    nextItem: "次へ",
    itemPosition: (i, n) => \`\${i} / \${n}\`,
    whatsNew: "更新情報",
    seeWhatsNew: "更新情報を見る",
    updatedTo: (version) => \`\${version} に更新しました\`,
    allReleaseNotes: "すべての更新履歴",
    releaseNotesEmpty: "更新履歴はまだありません",
    releaseDate: (iso) => {
        const [y, m, d] = iso.split("-").map(Number);
        return y === new Date().getFullYear() ? \`\${m}月\${d}日\` : \`\${y}年\${m}月\${d}日\`;
    },
    justNow: "たった今",
    minutesAgo: (n) => \`\${n} 分前\`,
    hoursAgo: (n) => \`\${n} 時間前\`,
    yesterdayAt: (time) => \`昨日 \${time}\`,
    newVersionReady: "新しいバージョンが利用できます。再読み込みしてください。",
    reload: "再読み込み",
    colorName: { gray: "灰", red: "赤", orange: "橙", amber: "琥珀", green: "緑", teal: "青緑", blue: "青", purple: "紫", pink: "桃" },
};\n`
    return s.replace("let current = zh;", jaBlock + "let current = zh;")
  })
)
  patched++

// 10. text.js
if (
  replaceInFile("text.js", (s) => {
    if (s.includes("const ja = {")) return s
    const jaBlock = `const ja = {
    nav: {
        search: "検索",
        home: "ホーム",
        glossary: "用語集",
        homeKeywords: ["home", "ロードマップ", "コース"],
        glossaryKeywords: ["glossary", "用語", "略語"],
        toDark: "ダークモードに切り替え",
        toLight: "ライトモードに切り替え",
        signIn: "ログインして進捗を同期",
        offline: "オフライン",
        language: "言語",
        alsoIn: "このコースは日本語でも読めます",
        switchTo: "日本語に切り替え",
    },
    search: { placeholder: "レッスンや用語を検索", label: "検索", lessons: "レッスン", pages: "ページ", terms: "用語" },
    lesson: {
        where: "現在地",
        position: (n, total) => \`第 \${n} 課（全 \${total} 課）\`,
        minutes: (n) => \`約 \${n} 分\`,
        done: "完了",
        contents: "目次",
        loading: "レッスンを読み込んでいます",
        loadFailed: "レッスンを読み込めませんでした",
        filmLoadFailed: "解説アニメーションを読み込めませんでした",
        filmLoading: "解説アニメーションを読み込んでいます",
        checkNetwork: "通信環境を確認してもう一度お試しください。",
        missingTitle: "レッスンが見つかりません",
        missingBody: "ページ名が変更された可能性があります。",
        backHome: "ホームに戻る",
        draftTitle: "このレッスンは現在執筆中です",
        draftBody: (summary) => \`\${summary} 完成次第ここに公開されます。\`,
        draft: "準備中",
        untranslated: "このレッスンはまだ日本語化されていないため、中国語版を表示しています。",
        markDone: "このレッスンを完了にする",
        prev: "前のレッスン",
        next: "次のレッスン",
        signIn: "ログイン",
        share: "共有",
        copied: "リンクをコピーしました",
        copyFailed: (url) => \`コピーできませんでした。リンク：\${url}\`,
    },
    chapter: {
        missing: "チャプターが見つかりません",
        progress: (done, total) => \`\${done} / \${total} 課完了\`,
        minutes: (n) => \`\${n} 分\`,
    },
    home: {
        start: "最初のレッスンを始める",
        resume: (title) => \`続きから：\${title}\`,
        progress: "学習の進捗",
        progressCount: (done, total) => \`\${done} / \${total} 課\`,
        stats: (stages, lessons, written, hours) => [
            [String(stages), "ステージ"],
            written < lessons ? [String(written), \`課公開中（全 \${lessons} 課）\`] : [String(lessons), "レッスン"],
            [\`約 \${hours}\`, "時間"],
        ],
        reference: "リファレンス",
    },
    notFound: { title: "ページが見つかりません", backHome: "ホームに戻る" },
    glossary: {
        title: "用語集",
        info: "コースに出てくる用語と略語を1〜2文でまとめました。レッスン名をクリックすると解説ページへ移動します。",
        placeholder: "用語や略語を検索",
        search: "用語を検索",
        noMatch: "一致する用語がありません",
    },
    kit: {
        reset: "初期値に戻す",
        play: "アニメーションを再生",
        pause: "アニメーションを一時停止",
        quizRight: "正解です。",
        quizWrong: "惜しいです。もう一度考えてみましょう。",
        timeMs: "時間 (ms)",
        timingStart: "開始",
        timingLabel: (names) => \`タイミング図：\${names.join("、")}\`,
    },
    film: {
        duration: (m, s) => (m ? \`\${m} 分 \${s} 秒\` : \`\${s} 秒\`),
        label: (title) => \`解説アニメーション：\${title}\`,
        play: "解説アニメーションを再生",
        replay: "もう一度再生",
        retry: "再試行",
        audioFailed: "音声を読み込めませんでした。通信環境を確認して再試行してください。",
        loading: "読み込み中",
        pauseButton: "一時停止",
        playButton: "再生",
        seek: "再生位置",
        position: (now, total) => \`\${now} / \${total}\`,
        captionsOff: "字幕をオフ",
        captionsOn: "字幕をオン",
        unmute: "ミュート解除",
        mute: "ミュート",
        exitFullscreen: "全画面を終了",
        fullscreen: "全画面",
        transcript: "字幕テキスト",
        jumpTo: (at) => \`\${at} へ移動\`,
    },
    account: {
        learner: "学習者",
        syncing: "同期中…",
        offline: "オフラインです。接続が戻ると自動で同期されます",
        synced: "同期済み",
        title: "アカウントと進捗の同期",
        current: (name) => \`ログイン中：\${name}\`,
        storageBlocked: "ブラウザでローカルストレージが無効になっているためログインできません",
        signedInSynced: "ログインしました。学習進捗を同期しました",
        signedInPending: "ログインしました。この端末の進捗は後ほどアップロードされます",
        expiredSaved: "ログインの有効期限が切れました。進捗はこの端末に保存されています",
        linkExpired: "ログインリンクの有効期限が切れています。再度ログインしてください",
        signInFailed: "ログインに失敗しました。再度お試しください",
        unreachable: "アカウントサーバーに接続できません。通信環境を確認してください",
        progressSynced: "進捗を同期しました",
        expired: "ログインの有効期限が切れました。再度ログインしてください",
        syncFailed: "同期に失敗しました。通信環境を確認してください",
        signedOut: "ログアウトしました。進捗はこの端末に保存されています",
        progress: (done, total) => \`\${done} / \${total} 課完了\`,
        syncNow: "今すぐ同期",
        changePassword: "パスワードの変更はアカウントセンターで行えます。",
        accountCenter: "アカウントセンター",
        signOut: "ログアウト",
    },
    seo: {
        minutes: (n) => \`約 \${n} 分\`,
        chapterDescription: (summary, n) => \`\${summary}全 \${n} 課。\`,
        lessonCount: (n) => \`\${n} 課\`,
        lessonKicker: (chapter, n) => \`\${chapter} · 第 \${n} 課\`,
        lessonDescription: (summary, chapter, level, minutes) => \`\${summary}「\${chapter}」、\${level}、約 \${minutes} 分。\`,
        reference: "リファレンス",
        glossary: "用語集",
        notFound: "ページが見つかりません",
    },
};\n`
    return s
      .replace("export const KIT_TEXT = { zh, en };", jaBlock + "export const KIT_TEXT = { zh, en, ja };")
  })
)
  patched++

// 11. course.js
if (
  replaceInFile("course.js", (s) => {
    let next = s
    next = next.replace(
      `const texts = { zh: mergeText(KIT_TEXT.zh, opts.text?.zh), en: mergeText(KIT_TEXT.en, opts.text?.en) };`,
      `const texts = { zh: mergeText(KIT_TEXT.zh, opts.text?.zh), en: mergeText(KIT_TEXT.en, opts.text?.en), ja: mergeText(KIT_TEXT.ja, opts.text?.ja) };`,
    )
    next = next.replace(
      `const lessonFile = (key, locale = DEFAULT_LOCALE) => \`\${CONTENT}\${key}\${locale === DEFAULT_LOCALE ? "" : \`.\${locale}\`}.mdx\`;`,
      `const lessonFile = (key, locale = DEFAULT_LOCALE) => \`\${CONTENT}\${key}\${locale === "zh" ? "" : \`.\${locale}\`}.mdx\`;`,
    )
    next = next.replace(
      `const fileFor = (key, locale) => (lessonFile(key, locale) in content ? lessonFile(key, locale) : lessonFile(key));`,
      `const fileFor = (key, locale) => (lessonFile(key, locale) in content ? lessonFile(key, locale) : lessonFile(key, "zh"));`,
    )
    next = next.replace(
      `const own = lessonFile(key, locale) in content;\n            const file = own ? lessonFile(key, locale) : lessonFile(key);`,
      `const own = lessonFile(key, locale) in content;\n            const file = own ? lessonFile(key, locale) : lessonFile(key, "zh");`,
    )
    next = next.replace(
      `        lessonFilm(key, locale = DEFAULT_LOCALE) {\n            if (locale !== DEFAULT_LOCALE)\n                return null;`,
      `        lessonFilm(key, locale = DEFAULT_LOCALE) {\n            if (locale !== "zh" && locale !== "ja")\n                return null;`,
    )
    next = next.replace(
      `    return (locale === "en" && copy.en) || copy.zh;`,
      `    return copy[locale] || copy.ja || copy.zh;`,
    )
    return next
  })
)
  patched++

// 12. seo.js
if (
  replaceInFile("seo.js", (s) => {
    let next = s
    next = next.replace(
      `const home = (locale) => (locale === "en" && site.en) || { title: site.title, description: site.description };`,
      `const home = (locale) => (locale === "ja" && site.ja) || (locale === "zh" && site.zh) || (locale === "en" && site.en) || { title: site.title, description: site.description };`,
    )
    next = next.replace(
      `const home = (locale) => (locale === "ja" && site.ja) || (locale === "en" && site.en) || { title: site.title, description: site.description };`,
      `const home = (locale) => (locale === "ja" && site.ja) || (locale === "zh" && site.zh) || (locale === "en" && site.en) || { title: site.title, description: site.description };`,
    )
    next = next.replace(
      `const siteImage = (locale) => (locale === "en" && site.imageEn) || site.image;`,
      `const siteImage = (locale) => (locale === "ja" && site.imageJa) || (locale === "en" && site.imageEn) || site.image;`,
    )
    return next
  })
)
  patched++

// 13. og.js
if (
  replaceInFile("og.js", (s) => {
    let next = s
    if (!next.includes("入門:")) {
      next = next.replace(
        `const LEVEL_TONE = { 入门: "#1a7f37", 基础: "#0969da", 进阶: "#8a5c00", Beginner: "#1a7f37", Core: "#0969da", Advanced: "#8a5c00" };`,
        `const LEVEL_TONE = { 入门: "#1a7f37", 基础: "#0969da", 进阶: "#8a5c00", Beginner: "#1a7f37", Core: "#0969da", Advanced: "#8a5c00", 入門: "#1a7f37", 基礎: "#0969da", 応用: "#8a5c00" };`,
      )
    }
    next = next.replace(
      `import { stripLocale, withLocale } from "./locale.js";`,
      `import { LANG_TAG, stripLocale, withLocale } from "./locale.js";`,
    )
    next = next.replace(
      `<html lang="\${page.locale === "en" ? "en" : "zh-CN"}">`,
      `<html lang="\${LANG_TAG[page.locale]}">`,
    )
    next = next.replace(
      `"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", sans-serif`,
      `"PingFang SC", "Hiragino Sans GB", "Hiragino Sans", "Noto Sans JP", "Noto Sans SC", sans-serif`,
    )
    if (!next.includes("site.imageJa")) {
      next = next.replace(
        `        if (publishedOf(site).en && site.imageEn)\n            shots.push([withLocale("/", "en"), site.imageEn]);`,
        `        if (publishedOf(site).en && site.imageEn)\n            shots.push([withLocale("/", "en"), site.imageEn]);\n        if (publishedOf(site).ja && site.imageJa)\n            shots.push([withLocale("/", "ja"), site.imageJa]);`,
      )
    }
    return next
  })
)
  patched++

// 14. site/Shell.js
if (
  replaceInFile("site/Shell.js", (s) => {
    let next = s
    next = next.replace(
      `import { configureStrings, en as stringsEn, s as strings, zh as stringsZh } from "../lib/strings.js";`,
      `import { configureStrings, en as stringsEn, ja as stringsJa, s as strings, zh as stringsZh } from "../lib/strings.js";`,
    )
    next = next.replace(
      `import { DEFAULT_LOCALE, LANG_TAG, LOCALE_NAME, localeOf, stripLocale, withLocale } from "../locale.js";`,
      `import { DEFAULT_LOCALE, LANG_TAG, LOCALES, LOCALE_NAME, localeOf, stripLocale, withLocale } from "../locale.js";`,
    )
    next = next.replace(
      `function LanguageSwitch({ onSwitch }) {
    const { pathname, search } = useLocation();
    const navigate = useNavigate();
    const locale = useLocale();
    const { published } = useCourse();
    const other = locale === "en" ? "zh" : "en";
    if (!published[other])
        return null;
    return (_jsxs("button", { type: "button", lang: LANG_TAG[other], 
        // no #section: the two languages' sections have different ids, and right after a sign-in the router may still
        // hold the #acct_code the account client already took out of the address bar
        onClick: () => (onSwitch ? onSwitch(other) : navigate(withLocale(stripLocale(pathname), other) + search)), className: "h-(--control-sm) shrink-0 rounded-md px-1.5 text-small text-muted-foreground transition-colors duration-(--duration-fast) hover:bg-accent hover:text-foreground", children: [other === "en" ? "EN" : "中文", _jsxs("span", { className: "sr-only", children: [" ", LOCALE_NAME[other]] })] }));
}`,
      `function LanguageSwitch({ onSwitch }) {
    const { pathname, search } = useLocation();
    const navigate = useNavigate();
    const locale = useLocale();
    const { published } = useCourse();
    const others = LOCALES.filter((l) => l !== locale && published[l]);
    if (others.length === 0)
        return null;
    const label = (l) => (l === "en" ? "EN" : l === "ja" ? "日本語" : "中文");
    return (_jsx("div", { className: "flex shrink-0 items-center gap-0.5", children: others.map((other) => (_jsxs("button", { type: "button", lang: LANG_TAG[other], onClick: () => (onSwitch ? onSwitch(other) : navigate(withLocale(stripLocale(pathname), other) + search)), className: "h-(--control-sm) shrink-0 rounded-md px-1.5 text-small text-muted-foreground transition-colors duration-(--duration-fast) hover:bg-accent hover:text-foreground", children: [label(other), _jsxs("span", { className: "sr-only", children: [" ", LOCALE_NAME[other]] })] }, other))) }));
}`,
    )
    next = next.replace(
      `        const other = locale === "en" ? "zh" : "en";
        if (!course.published[other] || typeof navigator === "undefined")
            return;
        const langs = (navigator.languages?.length ? navigator.languages : [navigator.language]).map((l) => l.toLowerCase());
        const first = langs[0] ?? "";
        const wantsOther = other === "en" ? first.startsWith("en") && !langs.some((l) => l.startsWith("zh")) : first.startsWith("zh");
        if (!wantsOther)
            return;`,
      `        if (typeof navigator === "undefined")
            return;
        const langs = (navigator.languages?.length ? navigator.languages : [navigator.language]).map((l) => l.toLowerCase());
        const first = langs[0] ?? "";
        const target = first.startsWith("ja") ? "ja" : first.startsWith("en") && !langs.some((l) => l.startsWith("zh")) ? "en" : first.startsWith("zh") ? "zh" : null;
        if (!target || target === locale || !course.published[target])
            return;
        const other = target;`,
    )
    next = next.replace(
      `    configureStrings(locale === "en" ? stringsEn : stringsZh);`,
      `    configureStrings(locale === "ja" ? stringsJa : locale === "en" ? stringsEn : stringsZh);`,
    )
    return next
  })
)
  patched++

// 15. site/GlossaryPage.js
if (
  replaceInFile("site/GlossaryPage.js", (s) => {
    let next = s
    next = next.replace(
      `const names = [entry.term, entry.en ?? ""].map((n) => n.toLowerCase());`,
      `const names = [entry.term, entry.en ?? "", entry.ja ?? ""].map((n) => n.toLowerCase());`,
    )
    next = next.replace(
      `locale === "zh" && "whitespace-nowrap"`,
      `(locale === "zh" || locale === "ja") && "whitespace-nowrap"`,
    )
    return next
  })
)
  patched++

// 16. site/SearchPalette.js
if (
  replaceInFile("site/SearchPalette.js", (s) => {
    return s
      .replace(
        `value: \`term \${g.term} \${g.en ?? ""}\``,
        `value: \`term \${g.term} \${g.en ?? ""} \${g.ja ?? ""}\``,
      )
      .replace(
        `keywords: [g.term, ...(g.en ? [g.en] : [])]`,
        `keywords: [g.term, ...(g.en ? [g.en] : []), ...(g.ja ? [g.ja] : [])]`,
      )
  })
)
  patched++

console.log(`Patched jim-learn (${patched} files updated).`)
