// Italian Web Speech API pronunciation helper (works offline in iOS Safari & Chrome)

let cachedVoices: SpeechSynthesisVoice[] = [];

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    loadVoices();
  });
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakItalian(text: string, slow = false): void {
  if (!isSpeechSupported() || !text.trim()) return;

  try {
    window.speechSynthesis.cancel();
    // Clean slashes like "sono stato/a" -> "sono stato" for natural speech
    const cleaned = text
      .replace(/\/a\b/g, '')
      .replace(/\/e\b/g, '')
      .replace(/\/\s*-\s*a\b/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = 'it-IT';
    utterance.rate = slow ? 0.68 : 0.94;
    utterance.pitch = 1.0;

    const voices = loadVoices();
    const italianVoice =
      voices.find((v) => v.lang === 'it-IT' && v.localService) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('it'));
    if (italianVoice) {
      utterance.voice = italianVoice;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Fail silently on restricted browsers
  }
}
