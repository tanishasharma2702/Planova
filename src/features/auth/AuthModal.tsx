import React, { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import {
  User,
  Mail,
  Lock,
  MapPin,
  Calendar,
  Camera,
  Upload,
  Check,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
}

const PREDEFINED_AVATARS = [
  { id: 'av1', emoji: '👑', label: 'Royal Host', bg: 'bg-amber-100 border-amber-300' },
  { id: 'av2', emoji: '🌸', label: 'Lotus Flower', bg: 'bg-rose-100 border-rose-300' },
  { id: 'av3', emoji: '🦚', label: 'Peacock Grace', bg: 'bg-emerald-100 border-emerald-300' },
  { id: 'av4', emoji: '🦁', label: 'Royal Lion', bg: 'bg-orange-100 border-orange-300' },
  { id: 'av5', emoji: '✨', label: 'Celebration Star', bg: 'bg-yellow-100 border-yellow-300' },
  { id: 'av6', emoji: '🌿', label: 'Nature Serenity', bg: 'bg-green-100 border-green-300' },
  { id: 'av7', emoji: '💃', label: 'Festive Joy', bg: 'bg-pink-100 border-pink-300' },
  { id: 'av8', emoji: '🤵', label: 'Classic Elegance', bg: 'bg-blue-100 border-blue-300' },
];

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login',
}) => {
  const { t, i18n } = useTranslation();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [selectedAvatar, setSelectedAvatar] = useState<string>('av1');
  const [customPhoto, setCustomPhoto] = useState<string | null>(null);
  const [photoSource, setPhotoSource] = useState<'avatar' | 'upload' | 'camera'>('avatar');
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [registerData, setRegisterData] = useState({
    fullName: '',
    age: '',
    email: '',
    address: '',
    state: '',
    city: '',
    password: '',
    confirmPassword: '',
  });

  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
  });

  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'info' | 'error'; text: string } | null>(null);

  const startCamera = async () => {
    try {
      setPhotoSource('camera');
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setIsCameraActive(false);
      setFeedbackMsg({
        type: 'error',
        text: 'Camera access denied or unavailable. Please select an avatar or upload an image.',
      });
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 320;
      canvas.height = videoRef.current.videoHeight || 240;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCustomPhoto(dataUrl);
        stopCamera();
      }
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        if (uploadEvent.target?.result) {
          setCustomPhoto(uploadEvent.target.result as string);
          setPhotoSource('upload');
          stopCamera();
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const { login, register, enterDemoMode } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  const handleExploreDemo = async () => {
    setIsDemoLoading(true);
    try {
      await enterDemoMode();
      stopCamera();
      onClose();
      navigate('/dashboard');
    } catch (err: unknown) {
      setFeedbackMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to launch demo mode.',
      });
    } finally {
      setIsDemoLoading(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackMsg(null);
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        await login(loginData.email, loginData.password);
        stopCamera();
        onClose();
        navigate('/dashboard');
      } else {
        if (registerData.password !== registerData.confirmPassword) {
          setFeedbackMsg({
            type: 'error',
            text: i18n.language.startsWith('hi')
              ? 'पासवर्ड और पुष्टि पासवर्ड मेल नहीं खाते।'
              : 'Passwords do not match.',
          });
          setIsSubmitting(false);
          return;
        }

        await register({
          fullName: registerData.fullName,
          age: Number(registerData.age),
          email: registerData.email,
          address: registerData.address,
          state: registerData.state,
          city: registerData.city,
          password: registerData.password,
          photoURL: customPhoto || '',
          avatarId: selectedAvatar,
        });

        stopCamera();
        onClose();
        navigate('/dashboard');
      }
    } catch (err: unknown) {
      setFeedbackMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Authentication failed. Please verify details.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        stopCamera();
        onClose();
      }}
      maxWidth={mode === 'register' ? '2xl' : 'md'}
    >
      {/* Mode Switch Tabs */}
      <div className="flex border-b border-planova-cream-300 pb-4 mb-6">
        <button
          onClick={() => {
            stopCamera();
            setMode('login');
            setFeedbackMsg(null);
          }}
          className={`flex-1 pb-2 text-center text-sm font-bold transition-all relative ${
            mode === 'login'
              ? 'text-planova-rose border-b-2 border-planova-rose'
              : 'text-planova-brown/60 hover:text-planova-brown'
          }`}
        >
          {t('nav.login')}
        </button>
        <button
          onClick={() => {
            setMode('register');
            setFeedbackMsg(null);
          }}
          className={`flex-1 pb-2 text-center text-sm font-bold transition-all relative ${
            mode === 'register'
              ? 'text-planova-rose border-b-2 border-planova-rose'
              : 'text-planova-brown/60 hover:text-planova-brown'
          }`}
        >
          {t('nav.register')}
        </button>
      </div>

      {/* Notice Message */}
      {feedbackMsg && (
        <div
          className={`p-3.5 mb-5 rounded-xl text-xs flex items-start gap-2.5 ${
            feedbackMsg.type === 'error'
              ? 'bg-rose-50 text-rose-800 border border-rose-200'
              : 'bg-planova-cream-200 text-planova-brown-900 border border-planova-cream-400'
          }`}
        >
          {feedbackMsg.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
          ) : (
            <Sparkles className="w-4 h-4 shrink-0 text-planova-rose mt-0.5" />
          )}
          <span>{feedbackMsg.text}</span>
        </div>
      )}

      {/* Instant Demo Access Banner */}
      <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-planova-cream-200 via-planova-pink/20 to-planova-cream-100 border border-planova-rose/30 text-center">
        <div className="flex items-center justify-center gap-2 mb-1.5">
          <Sparkles className="w-4 h-4 text-planova-rose" />
          <span className="text-xs font-bold uppercase tracking-wider text-planova-brown">
            {i18n.language.startsWith('hi') ? 'कॉलेज लाइव डेमो मोड' : 'College Live Demo Mode'}
          </span>
        </div>
        <p className="text-xs text-planova-brown/80 mb-3">
          {i18n.language.startsWith('hi')
            ? 'बिना साइन-अप या पासवर्ड के तुरंत "रॉयल वेडिंग - जयपुर" लाइव शोकेस एक्सप्लोर करें।'
            : 'Explore the full preloaded "Royal Wedding – Jaipur" showcase instantly without signing up.'}
        </p>
        <Button
          type="button"
          variant="primary"
          size="md"
          className="w-full justify-center shadow-rose-glow font-semibold"
          onClick={handleExploreDemo}
          isLoading={isDemoLoading}
        >
          <Sparkles className="w-4 h-4 mr-2" />
          {i18n.language.startsWith('hi') ? 'एक्सप्लोर प्लानोवा डेमो (1-क्लिक प्रवेश)' : 'Explore PLANOVA Demo (1-Click)'}
        </Button>
      </div>

      <div className="relative flex py-2 items-center mb-4">
        <div className="flex-grow border-t border-planova-cream-300"></div>
        <span className="flex-shrink mx-4 text-[11px] font-semibold text-planova-brown/50 uppercase tracking-wider">
          {i18n.language.startsWith('hi') ? 'या अपने खाते से जारी रखें' : 'Or Continue With Account'}
        </span>
        <div className="flex-grow border-t border-planova-cream-300"></div>
      </div>

      {/* LOGIN FORM */}
      {mode === 'login' ? (
        <form onSubmit={handleAuthSubmit} className="space-y-4">
          <div className="text-center mb-6">
            <h3 className="text-2xl font-display font-bold text-planova-brown">
              {t('auth.loginTitle')}
            </h3>
            <p className="text-xs text-planova-brown/70 mt-1">
              {t('auth.loginSubtitle')}
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1.5">
              {t('auth.emailLabel')}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-planova-brown/40 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={loginData.email}
                onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                placeholder="name@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-planova-cream-300 text-xs sm:text-sm text-planova-brown focus:ring-2 focus:ring-planova-rose focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider">
                {t('auth.passwordLabel')}
              </label>
              <a href="#forgot" className="text-xs font-semibold text-planova-rose hover:underline">
                {t('auth.forgotPassword')}
              </a>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-planova-brown/40 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-planova-cream-300 text-xs sm:text-sm text-planova-brown focus:ring-2 focus:ring-planova-rose focus:outline-none"
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isSubmitting}
            className="w-full justify-center shadow-rose-glow mt-4"
          >
            {t('auth.signInBtn')}
          </Button>

          <p className="text-center text-xs text-planova-brown/70 pt-2">
            {t('auth.dontHaveAccount')}{' '}
            <button
              type="button"
              onClick={() => setMode('register')}
              className="font-bold text-planova-rose hover:underline"
            >
              {t('nav.register')}
            </button>
          </p>
        </form>
      ) : (
        /* REGISTER FORM */
        <form onSubmit={handleAuthSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
          <div className="text-center mb-4">
            <h3 className="text-2xl font-display font-bold text-planova-brown">
              {t('auth.registerTitle')}
            </h3>
            <p className="text-xs text-planova-brown/70 mt-1">
              {t('auth.registerSubtitle')}
            </p>
          </div>

          {/* Profile Picture & Avatar Selector */}
          <div className="p-4 rounded-2xl bg-planova-cream-50 border border-planova-cream-300">
            <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-2">
              {t('auth.photoOption')}
            </label>

            <div className="flex flex-col sm:flex-row items-center gap-5">
              {/* Selected Photo / Avatar Preview */}
              <div className="relative w-20 h-20 rounded-2xl border-2 border-planova-rose flex items-center justify-center text-3xl overflow-hidden bg-white shadow-warm-sm shrink-0">
                {customPhoto ? (
                  <img src={customPhoto} alt="Selected profile" className="w-full h-full object-cover" />
                ) : (
                  <span>
                    {PREDEFINED_AVATARS.find((a) => a.id === selectedAvatar)?.emoji || '👑'}
                  </span>
                )}
              </div>

              {/* Action Buttons for Avatar / Camera / Upload */}
              <div className="flex-1 w-full space-y-2">
                <div className="flex flex-wrap gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-planova-cream-400 bg-white text-xs font-semibold text-planova-brown hover:bg-planova-cream-100 transition-colors">
                    <Upload className="w-3.5 h-3.5 text-planova-rose" />
                    <span>Upload Picture</span>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>

                  <button
                    type="button"
                    onClick={startCamera}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-planova-cream-400 bg-white text-xs font-semibold text-planova-brown hover:bg-planova-cream-100 transition-colors"
                  >
                    <Camera className="w-3.5 h-3.5 text-planova-olive" />
                    <span>Take Photo</span>
                  </button>
                </div>

                {/* Predefined Avatar Gallery */}
                <div className="pt-2">
                  <span className="text-[10px] uppercase font-bold text-planova-brown/60 block mb-1.5">
                    {t('auth.avatarSelect')}
                  </span>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                    {PREDEFINED_AVATARS.map((av) => (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => {
                          setSelectedAvatar(av.id);
                          setCustomPhoto(null);
                          setPhotoSource('avatar');
                          stopCamera();
                        }}
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center text-lg transition-transform hover:scale-105 ${
                          av.bg
                        } ${
                          selectedAvatar === av.id && !customPhoto
                            ? 'ring-2 ring-planova-rose scale-110 shadow-sm'
                            : ''
                        }`}
                        title={av.label}
                      >
                        {av.emoji}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Camera Viewport Modal Container */}
            {isCameraActive && (
              <div className="mt-4 p-3 rounded-xl bg-black text-center">
                <video ref={videoRef} autoPlay playsInline className="w-full max-h-48 rounded-lg mx-auto object-cover" />
                <div className="mt-2.5 flex justify-center gap-3">
                  <Button type="button" size="sm" variant="primary" onClick={capturePhoto}>
                    Capture
                  </Button>
                  <Button type="button" size="sm" variant="ghost" onClick={stopCamera} className="text-white">
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Form Fields Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
                {t('auth.fullNameLabel')} *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-planova-brown/40 absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  value={registerData.fullName}
                  onChange={(e) => setRegisterData({ ...registerData, fullName: e.target.value })}
                  placeholder="e.g. Radhika Sharma"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-planova-cream-300 text-xs text-planova-brown focus:ring-2 focus:ring-planova-rose focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
                {t('auth.ageLabel')} *
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-planova-brown/40 absolute left-3 top-2.5" />
                <input
                  type="number"
                  min="16"
                  max="120"
                  required
                  value={registerData.age}
                  onChange={(e) => setRegisterData({ ...registerData, age: e.target.value })}
                  placeholder="28"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-planova-cream-300 text-xs text-planova-brown focus:ring-2 focus:ring-planova-rose focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
              {t('auth.emailLabel')} *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-planova-brown/40 absolute left-3 top-2.5" />
              <input
                type="email"
                required
                value={registerData.email}
                onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                placeholder="radhika@example.com"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-planova-cream-300 text-xs text-planova-brown focus:ring-2 focus:ring-planova-rose focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
              {t('auth.addressLabel')} *
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-planova-brown/40 absolute left-3 top-2.5" />
              <input
                type="text"
                required
                value={registerData.address}
                onChange={(e) => setRegisterData({ ...registerData, address: e.target.value })}
                placeholder="Flat 402, Heritage Residency, Civil Lines"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-planova-cream-300 text-xs text-planova-brown focus:ring-2 focus:ring-planova-rose focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
                {t('auth.cityLabel')} *
              </label>
              <input
                type="text"
                required
                value={registerData.city}
                onChange={(e) => setRegisterData({ ...registerData, city: e.target.value })}
                placeholder="Jaipur"
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 text-xs text-planova-brown focus:ring-2 focus:ring-planova-rose focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
                {t('auth.stateLabel')} *
              </label>
              <input
                type="text"
                required
                value={registerData.state}
                onChange={(e) => setRegisterData({ ...registerData, state: e.target.value })}
                placeholder="Rajasthan"
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 text-xs text-planova-brown focus:ring-2 focus:ring-planova-rose focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
                {t('auth.passwordLabel')} *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-planova-brown/40 absolute left-3 top-2.5" />
                <input
                  type="password"
                  required
                  value={registerData.password}
                  onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                  placeholder="Min 8 characters"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-planova-cream-300 text-xs text-planova-brown focus:ring-2 focus:ring-planova-rose focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
                {t('auth.confirmPasswordLabel')} *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-planova-brown/40 absolute left-3 top-2.5" />
                <input
                  type="password"
                  required
                  value={registerData.confirmPassword}
                  onChange={(e) => setRegisterData({ ...registerData, confirmPassword: e.target.value })}
                  placeholder="Repeat password"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-planova-cream-300 text-xs text-planova-brown focus:ring-2 focus:ring-planova-rose focus:outline-none"
                />
              </div>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isSubmitting}
            className="w-full justify-center shadow-rose-glow mt-4"
          >
            {t('auth.signUpBtn')}
          </Button>

          <p className="text-center text-xs text-planova-brown/70 pt-2">
            {t('auth.alreadyHaveAccount')}{' '}
            <button
              type="button"
              onClick={() => setMode('login')}
              className="font-bold text-planova-rose hover:underline"
            >
              {t('nav.login')}
            </button>
          </p>
        </form>
      )}
    </Modal>
  );
};
