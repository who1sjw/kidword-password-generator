import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  History,
  KeyRound,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react';
import {
  COMPLEXITY_PRESETS,
  LEET_RULES_DISPLAY,
  MAX_WORD_COUNT,
  MIN_WORD_COUNT,
  detectComplexityPreset,
  generatePassword,
  type GeneratedPassword,
  type PasswordOptions,
  type UppercaseStyle,
} from './utils/passwordGenerator';
import { KIDS_WORDS } from './data/kidsWords';

const UPPERCASE_STYLES: Array<{ id: UppercaseStyle; label: string; example: string }> = [
  { id: 'first', label: 'First Word', example: 'Dog-snow' },
  { id: 'title', label: 'Title Case', example: 'Dog-Snow' },
  { id: 'random', label: 'Random Word', example: 'dog-Snow' },
  { id: 'all', label: 'ALL CAPS', example: 'DOG-SNOW' },
];

const STRENGTH_META = {
  weak: { label: 'Weak', segments: 1 },
  fair: { label: 'Fair', segments: 2 },
  good: { label: 'Good', segments: 3 },
  strong: { label: 'Strong', segments: 4 },
} as const;

async function copyText(text: string): Promise<boolean> {
  if (window.electronAPI?.copyToClipboard) {
    return window.electronAPI.copyToClipboard(text);
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export default function App() {
  const [options, setOptions] = useState<PasswordOptions>(() => ({
    ...COMPLEXITY_PRESETS.strong.options,
  }));
  const [generated, setGenerated] = useState<GeneratedPassword>(() =>
    generatePassword(COMPLEXITY_PRESETS.strong.options),
  );
  const [history, setHistory] = useState<string[]>([]);
  const [copiedMain, setCopiedMain] = useState(false);
  const [copiedHistoryIdx, setCopiedHistoryIdx] = useState<number | null>(null);
  const [isMac, setIsMac] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    window.electronAPI?.getPlatform().then((platform) => {
      setIsMac(platform === 'darwin');
    });
  }, []);

  const regenerate = useCallback((nextOptions: PasswordOptions, savePrevious = true) => {
    setGenerated((prev) => {
      if (savePrevious && prev.password) {
        setHistory((prevHist) =>
          [prev.password, ...prevHist.filter((item) => item !== prev.password)].slice(0, 5),
        );
      }
      return generatePassword(nextOptions);
    });
    setCopiedMain(false);
  }, []);

  const updateOptions = useCallback(
    (patch: Partial<PasswordOptions>) => {
      setOptions((prev) => {
        const next = { ...prev, ...patch };
        regenerate(next, false);
        return next;
      });
    },
    [regenerate],
  );

  const handleApplyPreset = (presetKey: keyof typeof COMPLEXITY_PRESETS) => {
    const next = { ...COMPLEXITY_PRESETS[presetKey].options };
    setOptions(next);
    regenerate(next, false);
  };

  const handleCopyMain = useCallback(async () => {
    const ok = await copyText(generated.password);
    if (ok) {
      setCopiedMain(true);
      window.setTimeout(() => setCopiedMain(false), 1800);
    }
  }, [generated.password]);

  const handleCopyHistory = async (pw: string, idx: number) => {
    const ok = await copyText(pw);
    if (ok) {
      setCopiedHistoryIdx(idx);
      window.setTimeout(() => setCopiedHistoryIdx(null), 1500);
    }
  };

  // Keyboard shortcuts: R to regenerate, Cmd/Ctrl+Shift+C to copy
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');

      if (!isInput && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'r') {
        e.preventDefault();
        regenerate(options, true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [options, regenerate]);

  const activePreset = useMemo(() => detectComplexityPreset(options), [options]);
  const strengthInfo = STRENGTH_META[generated.strength];

  return (
    <div className="app-shell">
      <header className={`titlebar ${isMac ? 'is-mac' : ''}`}>
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <KeyRound size={20} />
          </div>
          <div className="brand-text">
            <h1>KidWord Password Generator</h1>
            <p>Easy-to-remember passphrases from {KIDS_WORDS.length} simple everyday words</p>
          </div>
        </div>

        <div className="titlebar-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>
      </header>

      <main className="container">
        {/* Hero Password Display */}
        <section className="card hero-card" aria-label="Generated password">
          <div className="password-box">
            <div className="password-display" data-testid="password-output">
              {generated.words.map((word, wIdx) => {
                const sub =
                  generated.substitution && generated.substitution.wordIndex === wIdx
                    ? generated.substitution
                    : null;

                return (
                  <span key={`${wIdx}-${word}`}>
                    {sub ? (
                      <>
                        {word.slice(0, sub.charIndex)}
                        <span
                          className="pw-digit"
                          title={`Replaced '${sub.originalChar}' with '${sub.replacementDigit}'`}
                        >
                          {word[sub.charIndex]}
                        </span>
                        {word.slice(sub.charIndex + 1)}
                      </>
                    ) : (
                      word
                    )}
                    {wIdx < generated.words.length - 1 && <span className="pw-sep">-</span>}
                  </span>
                );
              })}
            </div>

            <div className="password-meta">
              {generated.substitution ? (
                <span className="swap-badge">
                  <Sparkles size={12} />
                  1 letter swapped: &lsquo;{generated.substitution.originalChar}&rsquo; &rarr;{' '}
                  &lsquo;{generated.substitution.replacementDigit}&rsquo; in &ldquo;
                  {generated.substitution.originalWord}&rdquo;
                </span>
              ) : (
                <span>No number substitution applied</span>
              )}
              <span>{generated.password.length} characters</span>
            </div>
          </div>

          <div className="hero-actions">
            <button
              type="button"
              className={`btn btn-primary ${copiedMain ? 'copied' : ''}`}
              onClick={handleCopyMain}
            >
              {copiedMain ? <Check size={16} /> : <Copy size={16} />}
              {copiedMain ? 'Copied to Clipboard' : 'Copy Password'}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => regenerate(options, true)}
            >
              <RefreshCw size={16} />
              Generate New
            </button>
          </div>

          <div className="strength-row">
            <div className="strength-header">
              <span className={`strength-label ${generated.strength}`}>
                <ShieldCheck size={14} />
                Strength: {strengthInfo.label}
              </span>
              <span className="strength-entropy">~{generated.entropyBits} bits of entropy</span>
            </div>
            <div className="strength-bars" aria-hidden="true">
              {[1, 2, 3, 4].map((seg) => (
                <div
                  key={seg}
                  className={`strength-segment ${
                    seg <= strengthInfo.segments ? `active ${generated.strength}` : ''
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Settings Panel */}
        <section className="card controls-card" aria-label="Password settings">
          {/* Complexity Presets */}
          <div className="control-section">
            <div className="section-header">
              <span className="section-title">Complexity Preset</span>
              {activePreset === 'custom' && <span className="custom-pill">Custom</span>}
            </div>
            <div className="preset-grid">
              {(
                Object.entries(COMPLEXITY_PRESETS) as Array<
                  [keyof typeof COMPLEXITY_PRESETS, (typeof COMPLEXITY_PRESETS)['simple']]
                >
              ).map(([key, preset]) => (
                <button
                  key={key}
                  type="button"
                  className={`preset-btn ${activePreset === key ? 'active' : ''}`}
                  onClick={() => handleApplyPreset(key)}
                >
                  <span className="preset-name">{preset.label}</span>
                  <span className="preset-sub">{preset.description}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="divider" />

          {/* Word Count */}
          <div className="control-section">
            <div className="section-header">
              <div>
                <div className="section-title">Number of Words</div>
                <div className="section-desc">Simple kid-friendly words joined with &ldquo;-&rdquo;</div>
              </div>
              <span className="count-badge">{options.wordCount} words</span>
            </div>

            <div className="word-count-row">
              <button
                type="button"
                className="stepper-btn"
                aria-label="Decrease word count"
                disabled={options.wordCount <= MIN_WORD_COUNT}
                onClick={() => updateOptions({ wordCount: Math.max(MIN_WORD_COUNT, options.wordCount - 1) })}
              >
                &minus;
              </button>

              <input
                type="range"
                className="range-slider"
                min={MIN_WORD_COUNT}
                max={MAX_WORD_COUNT}
                step={1}
                value={options.wordCount}
                aria-label="Number of words"
                onChange={(e) => updateOptions({ wordCount: Number(e.target.value) })}
              />

              <button
                type="button"
                className="stepper-btn"
                aria-label="Increase word count"
                disabled={options.wordCount >= MAX_WORD_COUNT}
                onClick={() => updateOptions({ wordCount: Math.min(MAX_WORD_COUNT, options.wordCount + 1) })}
              >
                +
              </button>
            </div>
          </div>

          <div className="divider" />

          {/* Uppercase Letters */}
          <div className="control-section">
            <div className="toggle-row">
              <div>
                <div className="section-title">Include Uppercase Letters</div>
                <div className="section-desc">
                  Choose whether to capitalize words (e.g. Dog-snow-fly)
                </div>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={options.includeUppercase}
                  onChange={(e) => updateOptions({ includeUppercase: e.target.checked })}
                />
                <span className="switch-track" />
              </label>
            </div>

            {options.includeUppercase && (
              <div className="segmented-group" role="radiogroup" aria-label="Uppercase style">
                {UPPERCASE_STYLES.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    role="radio"
                    aria-checked={options.uppercaseStyle === style.id}
                    className={`seg-btn ${options.uppercaseStyle === style.id ? 'active' : ''}`}
                    onClick={() => updateOptions({ uppercaseStyle: style.id })}
                    title={`Example: ${style.example}`}
                  >
                    {style.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="divider" />

          {/* Number Substitution */}
          <div className="control-section">
            <div className="toggle-row">
              <div>
                <div className="section-title">Include Number (Single Letter Swap)</div>
                <div className="section-desc">
                  Replaces exactly one matching letter across the whole password
                </div>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={options.includeNumbers}
                  onChange={(e) => updateOptions({ includeNumbers: e.target.checked })}
                />
                <span className="switch-track" />
              </label>
            </div>

            {options.includeNumbers && (
              <div className="leet-chips" aria-label="Letter to number substitution rules">
                {LEET_RULES_DISPLAY.map((rule) => (
                  <span key={rule.letters} className="leet-chip">
                    {rule.letters} &rarr; <strong>{rule.digit}</strong>
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Session History */}
        {history.length > 0 && (
          <section className="card history-card" aria-label="Recent passwords">
            <div className="section-header">
              <span className="section-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <History size={14} />
                Recent Passwords (Session Only)
              </span>
              <button type="button" className="text-btn" onClick={() => setHistory([])}>
                <Trash2 size={13} />
                Clear
              </button>
            </div>

            <div className="history-list">
              {history.map((pw, idx) => (
                <div key={`${idx}-${pw}`} className="history-item">
                  <span className="history-pw">{pw}</span>
                  <button
                    type="button"
                    className="mini-copy-btn"
                    onClick={() => handleCopyHistory(pw, idx)}
                  >
                    {copiedHistoryIdx === idx ? <Check size={12} /> : <Copy size={12} />}
                    {copiedHistoryIdx === idx ? 'Copied' : 'Copy'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="footer-hint">
          Press <span className="kbd">R</span> to generate a new password &middot; Generated locally
          with Web Crypto API
        </div>
      </main>
    </div>
  );
}
