/**
 * PLANOVA Voice Service
 * Strictly ZERO-COST: Uses native browser Web Speech API (SpeechRecognition and SpeechSynthesis).
 * Zero external paid speech APIs, zero cloud costs, works client-side in modern browsers.
 * Supports English (en-IN) and Hindi (hi-IN) with graceful fallback.
 */

// Typing for SpeechRecognition across browsers
declare global {
  interface Window {
    SpeechRecognition?: any;
    webkitSpeechRecognition?: any;
  }
}

export type SupportedLanguage = 'en-IN' | 'hi-IN' | 'en' | 'hi';

class VoiceService {
  private recognition: any = null;
  private isCurrentlyListening: boolean = false;

  constructor() {
    this.initRecognition();
  }

  private initRecognition() {
    if (typeof window === 'undefined') return;

    const SpeechRecognitionClass =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognitionClass) {
      try {
        this.recognition = new SpeechRecognitionClass();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.maxAlternatives = 1;
      } catch (err) {
        console.warn('SpeechRecognition initialization error:', err);
        this.recognition = null;
      }
    }
  }

  /**
   * Check if Speech Recognition (Voice-to-Text) is supported by current browser
   */
  public isSpeechRecognitionSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  /**
   * Check if Speech Synthesis (Text-to-Speech) is supported by current browser
   */
  public isSpeechSynthesisSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  }

  /**
   * Start listening to microphone input with live transcript callbacks
   */
  public startListening(options: {
    lang?: SupportedLanguage;
    onResult: (transcript: string, isFinal: boolean) => void;
    onError?: (error: string) => void;
    onEnd?: () => void;
  }): boolean {
    if (!this.isSpeechRecognitionSupported()) {
      if (options.onError) {
        options.onError('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
      }
      return false;
    }

    if (!this.recognition) {
      this.initRecognition();
    }

    if (!this.recognition) return false;

    // Stop any existing session
    this.stopListening();

    const selectedLang = options.lang === 'hi' || options.lang === 'hi-IN' ? 'hi-IN' : 'en-IN';
    this.recognition.lang = selectedLang;

    this.recognition.onstart = () => {
      this.isCurrentlyListening = true;
    };

    this.recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      const activeText = finalTranscript || interimTranscript;
      options.onResult(activeText, !!finalTranscript);
    };

    this.recognition.onerror = (event: any) => {
      this.isCurrentlyListening = false;
      let errorMsg = 'Voice recognition error';
      if (event.error === 'not-allowed') {
        errorMsg = 'Microphone permission denied. Please allow microphone access.';
      } else if (event.error === 'no-speech') {
        errorMsg = 'No speech was detected. Please try again.';
      } else if (event.error === 'network') {
        errorMsg = 'Network error during speech recognition.';
      }
      if (options.onError) {
        options.onError(errorMsg);
      }
    };

    this.recognition.onend = () => {
      this.isCurrentlyListening = false;
      if (options.onEnd) {
        options.onEnd();
      }
    };

    try {
      this.recognition.start();
      return true;
    } catch (err) {
      console.warn('Failed to start speech recognition:', err);
      this.isCurrentlyListening = false;
      return false;
    }
  }

  /**
   * Stop active listening session
   */
  public stopListening(): void {
    if (this.recognition && this.isCurrentlyListening) {
      try {
        this.recognition.stop();
      } catch (err) {
        // Ignore if already stopped
      }
    }
    this.isCurrentlyListening = false;
  }

  /**
   * Check if microphone is currently recording
   */
  public isListening(): boolean {
    return this.isCurrentlyListening;
  }

  /**
   * Speak text aloud using native SpeechSynthesis
   */
  public speak(
    text: string,
    lang?: SupportedLanguage,
    onEnd?: () => void
  ): boolean {
    if (!this.isSpeechSynthesisSupported()) {
      return false;
    }

    // Cancel any previous speech
    this.cancelSpeech();

    // Clean markdown and formatting from text for natural speech
    const cleanText = text
      .replace(/[*#_`~>]/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/\n+/g, ' ')
      .trim();

    if (!cleanText) return false;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    const selectedLang = lang === 'hi' || lang === 'hi-IN' ? 'hi-IN' : 'en-IN';
    utterance.lang = selectedLang;
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    // Pick appropriate voice if available
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const isHindi = selectedLang === 'hi-IN';
      const matchingVoice = voices.find((v) =>
        isHindi
          ? v.lang.startsWith('hi') || v.name.toLowerCase().includes('hindi')
          : v.lang.startsWith('en-IN') || v.lang.startsWith('en')
      );
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }
    }

    if (onEnd) {
      utterance.onend = () => onEnd();
      utterance.onerror = () => onEnd();
    }

    window.speechSynthesis.speak(utterance);
    return true;
  }

  /**
   * Cancel any active speech output
   */
  public cancelSpeech(): void {
    if (this.isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
  }

  /**
   * Check if speech is currently outputting
   */
  public isSpeaking(): boolean {
    if (!this.isSpeechSynthesisSupported()) return false;
    return window.speechSynthesis.speaking;
  }
}

export const voiceService = new VoiceService();
