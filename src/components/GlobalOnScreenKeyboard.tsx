import { Ionicons } from '@expo/vector-icons';
import { usePathname } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { isCustomerPortalRoute } from '../services/cloudMenuBridge';

type KeyboardMode = 'abc' | 'num' | 'sym';

const STORAGE_AUTO_POP_KEY = 'kanaf_osk_auto_pop_v1';

const NUM_ROW = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const ROW_1 = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'];
const ROW_2 = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'];
const ROW_3 = ['z', 'x', 'c', 'v', 'b', 'n', 'm'];

const SYM_ROW_1 = ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')'];
const SYM_ROW_2 = ['-', '_', '=', '+', '/', '\\', ':', ';', '"', "'"];
const SYM_ROW_3 = ['.', ',', '?', '!', '(', ')', '[', ']', 'Rs.'];

function isEditableElement(el: Element | null): el is HTMLInputElement | HTMLTextAreaElement {
  if (!el) return false;
  const tag = el.tagName?.toUpperCase();
  if (tag === 'TEXTAREA') {
    const ta = el as HTMLTextAreaElement;
    return !ta.disabled && !ta.readOnly;
  }
  if (tag === 'INPUT') {
    const inp = el as HTMLInputElement;
    const t = (inp.type || 'text').toLowerCase();
    const blocked = new Set(['checkbox', 'radio', 'button', 'submit', 'reset', 'file', 'range', 'color', 'hidden', 'date', 'time']);
    return !blocked.has(t) && !inp.disabled && !inp.readOnly;
  }
  return false;
}

function setNativeReactInputValue(el: HTMLInputElement | HTMLTextAreaElement, nextValue: string) {
  const proto =
    el.tagName.toUpperCase() === 'TEXTAREA'
      ? window.HTMLTextAreaElement?.prototype
      : window.HTMLInputElement?.prototype;
  const descriptor = proto ? Object.getOwnPropertyDescriptor(proto, 'value') : null;
  if (descriptor && typeof descriptor.set === 'function') {
    descriptor.set.call(el, nextValue);
  } else {
    el.value = nextValue;
  }
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

export default function GlobalOnScreenKeyboard() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<KeyboardMode>('abc');
  const [shift, setShift] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [autoPop, setAutoPop] = useState<boolean>(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(STORAGE_AUTO_POP_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [previewText, setPreviewText] = useState('');
  const [previewLabel, setPreviewLabel] = useState('Tap any input field');
  const [isPasswordField, setIsPasswordField] = useState(false);

  const activeInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const visibleRef = useRef(visible);
  const autoPopRef = useRef(autoPop);

  useEffect(() => {
    visibleRef.current = visible;
  }, [visible]);

  useEffect(() => {
    autoPopRef.current = autoPop;
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_AUTO_POP_KEY, autoPop ? '1' : '0');
      } catch { }
    }
  }, [autoPop]);

  const syncPreviewFromElement = useCallback((el: HTMLInputElement | HTMLTextAreaElement | null) => {
    if (!el || !document.contains(el)) {
      setPreviewText('');
      setPreviewLabel('Tap any input field');
      setIsPasswordField(false);
      return;
    }
    const isPwd = el.tagName.toUpperCase() === 'INPUT' && (el as HTMLInputElement).type === 'password';
    setIsPasswordField(isPwd);
    setPreviewText(el.value || '');
    setPreviewLabel(el.getAttribute('placeholder') || el.getAttribute('aria-label') || 'Active Input');
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;

    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as Element | null;
      if (target && target.closest && target.closest('#kanaf-osk-root')) return;
      if (isEditableElement(target)) {
        activeInputRef.current = target;
        syncPreviewFromElement(target);

        const inpType = target.tagName.toUpperCase() === 'INPUT' ? ((target as HTMLInputElement).type || '').toLowerCase() : '';
        const inpMode = (target.getAttribute('inputmode') || '').toLowerCase();
        if (inpType === 'number' || inpType === 'tel' || inpMode === 'numeric' || inpMode === 'decimal' || inpMode === 'tel') {
          setMode('num');
        } else if (visibleRef.current === false && autoPopRef.current) {
          setMode('abc');
        }

        if (autoPopRef.current) {
          setVisible(true);
        }
      }
    };

    const handleInputSync = (e: Event) => {
      const target = e.target as Element | null;
      if (target && target === activeInputRef.current && isEditableElement(target)) {
        syncPreviewFromElement(target);
      }
    };

    document.addEventListener('focusin', handleFocusIn, true);
    document.addEventListener('input', handleInputSync, true);
    return () => {
      document.removeEventListener('focusin', handleFocusIn, true);
      document.removeEventListener('input', handleInputSync, true);
    };
  }, [syncPreviewFromElement]);

  // Only render on Web (Windows Desktop POS EXE & Web Browsers) and never on public guest mobile QR pages
  if (Platform.OS !== 'web') return null;
  const isGuestPage =
    isCustomerPortalRoute() ||
    Boolean(pathname && (pathname === '/menu' || pathname.startsWith('/menu/') || pathname === '/feedback' || pathname.startsWith('/feedback/')));
  if (isGuestPage) return null;

  const getTargetInput = (): HTMLInputElement | HTMLTextAreaElement | null => {
    const active = document.activeElement;
    if (isEditableElement(active)) {
      activeInputRef.current = active;
      return active;
    }
    if (activeInputRef.current && document.contains(activeInputRef.current)) {
      try {
        activeInputRef.current.focus();
      } catch { }
      return activeInputRef.current;
    }
    return null;
  };

  const applyEdit = (action: 'insert' | 'backspace' | 'clear' | 'enter', text = '') => {
    const el = getTargetInput();
    if (!el) return;

    const curVal = el.value || '';
    const canSelect =
      el.tagName.toUpperCase() === 'TEXTAREA' ||
      !['number', 'email'].includes(((el as HTMLInputElement).type || '').toLowerCase());

    let start = curVal.length;
    let end = curVal.length;
    if (canSelect) {
      try {
        if (typeof el.selectionStart === 'number') start = el.selectionStart;
        if (typeof el.selectionEnd === 'number') end = el.selectionEnd;
      } catch { }
    }

    if (action === 'enter') {
      if (el.tagName.toUpperCase() === 'TEXTAREA') {
        const next = curVal.slice(0, start) + '\n' + curVal.slice(end);
        setNativeReactInputValue(el, next);
        if (canSelect) {
          try { el.setSelectionRange(start + 1, start + 1); } catch { }
        }
        syncPreviewFromElement(el);
      } else {
        el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
        el.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
        setVisible(false);
      }
      return;
    }

    let nextVal = curVal;
    let nextCursor = start;

    if (action === 'clear') {
      nextVal = '';
      nextCursor = 0;
    } else if (action === 'backspace') {
      if (end > start) {
        nextVal = curVal.slice(0, start) + curVal.slice(end);
        nextCursor = start;
      } else if (start > 0) {
        nextVal = curVal.slice(0, start - 1) + curVal.slice(end);
        nextCursor = start - 1;
      }
    } else if (action === 'insert') {
      const charOut = (shift || capsLock) && mode === 'abc' ? text.toUpperCase() : text;
      nextVal = curVal.slice(0, start) + charOut + curVal.slice(end);
      nextCursor = start + charOut.length;
      if (shift && !capsLock) setShift(false);
    }

    setNativeReactInputValue(el, nextVal);
    if (canSelect) {
      try {
        el.setSelectionRange(nextCursor, nextCursor);
      } catch { }
    }
    syncPreviewFromElement(el);
  };

  const preventBlur = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
  };

  const isUpper = shift || capsLock;

  const keyStyle: React.CSSProperties = {
    flex: 1,
    minWidth: 36,
    height: 44,
    borderRadius: 8,
    border: '1px solid rgba(232, 207, 175, 0.28)',
    background: 'linear-gradient(180deg, #3D0A19 0%, #2B0410 100%)',
    color: '#FFF8F0',
    fontSize: 16,
    fontWeight: 700,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
    boxShadow: '0 2px 0 rgba(0,0,0,0.45)',
    padding: '0 6px',
  };

  const actionKeyStyle: React.CSSProperties = {
    ...keyStyle,
    background: 'linear-gradient(180deg, #6A142D 0%, #4A091C 100%)',
    color: '#F7DFC2',
    fontSize: 13.5,
    fontWeight: 800,
  };

  const primaryKeyStyle: React.CSSProperties = {
    ...keyStyle,
    background: 'linear-gradient(180deg, #E8CFAF 0%, #D4B286 100%)',
    color: '#2B0410',
    border: '1px solid #F5E6D3',
    fontSize: 14,
    fontWeight: 900,
  };

  return (
    <div id="kanaf-osk-root">
      {/* Always-available Floating Toggle Button on Every Page */}
      <button
        type="button"
        onMouseDown={preventBlur}
        onClick={() => {
          const next = !visible;
          setVisible(next);
          if (next) {
            syncPreviewFromElement(getTargetInput());
          }
        }}
        title={visible ? 'Hide On-Screen Keyboard' : 'Show On-Screen Keyboard'}
        style={{
          position: 'fixed',
          right: 16,
          bottom: visible ? 316 : 16,
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          gap: 7,
          padding: '10px 15px',
          borderRadius: 999,
          border: '2px solid #E8CFAF',
          background: visible
            ? 'linear-gradient(135deg, #E8CFAF 0%, #D6B489 100%)'
            : 'linear-gradient(135deg, #440112 0%, #6B0E26 100%)',
          color: visible ? '#2B0410' : '#F7EAD7',
          fontWeight: 800,
          fontSize: 13,
          letterSpacing: 0.3,
          cursor: 'pointer',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.38)',
          userSelect: 'none',
          transition: 'bottom 0.18s ease, transform 0.12s ease',
        }}
      >
        <Ionicons
          name={visible ? 'chevron-down-circle' : 'keypad'}
          size={18}
          color={visible ? '#2B0410' : '#E8CFAF'}
        />
        <span>{visible ? 'Hide Keyboard' : 'Keyboard'}</span>
      </button>

      {/* Docked Full Touch POS On-Screen Keyboard */}
      {visible && (
        <div
          onMouseDown={preventBlur}
          style={{
            position: 'fixed',
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 99998,
            background: 'linear-gradient(180deg, #25030C 0%, #160107 100%)',
            borderTop: '2.5px solid #E8CFAF',
            boxShadow: '0 -12px 36px rgba(0, 0, 0, 0.6)',
            padding: '8px 12px 12px 12px',
            userSelect: 'none',
          }}
        >
          <div style={{ maxWidth: 940, margin: '0 auto' }}>
            {/* Top Utility & Live Preview Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 8,
                flexWrap: 'wrap',
              }}
            >
              {/* Mode Switchers */}
              <div style={{ display: 'flex', gap: 5 }}>
                {(['abc', 'num', 'sym'] as KeyboardMode[]).map((m) => {
                  const active = mode === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onMouseDown={preventBlur}
                      onClick={() => setMode(m)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 7,
                        border: active ? '1.5px solid #E8CFAF' : '1px solid rgba(232,207,175,0.28)',
                        background: active ? '#E8CFAF' : '#350715',
                        color: active ? '#2B0410' : '#F7EAD7',
                        fontWeight: 800,
                        fontSize: 12,
                        cursor: 'pointer',
                      }}
                    >
                      {m === 'abc' ? 'ABC' : m === 'num' ? '123' : '!@#'}
                    </button>
                  );
                })}
              </div>

              {/* Active Input Live Preview */}
              <div
                style={{
                  flex: 1,
                  minWidth: 160,
                  background: '#100105',
                  border: '1px solid rgba(232,207,175,0.3)',
                  borderRadius: 7,
                  padding: '5px 10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  overflow: 'hidden',
                }}
              >
                <span
                  style={{
                    color: previewText ? '#FFFFFF' : '#B89B84',
                    fontSize: 13.5,
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {previewText
                    ? isPasswordField
                      ? '•'.repeat(previewText.length)
                      : previewText
                    : previewLabel}
                </span>
                {previewText ? (
                  <button
                    type="button"
                    onMouseDown={preventBlur}
                    onClick={() => applyEdit('clear')}
                    style={{
                      background: 'rgba(239,68,68,0.2)',
                      border: '1px solid rgba(239,68,68,0.5)',
                      color: '#FCA5A5',
                      borderRadius: 5,
                      padding: '2px 7px',
                      fontSize: 11,
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    Clear
                  </button>
                ) : null}
              </div>

              {/* Auto-Open Toggle */}
              <button
                type="button"
                onMouseDown={preventBlur}
                onClick={() => setAutoPop((v) => !v)}
                style={{
                  padding: '6px 10px',
                  borderRadius: 7,
                  border: autoPop ? '1px solid #4ADE80' : '1px solid rgba(232,207,175,0.25)',
                  background: autoPop ? 'rgba(34,197,94,0.2)' : '#2B0410',
                  color: autoPop ? '#86EFAC' : '#D6C3B3',
                  fontWeight: 800,
                  fontSize: 11.5,
                  cursor: 'pointer',
                }}
              >
                Auto-Open: {autoPop ? 'ON' : 'OFF'}
              </button>

              {/* Close Button */}
              <button
                type="button"
                onMouseDown={preventBlur}
                onClick={() => setVisible(false)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 7,
                  border: '1px solid rgba(248,113,113,0.5)',
                  background: '#7F1D1D',
                  color: '#FFFFFF',
                  fontWeight: 900,
                  fontSize: 12,
                  cursor: 'pointer',
                }}
              >
                ✕ Close
              </button>
            </div>

            {/* KEYBOARD BODY */}
            {mode === 'abc' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {/* Row 0: Numbers */}
                <div style={{ display: 'flex', gap: 5 }}>
                  {NUM_ROW.map((k) => (
                    <button key={k} type="button" onMouseDown={preventBlur} onClick={() => applyEdit('insert', k)} style={keyStyle}>
                      {k}
                    </button>
                  ))}
                  <button
                    type="button"
                    onMouseDown={preventBlur}
                    onClick={() => applyEdit('backspace')}
                    style={{ ...actionKeyStyle, flex: 1.5 }}
                  >
                    ⌫
                  </button>
                </div>

                {/* Row 1: Q-P */}
                <div style={{ display: 'flex', gap: 5 }}>
                  {ROW_1.map((k) => (
                    <button key={k} type="button" onMouseDown={preventBlur} onClick={() => applyEdit('insert', k)} style={keyStyle}>
                      {isUpper ? k.toUpperCase() : k}
                    </button>
                  ))}
                </div>

                {/* Row 2: A-L */}
                <div style={{ display: 'flex', gap: 5, padding: '0 14px' }}>
                  {ROW_2.map((k) => (
                    <button key={k} type="button" onMouseDown={preventBlur} onClick={() => applyEdit('insert', k)} style={keyStyle}>
                      {isUpper ? k.toUpperCase() : k}
                    </button>
                  ))}
                </div>

                {/* Row 3: Shift + Z-M + Enter */}
                <div style={{ display: 'flex', gap: 5 }}>
                  <button
                    type="button"
                    onMouseDown={preventBlur}
                    onClick={() => {
                      if (capsLock) {
                        setCapsLock(false);
                        setShift(false);
                      } else if (shift) {
                        setCapsLock(true);
                      } else {
                        setShift(true);
                      }
                    }}
                    style={{
                      ...actionKeyStyle,
                      flex: 1.5,
                      background: capsLock ? '#E8CFAF' : shift ? '#8A1C3C' : actionKeyStyle.background,
                      color: capsLock ? '#2B0410' : '#F7DFC2',
                    }}
                  >
                    {capsLock ? 'CAPS' : '⇧ Shift'}
                  </button>
                  {ROW_3.map((k) => (
                    <button key={k} type="button" onMouseDown={preventBlur} onClick={() => applyEdit('insert', k)} style={keyStyle}>
                      {isUpper ? k.toUpperCase() : k}
                    </button>
                  ))}
                  <button
                    type="button"
                    onMouseDown={preventBlur}
                    onClick={() => applyEdit('enter')}
                    style={{ ...primaryKeyStyle, flex: 1.7 }}
                  >
                    ↵ Done
                  </button>
                </div>

                {/* Row 4: Spacebar + Quick Chars */}
                <div style={{ display: 'flex', gap: 5 }}>
                  <button type="button" onMouseDown={preventBlur} onClick={() => setMode('num')} style={{ ...actionKeyStyle, flex: 1.2 }}>
                    123
                  </button>
                  <button type="button" onMouseDown={preventBlur} onClick={() => applyEdit('insert', '-')} style={{ ...keyStyle, flex: 0.8 }}>
                    -
                  </button>
                  <button type="button" onMouseDown={preventBlur} onClick={() => applyEdit('insert', ' ')} style={{ ...keyStyle, flex: 4.5, fontSize: 13 }}>
                    SPACE
                  </button>
                  <button type="button" onMouseDown={preventBlur} onClick={() => applyEdit('insert', '.')} style={{ ...keyStyle, flex: 0.8 }}>
                    .
                  </button>
                  <button type="button" onMouseDown={preventBlur} onClick={() => applyEdit('insert', '@')} style={{ ...keyStyle, flex: 0.8 }}>
                    @
                  </button>
                  <button type="button" onMouseDown={preventBlur} onClick={() => applyEdit('clear')} style={{ ...actionKeyStyle, flex: 1.2 }}>
                    Clear
                  </button>
                </div>
              </div>
            )}

            {mode === 'num' && (
              <div style={{ maxWidth: 460, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                {[
                  ['7', '8', '9', '⌫'],
                  ['4', '5', '6', 'Clear'],
                  ['1', '2', '3', 'ABC'],
                  ['00', '0', '.', '↵ Done'],
                ].map((row, rIdx) => (
                  <div key={rIdx} style={{ display: 'flex', gap: 6 }}>
                    {row.map((k) => {
                      const isBack = k === '⌫';
                      const isClear = k === 'Clear';
                      const isAbc = k === 'ABC';
                      const isDone = k === '↵ Done';
                      return (
                        <button
                          key={k}
                          type="button"
                          onMouseDown={preventBlur}
                          onClick={() => {
                            if (isBack) applyEdit('backspace');
                            else if (isClear) applyEdit('clear');
                            else if (isAbc) setMode('abc');
                            else if (isDone) applyEdit('enter');
                            else applyEdit('insert', k);
                          }}
                          style={{
                            ...(isDone ? primaryKeyStyle : isBack || isClear || isAbc ? actionKeyStyle : keyStyle),
                            height: 52,
                            fontSize: isDone || isClear || isAbc ? 15 : 20,
                          }}
                        >
                          {k}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}

            {mode === 'sym' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', gap: 5 }}>
                  {SYM_ROW_1.map((k) => (
                    <button key={k} type="button" onMouseDown={preventBlur} onClick={() => applyEdit('insert', k)} style={keyStyle}>
                      {k}
                    </button>
                  ))}
                  <button type="button" onMouseDown={preventBlur} onClick={() => applyEdit('backspace')} style={{ ...actionKeyStyle, flex: 1.4 }}>
                    ⌫
                  </button>
                </div>
                <div style={{ display: 'flex', gap: 5 }}>
                  {SYM_ROW_2.map((k) => (
                    <button key={k} type="button" onMouseDown={preventBlur} onClick={() => applyEdit('insert', k)} style={keyStyle}>
                      {k}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 5 }}>
                  <button type="button" onMouseDown={preventBlur} onClick={() => setMode('abc')} style={{ ...actionKeyStyle, flex: 1.4 }}>
                    ABC
                  </button>
                  {SYM_ROW_3.map((k, idx) => (
                    <button key={`${k}-${idx}`} type="button" onMouseDown={preventBlur} onClick={() => applyEdit('insert', k)} style={keyStyle}>
                      {k}
                    </button>
                  ))}
                  <button type="button" onMouseDown={preventBlur} onClick={() => applyEdit('enter')} style={{ ...primaryKeyStyle, flex: 1.6 }}>
                    ↵ Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
