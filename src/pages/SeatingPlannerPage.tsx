import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Users,
  Sparkles,
  Printer,
  Save,
  AlertCircle,
  Plus,
  Trash2,
  MoveRight,
  CheckCircle2,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { generateSeatingArrangement } from '../services/geminiService';
import { getSeatingPlanByEvent, saveSeatingPlan, getGuestsByEvent, getEventsByUser } from '../services/dataService';
import { SeatingArrangementPlan, SeatingTable, GuestItem, PlanovaEvent } from '../types';
import { DEMO_SEATING_PLAN, DEMO_GUESTS, DEMO_EVENT_ID } from '../data/demoData';

export const SeatingPlannerPage: React.FC = () => {
  const { user, isDemoMode } = useAuth();
  const { i18n } = useTranslation();
  const isHi = i18n.language.startsWith('hi');

  const [userEvents, setUserEvents] = useState<PlanovaEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [guests, setGuests] = useState<GuestItem[]>([]);
  const [tableCapacity, setTableCapacity] = useState<number>(8);
  const [tableShape, setTableShape] = useState<'round' | 'rect' | 'banquet'>('round');
  const [groupingStyle, setGroupingStyle] = useState<string>('Family & VIP Prioritized');

  const [plan, setPlan] = useState<SeatingArrangementPlan | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isFallback, setIsFallback] = useState(false);
  const [activeTableId, setActiveTableId] = useState<string>('tbl_1');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Manual guest reassignment modal/dropdown state
  const [selectedGuestToMove, setSelectedGuestToMove] = useState<string | null>(null);
  const [targetTableId, setTargetTableId] = useState<string>('');

  useEffect(() => {
    if (user) {
      getEventsByUser(user.uid).then((events) => {
        setUserEvents(events);
        const activeId = events[0]?.id || DEMO_EVENT_ID;
        setSelectedEventId(activeId);

        getGuestsByEvent(activeId, user.uid).then((gList) => {
          const list = gList.length > 0 ? gList : DEMO_GUESTS;
          setGuests(list);

          getSeatingPlanByEvent(activeId).then((existingPlan) => {
            if (existingPlan) {
              setPlan(existingPlan);
              if (existingPlan.tables.length > 0) setActiveTableId(existingPlan.tables[0].id);
            } else if (isDemoMode || activeId === DEMO_EVENT_ID) {
              setPlan(DEMO_SEATING_PLAN);
              if (DEMO_SEATING_PLAN.tables.length > 0) setActiveTableId(DEMO_SEATING_PLAN.tables[0].id);
            }
          });
        });
      });
    }
  }, [user, isDemoMode]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setSaveSuccess(false);
    try {
      const guestList = guests.length > 0 ? guests : DEMO_GUESTS;
      const res = await generateSeatingArrangement(guestList, tableCapacity, tableShape, isHi ? 'hi' : 'en');
      setPlan(res.plan);
      setIsFallback(res.isFallback);
      if (res.plan.tables.length > 0) setActiveTableId(res.plan.tables[0].id);
    } catch (err) {
      console.error(err);
      setPlan(DEMO_SEATING_PLAN);
      setIsFallback(true);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSavePlan = async () => {
    if (!plan) return;
    await saveSeatingPlan({ ...plan, eventId: selectedEventId });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 4000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleMoveGuest = (guestName: string, sourceTableId: string, destTableId: string) => {
    if (!plan || !destTableId || sourceTableId === destTableId) return;

    const updatedTables = plan.tables.map((tbl) => {
      if (tbl.id === sourceTableId) {
        return {
          ...tbl,
          assignedGuestNames: tbl.assignedGuestNames.filter((name) => name !== guestName),
        };
      }
      if (tbl.id === destTableId) {
        return {
          ...tbl,
          assignedGuestNames: [...tbl.assignedGuestNames, guestName],
        };
      }
      return tbl;
    });

    setPlan({
      ...plan,
      tables: updatedTables,
    });
    setSelectedGuestToMove(null);
  };

  const getGroupBadgeClass = (tag: string) => {
    switch (tag) {
      case 'VIP':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'Family':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'Friends':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'College':
        return 'bg-teal-100 text-teal-800 border-teal-300';
      case 'Relatives':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Elders':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  const activeTable = plan?.tables.find((t) => t.id === activeTableId) || plan?.tables[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-planova-cream-200 via-planova-pink/30 to-planova-cream-100 border border-planova-rose/30 shadow-warm-sm">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-planova-rose/15 text-planova-rose text-xs font-bold uppercase tracking-wider">
            <Users className="w-3.5 h-3.5" />
            <span>{isHi ? 'एआई सीटिंग अरेंजमेंट' : 'AI Seating Planner'}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-display font-bold text-planova-brown dark:text-planova-cream-100">
            {isHi ? 'टेबल लेआउट व गेस्ट असाइनमेंट' : 'Top-Down Table Layout & Seating Chart'}
          </h1>
          <p className="text-xs sm:text-sm text-planova-brown/80 dark:text-planova-dark-muted max-w-2xl leading-relaxed">
            {isHi
              ? 'परिवार, वीआईपी और मित्रों के समूहों को उपयुक्त टेबल और मंच के पास स्वचालित रूप से व्यवस्थित करें।'
              : 'Deterministic seating algorithms paired with Gemini AI to place VIPs with unobstructed stage sightlines, cluster families, and prevent table overcrowding.'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="md"
            onClick={handlePrint}
            leftIcon={<Printer className="w-4 h-4" />}
            className="border-planova-brown/30 text-planova-brown hover:bg-planova-cream-100"
          >
            {isHi ? 'प्रिंट' : 'Print Chart'}
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={handleSavePlan}
            leftIcon={<Save className="w-4 h-4" />}
            className="shadow-rose-glow"
          >
            {saveSuccess ? (isHi ? 'सहेजा गया!' : 'Saved!') : isHi ? 'सहेजें' : 'Save Seating'}
          </Button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls Column */}
        <div className="lg:col-span-4 space-y-5">
          <Card variant="default" className="p-6 dark:bg-planova-dark-card border border-planova-cream-300 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-planova-rose" />
              <span>{isHi ? 'सीटिंग नियम व क्षमता' : 'Layout Configuration'}</span>
            </h2>

            {/* Table Capacity */}
            <div>
              <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
                {isHi ? 'प्रति टेबल क्षमता (सीटें)' : 'Capacity Per Table (Seats)'}
              </label>
              <select
                value={tableCapacity}
                onChange={(e) => setTableCapacity(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs rounded-xl border border-planova-cream-300 bg-white dark:bg-planova-dark-surface text-planova-brown focus:ring-2 focus:ring-planova-rose font-bold"
              >
                <option value={6}>6 Persons / Table</option>
                <option value={8}>8 Persons / Table (Standard Banquet)</option>
                <option value={10}>10 Persons / Table (Grand Circle)</option>
                <option value={12}>12 Persons / Table (Long Royal Table)</option>
              </select>
            </div>

            {/* Table Shape */}
            <div>
              <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
                {isHi ? 'टेबल का आकार' : 'Table Shape'}
              </label>
              <select
                value={tableShape}
                onChange={(e) => setTableShape(e.target.value as any)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-planova-cream-300 bg-white dark:bg-planova-dark-surface text-planova-brown focus:ring-2 focus:ring-planova-rose font-bold"
              >
                <option value="round">Circular / Round Table</option>
                <option value="rect">Rectangular Imperial Table</option>
                <option value="banquet">Long Continuous Banquet</option>
              </select>
            </div>

            {/* Grouping Strategy */}
            <div>
              <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
                {isHi ? 'समूह नियम' : 'Grouping Strategy'}
              </label>
              <select
                value={groupingStyle}
                onChange={(e) => setGroupingStyle(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-planova-cream-300 bg-white dark:bg-planova-dark-surface text-planova-brown focus:ring-2 focus:ring-planova-rose"
              >
                <option value="Family & VIP Prioritized">Family & VIP Tables Near Stage</option>
                <option value="College Friends Together">College & Youth Near Dance Floor</option>
                <option value="Elders Quiet Zone">Elders & Senior Guests In Quiet Zone</option>
              </select>
            </div>

            <Button
              variant="primary"
              size="lg"
              onClick={handleGenerate}
              isLoading={isGenerating}
              className="w-full justify-center shadow-rose-glow text-xs font-bold"
              leftIcon={<Sparkles className="w-4 h-4" />}
            >
              {isHi ? 'एआई सीटिंग तैयार करें' : 'Generate AI Seating Plan'}
            </Button>
          </Card>

          {/* Active Table Details Card */}
          {activeTable && (
            <Card variant="default" className="p-5 dark:bg-planova-dark-card border border-planova-rose/30 space-y-4">
              <div className="flex items-center justify-between border-b border-planova-cream-200 pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-planova-rose">
                    Table #{activeTable.tableNumber}
                  </span>
                  <h3 className="text-base font-bold text-planova-brown dark:text-planova-cream-100">
                    {activeTable.name}
                  </h3>
                </div>
                <Badge
                  variant={activeTable.assignedGuestNames.length > activeTable.capacity ? 'rose' : 'olive'}
                  size="sm"
                >
                  {activeTable.assignedGuestNames.length} / {activeTable.capacity} Seats
                </Badge>
              </div>

              {/* Seated Guests List */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-planova-brown/70 block">
                  Seated Guests ({activeTable.assignedGuestNames.length})
                </span>

                {activeTable.assignedGuestNames.length === 0 ? (
                  <p className="text-xs text-planova-brown/60 italic py-2">No guests assigned to this table yet.</p>
                ) : (
                  <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                    {activeTable.assignedGuestNames.map((name, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2 rounded-xl bg-planova-cream-50 dark:bg-planova-dark-surface border border-planova-cream-200 text-xs"
                      >
                        <span className="font-semibold text-planova-brown dark:text-planova-dark-text truncate">
                          {name}
                        </span>

                        <button
                          onClick={() => setSelectedGuestToMove(name)}
                          className="text-[10px] text-planova-rose hover:underline font-bold flex items-center gap-0.5 shrink-0"
                        >
                          <MoveRight className="w-3 h-3" />
                          <span>Reassign</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Move Guest Quick Dropdown */}
              {selectedGuestToMove && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs space-y-2 animate-fade-in">
                  <p className="text-[11px] font-semibold text-rose-900">
                    Move <strong className="text-rose-700">{selectedGuestToMove}</strong> to:
                  </p>
                  <div className="flex gap-2">
                    <select
                      value={targetTableId}
                      onChange={(e) => setTargetTableId(e.target.value)}
                      className="flex-1 px-2 py-1 text-xs rounded-lg border border-rose-300 bg-white"
                    >
                      <option value="">Select Destination Table</option>
                      {plan?.tables
                        .filter((t) => t.id !== activeTable.id)
                        .map((t) => (
                          <option key={t.id} value={t.id}>
                            Table #{t.tableNumber}: {t.name} ({t.assignedGuestNames.length}/{t.capacity})
                          </option>
                        ))}
                    </select>
                    <button
                      onClick={() => handleMoveGuest(selectedGuestToMove, activeTable.id, targetTableId)}
                      disabled={!targetTableId}
                      className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold disabled:opacity-50"
                    >
                      Move
                    </button>
                  </div>
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Visual Canvas Column */}
        <div className="lg:col-span-8 space-y-6">
          <Card variant="default" className="p-6 dark:bg-planova-dark-card border border-planova-cream-300 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-planova-cream-200 pb-4">
              <div>
                <h2 className="text-base font-bold text-planova-brown dark:text-planova-cream-100 flex items-center gap-2">
                  <Users className="w-4 h-4 text-planova-rose" />
                  <span>Top-Down Spatial Banquet Floorplan</span>
                </h2>
                <p className="text-xs text-planova-brown/70">
                  Click any table circle to view details, monitor seating density, or reassign guests.
                </p>
              </div>

              {isFallback && (
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                  DEMO SAMPLE DATA – NOT A LIVE AI RESPONSE
                </span>
              )}
            </div>

            {/* Central Stage Indicator */}
            <div className="w-full py-2.5 rounded-xl bg-gradient-to-r from-planova-brown via-[#8B4513] to-planova-rose text-white text-center font-display font-bold text-xs uppercase tracking-widest shadow-warm-sm">
              👑 Royal Varmala & Mandap Stage (Central Focal Point)
            </div>

            {/* Top-Down Visual Floorplan SVG/Grid */}
            <div className="relative w-full min-h-[460px] bg-gradient-to-b from-[#FFFDF9] to-planova-cream-100/50 dark:from-planova-dark-surface dark:to-planova-dark-bg rounded-2xl border border-dashed border-planova-cream-400 p-6 flex flex-wrap items-center justify-around gap-6">
              {plan?.tables.map((table) => {
                const isSelected = activeTableId === table.id;
                const isOverfilled = table.assignedGuestNames.length > table.capacity;

                return (
                  <div
                    key={table.id}
                    onClick={() => setActiveTableId(table.id)}
                    className={`relative cursor-pointer transition-all duration-200 flex flex-col items-center group p-2 rounded-2xl ${
                      isSelected
                        ? 'ring-2 ring-planova-rose bg-white/90 shadow-warm-md scale-105'
                        : 'hover:bg-white/60 hover:scale-102'
                    }`}
                  >
                    {/* Visual Table Shape with surround chairs */}
                    <div
                      className={`relative w-28 h-28 rounded-full border-4 flex flex-col items-center justify-center text-center p-2 transition-all ${
                        isOverfilled
                          ? 'border-rose-500 bg-rose-50'
                          : isSelected
                          ? 'border-planova-rose bg-planova-rose/10'
                          : 'border-amber-600/40 bg-amber-50/70'
                      }`}
                    >
                      <span className="text-[10px] font-bold text-planova-rose uppercase">
                        T-{table.tableNumber}
                      </span>
                      <strong className="text-xs text-planova-brown dark:text-planova-dark-text font-bold truncate max-w-[90px] leading-tight">
                        {table.name}
                      </strong>
                      <span
                        className={`text-[10px] font-mono font-bold mt-1 px-1.5 py-0.5 rounded-full ${
                          isOverfilled
                            ? 'bg-rose-200 text-rose-800'
                            : 'bg-white/80 text-planova-brown'
                        }`}
                      >
                        {table.assignedGuestNames.length}/{table.capacity}
                      </span>

                      {/* Small surround chair dots */}
                      {Array.from({ length: table.capacity }).map((_, i) => {
                        const angle = (i / table.capacity) * 2 * Math.PI;
                        const radius = 62; // px offset
                        const cx = Math.cos(angle) * radius;
                        const cy = Math.sin(angle) * radius;
                        const isOccupied = i < table.assignedGuestNames.length;

                        return (
                          <div
                            key={i}
                            style={{
                              transform: `translate(${cx}px, ${cy}px)`,
                            }}
                            className={`absolute w-3.5 h-3.5 rounded-full border transition-all ${
                              isOccupied
                                ? 'bg-amber-600 border-white shadow-xs'
                                : 'bg-slate-200 border-dashed border-slate-400'
                            }`}
                            title={`Seat ${i + 1}`}
                          />
                        );
                      })}
                    </div>

                    {/* Table Group Badge */}
                    <span
                      className={`mt-4 text-[9px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${getGroupBadgeClass(
                        table.groupTag
                      )}`}
                    >
                      {table.groupTag}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Color Legend Bar */}
            <div className="p-3 rounded-xl bg-planova-cream-100/70 border border-planova-cream-200 flex flex-wrap items-center justify-between gap-3 text-[11px] text-planova-brown/80 font-medium">
              <span className="font-bold">Group Tags:</span>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-800 font-bold">VIP Stage View</span>
                <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 font-bold">Family</span>
                <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 font-bold">Friends</span>
                <span className="px-2 py-0.5 rounded-md bg-teal-100 text-teal-800 font-bold">College</span>
                <span className="px-2 py-0.5 rounded-md bg-orange-100 text-orange-800 font-bold">Elders Quiet</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
