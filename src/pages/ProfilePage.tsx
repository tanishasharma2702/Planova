import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { getEventsByUser } from '../services/dataService';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import {
  User,
  Mail,
  MapPin,
  Calendar,
  Lock,
  Edit2,
  Camera,
  Upload,
  Check,
  Shield,
  Layers,
  Sparkles,
  RefreshCw,
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user, isDemoMode, resetDemoData, updateProfileDetails, changePassword } = useAuth();
  const isHi = i18n.language.startsWith('hi');

  const [eventsCount, setEventsCount] = useState({ total: 0, upcoming: 0, completed: 0 });
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Edit Profile Form
  const [editForm, setEditForm] = useState({
    fullName: user?.fullName || '',
    age: user?.age || 25,
    address: user?.address || '',
    city: user?.city || '',
    state: user?.state || '',
    avatarId: user?.avatarId || 'av1',
    photoURL: user?.photoURL || '',
  });

  // Change Password Form
  const [passwordForm, setPasswordForm] = useState({
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setEditForm({
        fullName: user.fullName,
        age: user.age,
        address: user.address,
        city: user.city,
        state: user.state,
        avatarId: user.avatarId || 'av1',
        photoURL: user.photoURL || '',
      });

      getEventsByUser(user.uid).then((events) => {
        const upcoming = events.filter((e) => e.status === 'upcoming').length;
        const completed = events.filter((e) => e.status === 'completed').length;
        setEventsCount({ total: events.length, upcoming, completed });
      });
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfileDetails({
      fullName: editForm.fullName,
      age: Number(editForm.age),
      address: editForm.address,
      city: editForm.city,
      state: editForm.state,
      avatarId: editForm.avatarId,
      photoURL: editForm.photoURL,
    });
    setIsEditModalOpen(false);
    setSuccessMsg(isHi ? 'प्रोफ़ाइल सफलतापूर्वक अपडेट की गई!' : 'Profile successfully updated!');
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError(isHi ? 'पासवर्ड मेल नहीं खाते।' : 'Passwords do not match.');
      return;
    }
    try {
      await changePassword(passwordForm.newPassword);
      setIsPasswordModalOpen(false);
      setPasswordForm({ newPassword: '', confirmPassword: '' });
      setPasswordError(null);
      setSuccessMsg(isHi ? 'पासवर्ड सफलतापूर्वक बदल दिया गया!' : 'Password changed successfully!');
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: unknown) {
      setPasswordError(err instanceof Error ? err.message : 'Could not change password.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] dark:bg-planova-dark-bg text-planova-brown dark:text-planova-dark-text py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Profile Card Header */}
        <Card variant="default" className="p-6 sm:p-8 dark:bg-planova-dark-card dark:border-planova-dark-border">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-3xl border-2 border-planova-rose overflow-hidden bg-planova-cream-200 flex items-center justify-center text-4xl shadow-warm-md shrink-0">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt={user.fullName} className="w-full h-full object-cover" />
                ) : (
                  <span>👑</span>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-display font-bold text-planova-brown dark:text-planova-cream-100">
                    {user?.fullName}
                  </h1>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                    isDemoMode
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-planova-olive/30 text-planova-brown-900'
                  }`}>
                    {isDemoMode ? 'PLANOVA Demo Account' : 'Verified Host'}
                  </span>
                </div>
                <p className="text-xs text-planova-brown/70 dark:text-planova-dark-muted mt-0.5">
                  {user?.email}
                </p>
                <p className="text-xs font-medium text-planova-rose mt-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>
                    {user?.city ? `${user.city}, ${user.state}` : 'India'}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditModalOpen(true)}
                leftIcon={<Edit2 className="w-3.5 h-3.5" />}
                className="text-xs"
              >
                {isHi ? 'प्रोफ़ाइल संपादित करें' : 'Edit Profile'}
              </Button>
              <Button
                variant="cream"
                size="sm"
                onClick={() => setIsPasswordModalOpen(true)}
                leftIcon={<Lock className="w-3.5 h-3.5" />}
                className="text-xs"
              >
                {isHi ? 'पासवर्ड बदलें' : 'Change Password'}
              </Button>
            </div>
          </div>
        </Card>

        {/* Sample Event Showcase for Demo Account */}
        {isDemoMode && (
          <Card variant="default" className="p-6 bg-gradient-to-br from-amber-50/70 via-white to-rose-50/50 border-amber-200 dark:border-planova-dark-border dark:bg-planova-dark-card space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold uppercase tracking-wider mb-2">
                  <Sparkles className="w-3 h-3 text-amber-600" />
                  <span>College Demo Showcase Event</span>
                </div>
                <h3 className="text-lg font-display font-bold text-planova-brown dark:text-planova-cream-100">
                  Royal Wedding – Jaipur
                </h3>
                <p className="text-xs text-planova-brown/70 dark:text-planova-dark-muted mt-0.5">
                  The Grand Rambagh Heritage Palace • 3 Days Celebration
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => window.location.href = '/events/evt_demo_jaipur_royal'}
                  className="text-xs"
                >
                  Manage Event
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetDemoData}
                  leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                  className="text-xs border-amber-300 hover:bg-amber-100"
                >
                  Reset Demo Data
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-white/80 dark:bg-planova-dark-surface border border-amber-100">
                <span className="text-[10px] font-bold uppercase text-planova-brown/60 block">Host Name</span>
                <span className="text-xs font-semibold text-planova-brown dark:text-planova-dark-text mt-0.5 block">Maya</span>
              </div>
              <div className="p-3 rounded-xl bg-white/80 dark:bg-planova-dark-surface border border-amber-100">
                <span className="text-[10px] font-bold uppercase text-planova-brown/60 block">Guest Count</span>
                <span className="text-xs font-semibold text-planova-rose mt-0.5 block">450 Confirmed Guests</span>
              </div>
              <div className="p-3 rounded-xl bg-white/80 dark:bg-planova-dark-surface border border-amber-100">
                <span className="text-[10px] font-bold uppercase text-planova-brown/60 block">Total Budget</span>
                <span className="text-xs font-semibold text-emerald-700 mt-0.5 block">₹18,50,000 (INR)</span>
              </div>
              <div className="p-3 rounded-xl bg-white/80 dark:bg-planova-dark-surface border border-amber-100">
                <span className="text-[10px] font-bold uppercase text-planova-brown/60 block">Decor Theme</span>
                <span className="text-xs font-semibold text-planova-brown dark:text-planova-dark-text mt-0.5 block">Royal Mughal Marigold</span>
              </div>
            </div>
          </Card>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold flex items-center gap-2 animate-fade-in">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Real Celebration Statistics */}
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border text-center">
            <span className="text-[10px] uppercase font-bold text-planova-brown/60 dark:text-planova-dark-muted block">
              Total Celebrations
            </span>
            <span className="text-2xl sm:text-3xl font-display font-bold text-planova-brown dark:text-planova-cream-100 mt-1 block">
              {eventsCount.total}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border text-center">
            <span className="text-[10px] uppercase font-bold text-planova-brown/60 dark:text-planova-dark-muted block">
              Upcoming Events
            </span>
            <span className="text-2xl sm:text-3xl font-display font-bold text-planova-rose mt-1 block">
              {eventsCount.upcoming}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border text-center">
            <span className="text-[10px] uppercase font-bold text-planova-brown/60 dark:text-planova-dark-muted block">
              Completed Events
            </span>
            <span className="text-2xl sm:text-3xl font-display font-bold text-planova-olive mt-1 block">
              {eventsCount.completed}
            </span>
          </div>
        </div>

        {/* Detailed Account Details */}
        <Card variant="default" className="p-6 dark:bg-planova-dark-card dark:border-planova-dark-border space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100 flex items-center gap-2">
            <Shield className="w-4 h-4 text-planova-rose" />
            <span>Personal Information</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-planova-cream-50 dark:bg-planova-dark-surface">
              <span className="text-planova-brown/60 dark:text-planova-dark-muted block uppercase font-bold text-[10px]">
                Full Name
              </span>
              <span className="font-semibold text-planova-brown dark:text-planova-dark-text mt-0.5 block">
                {user?.fullName}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-planova-cream-50 dark:bg-planova-dark-surface">
              <span className="text-planova-brown/60 dark:text-planova-dark-muted block uppercase font-bold text-[10px]">
                Age
              </span>
              <span className="font-semibold text-planova-brown dark:text-planova-dark-text mt-0.5 block">
                {user?.age} Years
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-planova-cream-50 dark:bg-planova-dark-surface">
              <span className="text-planova-brown/60 dark:text-planova-dark-muted block uppercase font-bold text-[10px]">
                Email Address
              </span>
              <span className="font-semibold text-planova-brown dark:text-planova-dark-text mt-0.5 block">
                {user?.email}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-planova-cream-50 dark:bg-planova-dark-surface">
              <span className="text-planova-brown/60 dark:text-planova-dark-muted block uppercase font-bold text-[10px]">
                Account Created Date
              </span>
              <span className="font-semibold text-planova-brown dark:text-planova-dark-text mt-0.5 block">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Active'}
              </span>
            </div>

            <div className="col-span-1 sm:col-span-2 p-3.5 rounded-xl bg-planova-cream-50 dark:bg-planova-dark-surface">
              <span className="text-planova-brown/60 dark:text-planova-dark-muted block uppercase font-bold text-[10px]">
                Residential Address
              </span>
              <span className="font-semibold text-planova-brown dark:text-planova-dark-text mt-0.5 block">
                {user?.address || 'Not Provided'}, {user?.city}, {user?.state}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Profile Information"
        maxWidth="md"
      >
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase mb-1">Full Name</label>
            <input
              type="text"
              required
              value={editForm.fullName}
              onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Age</label>
              <input
                type="number"
                required
                value={editForm.age}
                onChange={(e) => setEditForm({ ...editForm, age: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">City</label>
              <input
                type="text"
                required
                value={editForm.city}
                onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1">Residential Address</label>
            <input
              type="text"
              required
              value={editForm.address}
              onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1">State</label>
            <input
              type="text"
              required
              value={editForm.state}
              onChange={(e) => setEditForm({ ...editForm, state: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <Button variant="ghost" type="button" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        title="Change Password"
        maxWidth="sm"
      >
        <form onSubmit={handleChangePassword} className="space-y-4">
          {passwordError && (
            <div className="p-3 rounded-xl bg-rose-50 text-rose-800 text-xs font-semibold">
              {passwordError}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase mb-1">New Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1">Confirm New Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <Button variant="ghost" type="button" onClick={() => setIsPasswordModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Update Password
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
