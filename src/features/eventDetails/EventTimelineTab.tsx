import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Clock,
  Plus,
  Trash2,
  Edit2,
  AlertTriangle,
  Sparkles,
  Calendar,
  MapPin,
  CheckCircle,
  Layers,
} from 'lucide-react';
import { PlanovaEvent, TimelineActivity } from '../../types';
import { addTimelineActivity, updateTimelineActivity, deleteTimelineActivity } from '../../services/dataService';
import { generateEventSchedule, SuggestedScheduleActivity } from '../../services/geminiService';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';

interface EventTimelineTabProps {
  event: PlanovaEvent;
  timeline: TimelineActivity[];
  onRefresh: () => void;
}

const CATEGORIES = [
  'Ceremony',
  'Dining',
  'Entertainment',
  'Logistics',
  'Photo/Video',
  'Preparation',
  'Other',
];

export const EventTimelineTab: React.FC<EventTimelineTabProps> = ({ event, timeline, onRefresh }) => {
  const { i18n } = useTranslation();
  const isHi = i18n.language.startsWith('hi');

  const [activeDay, setActiveDay] = useState<number>(1);

  // Add / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<TimelineActivity | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    dayNumber: 1,
    startTime: '10:00',
    endTime: '12:00',
    location: '',
    category: 'Ceremony' as TimelineActivity['category'],
    description: '',
  });

  // AI Schedule Modal
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [generatingAiSchedule, setGeneratingAiSchedule] = useState(false);
  const [suggestedSchedule, setSuggestedSchedule] = useState<(SuggestedScheduleActivity & { selected: boolean })[]>([]);
  const [aiError, setAiError] = useState<string | null>(null);

  // Extract distinct days present in timeline
  const days = Array.from(new Set(timeline.map((t) => t.dayNumber || 1))).sort((a, b) => a - b);
  if (days.length === 0) days.push(1);

  // Filter activities for the active day
  const dayActivities = timeline
    .filter((a) => (a.dayNumber || 1) === activeDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  // Overlap Conflict Detection algorithm:
  // Checks if any two activities on the same day overlap in [startTime, endTime]
  const conflictingActivityIds = new Set<string>();
  for (let i = 0; i < dayActivities.length; i++) {
    for (let j = i + 1; j < dayActivities.length; j++) {
      const actA = dayActivities[i];
      const actB = dayActivities[j];
      // Time comparison: A starts before B ends AND A ends after B starts
      if (actA.startTime < actB.endTime && actA.endTime > actB.startTime) {
        conflictingActivityIds.add(actA.id);
        conflictingActivityIds.add(actB.id);
      }
    }
  }

  const handleOpenAdd = () => {
    setEditingActivity(null);
    setFormData({
      title: '',
      dayNumber: activeDay,
      startTime: '10:00',
      endTime: '11:30',
      location: event.location || '',
      category: 'Ceremony',
      description: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (act: TimelineActivity) => {
    setEditingActivity(act);
    setFormData({
      title: act.title,
      dayNumber: act.dayNumber || 1,
      startTime: act.startTime,
      endTime: act.endTime,
      location: act.location || '',
      category: act.category || 'Ceremony',
      description: act.description || '',
    });
    setIsModalOpen(true);
  };

  const handleSaveActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingActivity) {
      await updateTimelineActivity(editingActivity.id, {
        title: formData.title,
        dayNumber: Number(formData.dayNumber) || 1,
        startTime: formData.startTime,
        endTime: formData.endTime,
        location: formData.location,
        category: formData.category,
        description: formData.description,
      });
    } else {
      await addTimelineActivity({
        eventId: event.id,
        userId: event.userId,
        title: formData.title,
        dayNumber: Number(formData.dayNumber) || 1,
        startTime: formData.startTime,
        endTime: formData.endTime,
        location: formData.location,
        category: formData.category,
        description: formData.description,
      });
    }
    setIsModalOpen(false);
    onRefresh();
  };

  const handleDeleteActivity = async (id: string) => {
    if (window.confirm(isHi ? 'क्या आप इस कार्यक्रम को हटाना चाहते हैं?' : 'Delete this itinerary activity?')) {
      await deleteTimelineActivity(id);
      onRefresh();
    }
  };

  const handleGenerateAiSchedule = async () => {
    setIsAiModalOpen(true);
    setGeneratingAiSchedule(true);
    setAiError(null);
    try {
      const daysCount = days.length > 1 ? days.length : 1;
      const suggestions = await generateEventSchedule(event.type, daysCount, isHi ? 'hi' : 'en');
      setSuggestedSchedule(suggestions.map((item) => ({ ...item, selected: true })));
    } catch (err: any) {
      setAiError(err?.message || (isHi ? 'एआई शेड्यूल जनरेट करने में त्रुटि।' : 'Failed to generate AI schedule.'));
    } finally {
      setGeneratingAiSchedule(false);
    }
  };

  const handleApproveAiSchedule = async () => {
    const selected = suggestedSchedule.filter((s) => s.selected);
    for (const item of selected) {
      await addTimelineActivity({
        eventId: event.id,
        userId: event.userId,
        title: item.title,
        dayNumber: item.dayNumber || 1,
        startTime: item.startTime,
        endTime: item.endTime,
        location: item.location || event.location || '',
        category: item.category as any,
        description: item.description || '',
      });
    }
    setIsAiModalOpen(false);
    onRefresh();
  };

  return (
    <div className="space-y-6">
      {/* Overlap Conflict Warning Banner */}
      {conflictingActivityIds.size > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 flex items-center gap-3 shadow-warm-xs">
          <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />
          <div>
            <p className="font-bold text-sm">
              {isHi ? 'शेड्यूल में समय टकराव (Overlap Conflict) मिला!' : 'Time Slot Conflict Detected!'}
            </p>
            <p className="text-xs text-amber-800 dark:text-amber-300">
              {isHi
                ? `दिन ${activeDay} के ${conflictingActivityIds.size} कार्यक्रमों का समय आपस में टकरा रहा है। कृपया उनका समय समायोजित करें।`
                : `${conflictingActivityIds.size} activities on Day ${activeDay} have overlapping hours. Please adjust their start/end times.`}
            </p>
          </div>
        </div>
      )}

      {/* Main Timeline Card */}
      <Card className="p-5 border border-planova-cream-300 dark:border-planova-dark-border">
        {/* Header & Actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="font-display font-bold text-lg text-planova-brown dark:text-planova-cream-100">
              {isHi ? 'कार्यक्रम समय-सारणी व शेड्यूलर' : 'Event Timeline & Itinerary'}
            </h3>
            <p className="text-xs text-planova-brown/60 dark:text-planova-dark-muted">
              {isHi ? 'बहु-दिवसीय कार्यक्रम, समय-सीमा और समय टकराव का विश्लेषण' : 'Multi-day chronological schedule with conflict detection'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleGenerateAiSchedule}
              className="text-xs font-bold border-planova-rose text-planova-rose hover:bg-planova-rose hover:text-white flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isHi ? 'NOVA AI शेड्यूल' : 'Suggest with AI'}</span>
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleOpenAdd}
              className="text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{isHi ? 'कार्यक्रम जोड़ें' : 'Add Activity'}</span>
            </Button>
          </div>
        </div>

        {/* Day Selector Tabs */}
        <div className="flex items-center gap-2 border-b border-planova-cream-300 dark:border-planova-dark-border pb-3 mb-5 overflow-x-auto">
          {days.map((d) => (
            <button
              key={d}
              onClick={() => setActiveDay(d)}
              className={`px-4 py-1.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                activeDay === d
                  ? 'bg-planova-brown text-white shadow-warm-xs'
                  : 'bg-planova-cream-100 dark:bg-planova-dark-card text-planova-brown dark:text-planova-dark-text hover:bg-planova-cream-200'
              }`}
            >
              {isHi ? `दिन ${d}` : `Day ${d}`} ({timeline.filter((a) => (a.dayNumber || 1) === d).length})
            </button>
          ))}

          <button
            onClick={() => {
              const nextDay = Math.max(...days, 0) + 1;
              setActiveDay(nextDay);
              handleOpenAdd();
            }}
            className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-dashed border-planova-cream-300 dark:border-planova-dark-border text-planova-rose hover:bg-planova-pink/10 transition-colors flex items-center gap-1 shrink-0"
          >
            <Plus className="w-3 h-3" />
            <span>{isHi ? '+ नया दिन जोड़ें' : '+ Add Day'}</span>
          </button>
        </div>

        {/* Activities List */}
        {dayActivities.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center border-2 border-dashed border-planova-cream-300 dark:border-planova-dark-border rounded-2xl">
            <Clock className="w-10 h-10 text-planova-rose/50 mb-2" />
            <p className="font-semibold text-sm text-planova-brown dark:text-planova-cream-100">
              {isHi ? `दिन ${activeDay} के लिए कोई कार्यक्रम निर्धारित नहीं है` : `No activities planned for Day ${activeDay}`}
            </p>
            <p className="text-xs text-planova-brown/60 dark:text-planova-dark-muted mt-1 max-w-xs">
              {isHi ? 'समय और स्थान के साथ पहला कार्यक्रम जोड़ें।' : 'Add ceremonies, dining times, photo sessions, or entertainment.'}
            </p>
            <Button variant="outline" size="sm" onClick={handleOpenAdd} className="mt-4 text-xs">
              {isHi ? '+ कार्यक्रम जोड़ें' : '+ Add First Activity'}
            </Button>
          </div>
        ) : (
          <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-planova-cream-300 dark:before:bg-planova-dark-border">
            {dayActivities.map((act) => {
              const hasConflict = conflictingActivityIds.has(act.id);

              return (
                <div key={act.id} className="relative group">
                  {/* Timeline Node Dot */}
                  <div
                    className={`absolute -left-6 top-3 w-4 h-4 rounded-full border-2 bg-white dark:bg-planova-dark-bg ${
                      hasConflict
                        ? 'border-amber-500 ring-2 ring-amber-300'
                        : 'border-planova-rose'
                    }`}
                  />

                  <div
                    className={`p-4 rounded-2xl border transition-all ${
                      hasConflict
                        ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800'
                        : 'bg-white dark:bg-planova-dark-card border-planova-cream-300 dark:border-planova-dark-border hover:border-planova-rose/40 shadow-warm-xs'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-planova-cream-200 dark:bg-planova-dark-bg text-planova-brown dark:text-planova-cream-100 font-bold text-xs font-mono">
                          <Clock className="w-3.5 h-3.5 text-planova-rose" />
                          <span>{act.startTime} — {act.endTime}</span>
                        </div>

                        {hasConflict && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 flex items-center gap-1">
                            <AlertTriangle className="w-2.5 h-2.5" />
                            <span>{isHi ? 'समय टकराव' : 'Overlap Conflict'}</span>
                          </span>
                        )}

                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-planova-rose/15 text-planova-rose">
                          {act.category || 'Ceremony'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEdit(act)}
                          className="p-1 rounded hover:bg-planova-cream-200 dark:hover:bg-planova-dark-bg text-planova-brown/70 hover:text-planova-brown transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteActivity(act.id)}
                          className="p-1 rounded hover:bg-red-50 text-red-500 hover:text-red-700 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <h4 className="font-display font-bold text-base text-planova-brown dark:text-planova-cream-100 mb-1">
                      {act.title}
                    </h4>

                    {act.location && (
                      <div className="flex items-center gap-1.5 text-xs text-planova-brown/70 dark:text-planova-dark-muted mb-2">
                        <MapPin className="w-3 h-3 text-planova-rose" />
                        <span>{act.location}</span>
                      </div>
                    )}

                    {act.description && (
                      <p className="text-xs text-planova-brown/80 dark:text-planova-dark-text leading-relaxed">
                        {act.description}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Add / Edit Activity Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingActivity ? (isHi ? 'कार्यक्रम संपादित करें' : 'Edit Itinerary Activity') : (isHi ? 'नया कार्यक्रम जोड़ें' : 'Add New Itinerary Activity')}
      >
        <form onSubmit={handleSaveActivity} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
              {isHi ? 'कार्यक्रम का नाम *' : 'Activity Title *'}
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder={isHi ? 'उदा. वरमाला व स्वागत समारोह' : 'e.g. Varmala & Grand Welcome'}
              className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'दिन (Day #)' : 'Day Number'}
              </label>
              <input
                type="number"
                min="1"
                required
                value={formData.dayNumber}
                onChange={(e) => setFormData({ ...formData, dayNumber: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'प्रारंभ समय' : 'Start Time'}
              </label>
              <input
                type="time"
                required
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'समाप्ति समय' : 'End Time'}
              </label>
              <input
                type="time"
                required
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'स्थान / हॉल' : 'Location / Hall'}
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder={isHi ? 'उदा. मुख्य मंडप लॉन' : 'e.g. Main Courtyard'}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
                {isHi ? 'श्रेणी' : 'Category'}
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
              {isHi ? 'विवरण / निर्देश' : 'Description / Coordinator Notes'}
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder={isHi ? 'उदा. डीजे को एंट्री ट्रैक 10 मिनट पहले तैयार रखना है' : 'e.g. Sound check 15 mins prior'}
              className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-planova-cream-300 dark:border-planova-dark-border">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
              {isHi ? 'रद्द करें' : 'Cancel'}
            </Button>
            <Button variant="primary" size="sm" type="submit">
              {isHi ? 'सहेजें' : 'Save Activity'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* AI Schedule Generation Modal */}
      <Modal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        title={isHi ? 'NOVA AI द्वारा सुझाया गया शेड्यूल' : 'NOVA AI Recommended Schedule'}
      >
        {generatingAiSchedule ? (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-10 h-10 border-4 border-planova-rose/30 border-t-planova-rose rounded-full animate-spin" />
            <p className="text-sm font-semibold text-planova-brown dark:text-planova-cream-100">
              {isHi ? 'NOVA समय-सारणी तैयार कर रही है...' : 'Crafting harmonious event itinerary...'}
            </p>
          </div>
        ) : aiError ? (
          <div className="py-6 text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-red-500 mx-auto" />
            <p className="text-sm text-red-600">{aiError}</p>
            <Button variant="primary" size="sm" onClick={handleGenerateAiSchedule}>
              {isHi ? 'पुनः प्रयास करें' : 'Retry'}
            </Button>
          </div>
        ) : (
          <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1 text-xs">
            <p className="text-xs text-planova-brown/70 dark:text-planova-dark-muted">
              {isHi
                ? 'स्वीकार करने के लिए इच्छित कार्यक्रमों का चयन करें:'
                : 'Select the itinerary activities you wish to add:'}
            </p>

            <div className="space-y-2">
              {suggestedSchedule.map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    const next = [...suggestedSchedule];
                    next[idx].selected = !next[idx].selected;
                    setSuggestedSchedule(next);
                  }}
                  className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                    item.selected
                      ? 'bg-planova-pink/10 border-planova-rose/50 dark:bg-planova-dark-card'
                      : 'bg-white dark:bg-planova-dark-bg border-planova-cream-300 dark:border-planova-dark-border opacity-60'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={item.selected}
                    onChange={() => {}}
                    className="w-4 h-4 rounded text-planova-rose mt-0.5"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-planova-cream-200 text-planova-brown">
                        {item.startTime} - {item.endTime}
                      </span>
                      <span className="font-bold text-xs text-planova-brown dark:text-planova-cream-100">
                        {item.title}
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-planova-rose/15 text-planova-rose">
                        Day {item.dayNumber}
                      </span>
                    </div>
                    {item.description && (
                      <p className="text-[11px] text-planova-brown/70 dark:text-planova-dark-muted">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-planova-cream-300 dark:border-planova-dark-border">
              <Button variant="outline" size="sm" onClick={() => setIsAiModalOpen(false)}>
                {isHi ? 'रद्द करें' : 'Cancel'}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleApproveAiSchedule}
                disabled={suggestedSchedule.filter((s) => s.selected).length === 0}
              >
                {isHi ? `स्वीकार करें (${suggestedSchedule.filter((s) => s.selected).length})` : `Approve Selected (${suggestedSchedule.filter((s) => s.selected).length})`}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
