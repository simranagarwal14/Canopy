'use client';
import { useState, useEffect, useRef } from 'react';
import {
  Droplets,
  Sun,
  Home,
  Layers,
  Bell,
  BellRing,
  CheckCircle2,
  ChevronDown,
  Sparkles,
  Check,
  Circle,
  Mail,
  Send,
} from 'lucide-react';

type Zone = 'Balcony' | 'Terrace' | 'Home Garden' | 'Kitchen';
type SpeciesKey = 'tulsi' | 'aloe' | 'marigold' | 'mint';
type MoodLevel = 0 | 1 | 2 | 3 | 4; // 0: wilted, 1: sad, 2: okay, 3: happy, 4: thriving
type StageLevel = 0 | 1 | 2 | 3; // 0: seed, 1: sprout, 2: young, 3: mature

interface Plant {
  id: string;
  name: string;
  botanicalName: string;
  speciesKey: SpeciesKey;
  zone: Zone;
  ageDays: number;
  mood: MoodLevel;
  stage: StageLevel;
  hydrationPercent: number;
  sunlightPercent: number;
  growthPercent: number;
  lastWatered: string;
  taskLabel: string;
  taskCompleted: boolean;
}

const MOOD_LABELS: Record<MoodLevel, string> = {
  0: 'Wilted',
  1: 'Sad',
  2: 'Okay',
  3: 'Happy',
  4: 'Thriving',
};

const STAGE_LABELS: Record<StageLevel, string> = {
  0: 'Seed',
  1: 'Sprout',
  2: 'Young',
  3: 'Mature',
};

const SPEECH_BUBBLES: Record<MoodLevel, { line1: string; line2: string }> = {
  0: { line1: 'I am feeling really parched...', line2: 'Could you water me soon? 💧' },
  1: { line1: 'My leaves are a little droopy.', line2: 'A quick check-in would help!' },
  2: { line1: 'Hanging in there nicely!', line2: 'Ready for some sunshine ☀️' },
  3: { line1: "You're doing great!", line2: 'Your plant looks happy! 🌱' },
  4: { line1: 'Thriving and full of energy!', line2: 'Thanks for taking such good care! ✨' },
};

/* Decorative Lotus Leaf & Lily Pad Corner Accent */
function LotusLeafAccent({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`w-24 h-24 md:w-28 md:h-28 pointer-events-none select-none ${
        flip ? '-scale-x-100' : ''
      }`}
    >
      {/* Large Lotus Leaf */}
      <circle cx="52" cy="66" r="34" fill="#6AA86D" stroke="#26352C" strokeWidth="2.5" />
      <path
        d="M52 66 L82 46 M52 66 L76 86 M52 66 L30 90 M52 66 L22 52 M52 66 L44 34"
        stroke="#315C46"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Smaller Companion Leaf */}
      <ellipse
        cx="86"
        cy="84"
        rx="20"
        ry="15"
        transform="rotate(-18 86 84)"
        fill="#8FBC96"
        stroke="#26352C"
        strokeWidth="2.2"
      />
      {/* Lotus Bud / Blossom */}
      <g transform="translate(28, 34)">
        <path
          d="M0 10 Q-12 -4 0 -16 Q12 -4 0 10 Z"
          fill="#DCEFE1"
          stroke="#26352C"
          strokeWidth="2"
        />
        <path
          d="M0 10 Q-18 2 -14 -10 Q-4 -4 0 10 Z"
          fill="#F4B6A6"
          stroke="#26352C"
          strokeWidth="2"
        />
        <path
          d="M0 10 Q18 2 14 -10 Q4 -4 0 10 Z"
          fill="#F4B6A6"
          stroke="#26352C"
          strokeWidth="2"
        />
      </g>
    </svg>
  );
}

/* Interactive State-Machine Plant Companion */
function AnimatedPlantCompanion({
  species,
  mood,
  stage,
  isWatering,
  size = 'lg',
}: {
  species: SpeciesKey;
  mood: MoodLevel;
  stage: StageLevel;
  isWatering?: boolean;
  size?: 'sm' | 'lg';
}) {
  const isWilted = mood === 0;
  const isSad = mood === 1;
  const isThriving = mood === 4;

  const potFill = species === 'aloe' ? '#B9D6E2' : species === 'mint' ? '#E4BA86' : '#DC9C72';
  const potRim = species === 'aloe' ? '#A4C5D3' : species === 'mint' ? '#D6A872' : '#CE8B60';

  const leafFill = isWilted ? '#C9C49B' : species === 'aloe' ? '#3E9B63' : '#65B869';
  const leafDark = isWilted ? '#B3AE85' : species === 'aloe' ? '#2B7D4C' : '#4E9E52';

  const stemHeight = stage === 0 ? 14 : stage === 1 ? 36 : stage === 2 ? 62 : 84;
  const droopAngle = isWilted ? 16 : isSad ? 6 : 0;

  const dimensions = size === 'sm' ? 'w-16 h-20' : 'w-48 h-56';

  return (
    <div className={`relative flex items-center justify-center select-none ${dimensions}`}>
      {isWatering && (
        <div className="absolute inset-x-0 top-1 flex justify-center gap-4 pointer-events-none z-20">
          <span
            className="h-3 w-2 rounded-full bg-sky-400 animate-bounce"
            style={{ animationDelay: '0ms' }}
          />
          <span
            className="h-3.5 w-2.5 rounded-full bg-sky-500 animate-bounce"
            style={{ animationDelay: '120ms' }}
          />
          <span
            className="h-3 w-2 rounded-full bg-sky-400 animate-bounce"
            style={{ animationDelay: '240ms' }}
          />
        </div>
      )}

      <svg
        viewBox="0 0 180 210"
        className={`w-full h-full overflow-visible transition-transform duration-500 ${
          isWatering
            ? 'animate-bounce'
            : isThriving
            ? 'animate-[pulse_2.6s_ease-in-out_infinite]'
            : ''
        }`}
      >
        <ellipse cx="90" cy="196" rx="46" ry="7" fill="rgba(38, 53, 44, 0.14)" />

        <g
          style={{
            transformOrigin: '90px 126px',
            transform: `rotate(${droopAngle}deg)`,
            transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          {species === 'aloe' && (
            <g>
              {stage === 0 ? (
                <path d="M90 126 Q85 112 90 106 Q95 112 90 126 Z" fill={leafFill} />
              ) : (
                <>
                  <path
                    d={`M84 126 Q${54 - stage * 4} ${118 - stage * 12} ${50 - stage * 5} ${
                      96 - stage * 14
                    } Q${72 - stage * 2} ${106 - stage * 8} 86 126 Z`}
                    fill={leafDark}
                  />
                  <path
                    d={`M96 126 Q${126 + stage * 4} ${118 - stage * 12} ${130 + stage * 5} ${
                      96 - stage * 14
                    } Q${108 + stage * 2} ${106 - stage * 8} 94 126 Z`}
                    fill={leafDark}
                  />
                  <path
                    d={`M86 126 Q${68 - stage * 2} ${104 - stage * 14} ${68 - stage * 3} ${
                      78 - stage * 14
                    } Q82 ${94 - stage * 10} 89 126 Z`}
                    fill={leafFill}
                  />
                  <path
                    d={`M94 126 Q${112 + stage * 2} ${104 - stage * 14} ${112 + stage * 3} ${
                      78 - stage * 14
                    } Q98 ${94 - stage * 10} 91 126 Z`}
                    fill={leafFill}
                  />
                  <path
                    d={`M86 126 Q85 ${94 - stage * 15} 90 ${64 - stage * 16} Q95 ${
                      94 - stage * 15
                    } 94 126 Z`}
                    fill={leafFill}
                  />
                </>
              )}
            </g>
          )}

          {species === 'mint' && (
            <g>
              {stage === 0 ? (
                <path
                  d="M90 126 L90 112"
                  stroke={leafDark}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              ) : (
                [-20, 0, 20].map((offsetX, idx) => {
                  const h = stemHeight - (idx === 1 ? 0 : 10);
                  const x = 90 + offsetX;
                  return (
                    <g key={idx}>
                      <line
                        x1={x}
                        y1={126}
                        x2={x}
                        y2={126 - h}
                        stroke={leafDark}
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                      {Array.from({ length: stage + 1 }).map((_, pairIdx) => {
                        const yPos = 120 - pairIdx * 18;
                        if (yPos < 126 - h) return null;
                        return (
                          <g key={pairIdx}>
                            <ellipse
                              cx={x - 8}
                              cy={yPos}
                              rx="7"
                              ry="4.5"
                              transform={`rotate(-20 ${x - 8} ${yPos})`}
                              fill={leafFill}
                            />
                            <ellipse
                              cx={x + 8}
                              cy={yPos}
                              rx="7"
                              ry="4.5"
                              transform={`rotate(20 ${x + 8} ${yPos})`}
                              fill={leafFill}
                            />
                          </g>
                        );
                      })}
                      <ellipse cx={x} cy={126 - h - 4} rx="5.5" ry="7" fill={leafFill} />
                    </g>
                  );
                })
              )}
            </g>
          )}

          {(species === 'tulsi' || species === 'marigold') && (
            <g>
              <line
                x1="90"
                y1="126"
                x2="90"
                y2={126 - stemHeight}
                stroke={leafDark}
                strokeWidth="5"
                strokeLinecap="round"
              />

              {stage === 0 && (
                <>
                  <ellipse
                    cx="83"
                    cy="112"
                    rx="7"
                    ry="4"
                    transform="rotate(-25 83 112)"
                    fill={leafFill}
                  />
                  <ellipse
                    cx="97"
                    cy="112"
                    rx="7"
                    ry="4"
                    transform="rotate(25 97 112)"
                    fill={leafFill}
                  />
                </>
              )}

              {stage >= 1 &&
                Array.from({ length: stage }).map((_, idx) => {
                  const yPos = 110 - idx * 21;
                  return (
                    <g key={idx}>
                      <ellipse
                        cx="75"
                        cy={yPos}
                        rx="12"
                        ry="6.5"
                        transform={`rotate(-22 75 ${yPos})`}
                        fill={leafFill}
                      />
                      <ellipse
                        cx="105"
                        cy={yPos}
                        rx="12"
                        ry="6.5"
                        transform={`rotate(22 105 ${yPos})`}
                        fill={leafFill}
                      />
                    </g>
                  );
                })}

              {stage >= 1 && !(species === 'marigold' && stage === 3) && (
                <ellipse
                  cx="90"
                  cy={126 - stemHeight - 7}
                  rx="7"
                  ry="11"
                  fill={leafFill}
                />
              )}

              {species === 'marigold' && stage === 3 && (
                <g transform={`translate(90, ${126 - stemHeight - 4})`}>
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                    <ellipse
                      key={deg}
                      cx="0"
                      cy="-13"
                      rx="6.5"
                      ry="10"
                      fill={isWilted ? '#D4B475' : '#F59E0B'}
                      transform={`rotate(${deg})`}
                    />
                  ))}
                  <circle cx="0" cy="0" r="9" fill={isWilted ? '#B8894A' : '#EA580C'} />
                  <circle cx="0" cy="0" r="4.5" fill="#FDE047" />
                </g>
              )}
            </g>
          )}
        </g>

        <path
          d="M54 136 L126 136 L117 192 Q116 196 111 196 L69 196 Q64 196 63 192 Z"
          fill={potFill}
        />
        <rect x="48" y="124" width="84" height="14" rx="5" fill={potRim} />
        <rect x="54" y="138" width="72" height="3" fill="rgba(38, 53, 44, 0.1)" />

        <g transform="translate(90, 164)">
          {mood >= 3 && (
            <>
              <ellipse cx="-20" cy="4" rx="4.5" ry="2.5" fill="#F4978E" opacity="0.7" />
              <ellipse cx="20" cy="4" rx="4.5" ry="2.5" fill="#F4978E" opacity="0.7" />
            </>
          )}

          {mood === 0 && (
            <>
              <path
                d="M-16 -3 Q-12 1 -8 -3"
                stroke="#26352C"
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M8 -3 Q12 1 16 -3"
                stroke="#26352C"
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
              />
            </>
          )}
          {(mood === 1 || mood === 2 || mood === 3) && (
            <>
              <circle cx="-12" cy="-3" r="3" fill="#26352C" />
              <circle cx="12" cy="-3" r="3" fill="#26352C" />
            </>
          )}
          {mood === 4 && (
            <>
              <path
                d="M-16 -2 Q-12 -8 -8 -2"
                stroke="#26352C"
                strokeWidth="2.6"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M8 -2 Q12 -8 16 -2"
                stroke="#26352C"
                strokeWidth="2.6"
                fill="none"
                strokeLinecap="round"
              />
            </>
          )}

          {(mood === 0 || mood === 1) && (
            <path
              d="M-6 8 Q0 2 6 8"
              stroke="#26352C"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />
          )}
          {mood === 2 && (
            <line
              x1="-6"
              y1="6"
              x2="6"
              y2="6"
              stroke="#26352C"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}
          {mood === 3 && (
            <path
              d="M-6 4 Q0 10 6 4"
              stroke="#26352C"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />
          )}
          {mood === 4 && <path d="M-7 3 Q0 12 7 3 Z" fill="#26352C" />}
        </g>
      </svg>
    </div>
  );
}

export default function VirtualGardenDashboard() {
  const [selectedZone, setSelectedZone] = useState<Zone>('Balcony');
  const [activePlantId, setActivePlantId] = useState<string>('1');
  const [selectedPlantModal, setSelectedPlantModal] = useState<Plant | null>(null);
  const [wateringPlantId, setWateringPlantId] = useState<string | null>(null);

  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(
    'default'
  );
  const notifiedIdsRef = useRef<Set<string>>(new Set());

  const [emailRemindersOn, setEmailRemindersOn] = useState(false);
  const [reminderEmail, setReminderEmail] = useState('');
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [emailMessage, setEmailMessage] = useState('');

  const [plants, setPlants] = useState<Plant[]>([
    {
      id: '1',
      name: 'Tulsi',
      botanicalName: 'Ocimum tenuiflorum',
      speciesKey: 'tulsi',
      zone: 'Balcony',
      ageDays: 72,
      mood: 4,
      stage: 3,
      hydrationPercent: 95,
      sunlightPercent: 80,
      growthPercent: 75,
      lastWatered: 'Today',
      taskLabel: 'Water Tulsi',
      taskCompleted: true,
    },
    {
      id: '2',
      name: 'Aloe Vera',
      botanicalName: 'Aloe barbadensis',
      speciesKey: 'aloe',
      zone: 'Balcony',
      ageDays: 48,
      mood: 3,
      stage: 3,
      hydrationPercent: 88,
      sunlightPercent: 85,
      growthPercent: 72,
      lastWatered: '3 days ago',
      taskLabel: 'Mist Aloe Vera leaves',
      taskCompleted: false,
    },
    {
      id: '3',
      name: 'Marigold',
      botanicalName: 'Tagetes erecta',
      speciesKey: 'marigold',
      zone: 'Home Garden',
      ageDays: 34,
      mood: 0,
      stage: 3,
      hydrationPercent: 45,
      sunlightPercent: 70,
      growthPercent: 65,
      lastWatered: '4 days ago',
      taskLabel: 'Water Marigold immediately',
      taskCompleted: false,
    },
    {
      id: '4',
      name: 'Mint',
      botanicalName: 'Mentha spicata',
      speciesKey: 'mint',
      zone: 'Kitchen',
      ageDays: 21,
      mood: 3,
      stage: 2,
      hydrationPercent: 90,
      sunlightPercent: 68,
      growthPercent: 60,
      lastWatered: 'Yesterday',
      taskLabel: 'Prune Mint tips',
      taskCompleted: false,
    },
    {
      id: '5',
      name: 'Baby Tulsi',
      botanicalName: 'Ocimum tenuiflorum',
      speciesKey: 'tulsi',
      zone: 'Terrace',
      ageDays: 12,
      mood: 2,
      stage: 1,
      hydrationPercent: 76,
      sunlightPercent: 78,
      growthPercent: 40,
      lastWatered: '2 days ago',
      taskLabel: 'Check Terrace sunlight',
      taskCompleted: false,
    },
  ]);

  const zones: Zone[] = ['Balcony', 'Terrace', 'Home Garden', 'Kitchen'];
  const overduePlants = plants.filter((p) => p.mood <= 1);
  const zonePlants = plants.filter((p) => p.zone === selectedZone);

  const featuredPlant =
    zonePlants.find((p) => p.id === activePlantId) || zonePlants[0] || plants[0];

  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifPermission('unsupported');
      return;
    }
    setNotifPermission(Notification.permission);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const savedOn = localStorage.getItem('canopy_email_reminders_on') === 'true';
    const savedEmail = localStorage.getItem('canopy_reminder_email') || '';
    setEmailRemindersOn(savedOn);
    setReminderEmail(savedEmail);
  }, []);

  const sendDesktopAlert = (plant: Plant) => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    const notification = new Notification(`Canopy: ${plant.name} needs care!`, {
      body: `${plant.name} in your ${plant.zone} is ${MOOD_LABELS[plant.mood].toLowerCase()}. Click to water!`,
      tag: `canopy-plant-${plant.id}`,
    });

    notification.onclick = () => {
      window.focus();
      setSelectedZone(plant.zone);
      setActivePlantId(plant.id);
      notification.close();
    };
  };

  useEffect(() => {
    if (notifPermission !== 'granted') return;
    overduePlants.forEach((plant) => {
      if (!notifiedIdsRef.current.has(plant.id)) {
        sendDesktopAlert(plant);
        notifiedIdsRef.current.add(plant.id);
      }
    });
  }, [overduePlants, notifPermission]);

  const handleEnableDesktopAlerts = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const result = await Notification.requestPermission();
    setNotifPermission(result);

    if (result === 'granted') {
      if (overduePlants.length > 0) {
        sendDesktopAlert(overduePlants[0]);
        notifiedIdsRef.current.add(overduePlants[0].id);
      } else {
        new Notification('Canopy Desktop Pop-Ups Enabled', {
          body: 'You will receive corner notifications whenever your plants need care.',
        });
      }
    }
  };

  const handleToggleEmailReminders = () => {
    const next = !emailRemindersOn;
    setEmailRemindersOn(next);
    setEmailStatus('idle');
    setEmailMessage('');
    if (typeof window !== 'undefined') {
      localStorage.setItem('canopy_email_reminders_on', String(next));
    }
  };

  const handleSendReminderEmail = async () => {
    const trimmedEmail = reminderEmail.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setEmailStatus('error');
      setEmailMessage('Please enter a valid email address first.');
      return;
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem('canopy_reminder_email', trimmedEmail);
    }

    setEmailStatus('sending');
    setEmailMessage('');

    const targetPlant = overduePlants[0]?.name || featuredPlant?.name || 'Your Garden';
    const dueLabel =
      overduePlants.length > 0
        ? `${overduePlants.length} plant${overduePlants.length > 1 ? 's' : ''} overdue`
        : 'daily care check';

    try {
      const response = await fetch('/api/reminders/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: trimmedEmail,
          plantName: targetPlant,
          task: 'Watering & care check',
          dueText: dueLabel,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setEmailStatus('error');
        setEmailMessage(data?.error || 'Could not send reminder email.');
        return;
      }

      setEmailStatus('sent');
      setEmailMessage(`Reminder sent to ${trimmedEmail}!`);
    } catch {
      setEmailStatus('error');
      setEmailMessage('Network error while sending reminder email.');
    }
  };

  const handleWaterPlant = (id: string) => {
    notifiedIdsRef.current.delete(id);
    setWateringPlantId(id);
    setTimeout(() => setWateringPlantId(null), 1100);

    setPlants((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              mood: 4,
              hydrationPercent: 100,
              growthPercent: Math.min(100, p.growthPercent + 5),
              lastWatered: 'Today',
              taskCompleted: true,
            }
          : p
      )
    );

    if (selectedPlantModal?.id === id) {
      setSelectedPlantModal((prev) =>
        prev
          ? {
              ...prev,
              mood: 4,
              hydrationPercent: 100,
              growthPercent: Math.min(100, prev.growthPercent + 5),
              lastWatered: 'Today',
              taskCompleted: true,
            }
          : null
      );
    }
  };

  const handleToggleTask = (id: string) => {
    setPlants((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const completed = !p.taskCompleted;
        if (completed) notifiedIdsRef.current.delete(id);
        return {
          ...p,
          taskCompleted: completed,
          mood: completed && p.mood <= 1 ? 3 : p.mood,
          hydrationPercent: completed ? Math.min(100, p.hydrationPercent + 10) : p.hydrationPercent,
          lastWatered: completed ? 'Today' : p.lastWatered,
        };
      })
    );
  };

  const handleUpdatePlantZone = (id: string, newZone: Zone) => {
    setPlants((prev) => prev.map((p) => (p.id === id ? { ...p, zone: newZone } : p)));
    if (selectedPlantModal?.id === id) {
      setSelectedPlantModal((prev) => (prev ? { ...prev, zone: newZone } : null));
    }
  };

  const speech = SPEECH_BUBBLES[featuredPlant.mood];

  return (
    <div className="min-h-screen bg-[#FFF8EE] px-5 py-6 md:px-10 font-sans text-[#26352C]">
      {/* Website Reminders Banner + Chrome Desktop Pop-Up & Opt-In Email Reminders */}
      {(overduePlants.length > 0 || notifPermission !== 'granted' || emailRemindersOn) && (
        <div className="mx-auto max-w-5xl mb-6 rounded-2xl border-2 border-[#D4A373] bg-[#FEF3C7] p-4 shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2 font-bold text-[#9A3412]">
              <Bell className="h-5 w-5 animate-bounce" />
              <span>
                {overduePlants.length > 0
                  ? `Attention Required! (${overduePlants.length} plant${
                      overduePlants.length > 1 ? 's' : ''
                    } need immediate care)`
                  : 'All garden companions are thriving!'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              {notifPermission === 'default' && (
                <button
                  type="button"
                  onClick={handleEnableDesktopAlerts}
                  className="flex items-center gap-2 rounded-xl bg-[#315C46] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#234232] transition-colors"
                >
                  <BellRing className="h-4 w-4" />
                  <span>Enable Desktop Pop-Ups</span>
                </button>
              )}

              {notifPermission === 'granted' && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCEFE1] px-3 py-1 text-xs font-bold text-[#315C46]">
                  <BellRing className="h-3.5 w-3.5" /> Desktop Pop-Ups Active
                </span>
              )}

              <button
                type="button"
                onClick={handleToggleEmailReminders}
                className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  emailRemindersOn
                    ? 'border-[#315C46] bg-[#315C46] text-white'
                    : 'border-[#8FBC96] bg-[#DCEFE1] text-[#315C46] hover:bg-[#cbe5d2]'
                }`}
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Email Reminders: {emailRemindersOn ? 'ON' : 'OFF'}</span>
              </button>
            </div>
          </div>

          {overduePlants.length > 0 && (
            <div className="flex flex-wrap gap-2.5">
              {overduePlants.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedZone(p.zone);
                    setActivePlantId(p.id);
                    handleWaterPlant(p.id);
                  }}
                  className="flex items-center gap-2 rounded-xl bg-white px-3.5 py-1.5 text-sm font-bold shadow-sm border border-[#E5E7EB] hover:bg-[#F3F4F6] transition-colors"
                >
                  <Droplets className="h-4 w-4 text-sky-500" />
                  <span>
                    Water {p.name} ({p.zone})
                  </span>
                </button>
              ))}
            </div>
          )}

          {emailRemindersOn && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t border-[#D4A373]/40">
              <input
                type="email"
                value={reminderEmail}
                onChange={(e) => setReminderEmail(e.target.value)}
                placeholder="Enter your email for plant care reminders..."
                className="flex-1 rounded-xl border border-[#8FBC96] bg-[#FFF8EE] px-3.5 py-1.5 text-xs font-medium text-[#26352C] placeholder:text-[#4B6356]/70 focus:outline-none focus:ring-2 focus:ring-[#315C46]/30"
              />
              <button
                type="button"
                onClick={handleSendReminderEmail}
                disabled={emailStatus === 'sending'}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#315C46] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#234232] disabled:opacity-50 transition-colors"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{emailStatus === 'sending' ? 'Sending...' : 'Send Reminder Email'}</span>
              </button>
            </div>
          )}

          {emailMessage && (
            <p
              className={`text-xs font-bold ${
                emailStatus === 'error' ? 'text-red-700' : 'text-[#315C46]'
              }`}
            >
              {emailMessage}
            </p>
          )}
        </div>
      )}

      {/* Centered Container */}
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Top Header: My Garden Title + Active Zone Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#26352C]">My Garden</h1>
            <p className="text-sm text-[#4B6356]">
              Your virtual plant companion &amp; living microclimate tracker
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border-2 border-[#8FBC96] bg-[#DCEFE1]/70 px-4 py-2 shadow-sm self-start sm:self-auto">
            <Layers className="h-4 w-4 text-[#315C46]" />
            <span className="text-xs font-bold text-[#315C46]">Zone:</span>
            <div className="relative">
              <select
                value={selectedZone}
                onChange={(e) => setSelectedZone(e.target.value as Zone)}
                className="appearance-none bg-transparent pr-6 font-extrabold text-sm text-[#26352C] focus:outline-none cursor-pointer"
              >
                {zones.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-0 top-1 h-4 w-4 pointer-events-none text-[#315C46]" />
            </div>
          </div>
        </div>

        {/* CENTER GARDEN STAGE + STATUS & PROGRESS STRIP */}
        <div className="relative rounded-3xl border-2 border-[#8FBC96] bg-white shadow-md overflow-visible">
          {/* Decorative Lotus Leaf & Vine Accents Around Garden */}
          <div className="absolute -top-6 -left-6 z-20">
            <LotusLeafAccent />
          </div>
          <div className="absolute -top-6 -right-6 z-20">
            <LotusLeafAccent flip />
          </div>
          <div className="hidden md:block absolute -bottom-7 -left-6 z-20">
            <LotusLeafAccent />
          </div>
          <div className="hidden md:block absolute -bottom-7 -right-6 z-20">
            <LotusLeafAccent flip />
          </div>

          {/* Illustrated Garden Canvas */}
          <div className="relative h-[390px] w-full overflow-hidden rounded-t-3xl bg-gradient-to-b from-[#D9EEF3] via-[#E8F5EC] to-[#DCEFE1] flex flex-col items-center justify-between px-6 pt-5 pb-2">
            {/* Soft Clouds */}
            <div className="absolute top-6 left-20 h-7 w-24 rounded-full bg-white/80 blur-[1px]" />
            <div className="absolute top-10 right-24 h-6 w-20 rounded-full bg-white/75 blur-[1px]" />

            {/* Speech Bubble + Quick Action Pills */}
            <div className="relative z-10 flex flex-col items-center">
              <div className="max-w-xs rounded-2xl bg-white/95 px-5 py-3 text-center shadow-md border border-[#DCEFE1]">
                <p className="text-sm font-bold text-[#26352C]">{speech.line1}</p>
                <p className="text-sm font-semibold text-[#315C46]">{speech.line2}</p>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <button
                  onClick={() => handleWaterPlant(featuredPlant.id)}
                  className="rounded-full bg-[#DCEFE1] border border-[#8FBC96] px-3.5 py-1 text-xs font-extrabold text-[#315C46] hover:bg-[#315C46] hover:text-white transition-colors shadow-sm"
                >
                  Water Companion
                </button>
                <button
                  onClick={() => setSelectedPlantModal(featuredPlant)}
                  className="rounded-full bg-white/90 border border-[#8FBC96] px-3.5 py-1 text-xs font-extrabold text-[#26352C] hover:bg-[#DCEFE1] transition-colors shadow-sm"
                >
                  Inspect
                </button>
              </div>
            </div>

            {/* Wooden Fence */}
            <div className="absolute inset-x-0 bottom-20 h-24 flex items-end justify-around px-2 opacity-85 pointer-events-none">
              {Array.from({ length: 16 }).map((_, i) => (
                <div
                  key={i}
                  className="w-6 h-24 rounded-t-md bg-[#C89666] border-x border-[#B07D4F]"
                />
              ))}
              <div className="absolute inset-x-0 top-6 h-3 bg-[#B07D4F]" />
              <div className="absolute inset-x-0 bottom-4 h-3 bg-[#B07D4F]" />
            </div>

            {/* Lawn & Soil Patch */}
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#7BB369] to-[#98CA7E]" />
            <div className="absolute bottom-4 h-10 w-72 rounded-full bg-[#E5C89B]/90" />

            {/* Companions in Center Garden */}
            <div className="relative z-10 flex items-end justify-center gap-6 md:gap-10 mt-auto">
              {zonePlants.length > 1 && (
                <button
                  onClick={() => {
                    const other = zonePlants.find((p) => p.id !== featuredPlant.id);
                    if (other) setActivePlantId(other.id);
                  }}
                  title="Switch active companion"
                  className="hidden sm:flex flex-col items-center opacity-90 hover:opacity-100 hover:scale-105 transition-all"
                >
                  <AnimatedPlantCompanion
                    species={
                      (zonePlants.find((p) => p.id !== featuredPlant.id) || zonePlants[0])
                        .speciesKey
                    }
                    mood={(zonePlants.find((p) => p.id !== featuredPlant.id) || zonePlants[0]).mood}
                    stage={
                      (zonePlants.find((p) => p.id !== featuredPlant.id) || zonePlants[0]).stage
                    }
                    size="sm"
                  />
                </button>
              )}

              <div
                onClick={() => setSelectedPlantModal(featuredPlant)}
                className="cursor-pointer transition-transform hover:scale-105"
                title="Click to inspect plant profile"
              >
                <AnimatedPlantCompanion
                  species={featuredPlant.speciesKey}
                  mood={featuredPlant.mood}
                  stage={featuredPlant.stage}
                  isWatering={wateringPlantId === featuredPlant.id}
                  size="lg"
                />
              </div>

              <div className="hidden sm:flex flex-col items-center opacity-85">
                <AnimatedPlantCompanion species="mint" mood={3} stage={1} size="sm" />
              </div>
            </div>
          </div>

          {/* Status & Metrics Strip (Thriving Badge, 72 Days, Vitality & Hydration, Sunlight, Growth) */}
          <div className="rounded-b-3xl bg-[#FFF8EE]/90 border-t border-[#DCEFE1] px-5 py-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              {/* Thriving Badge + Plant Age */}
              <div className="lg:col-span-4 flex items-center justify-between lg:justify-start gap-3">
                <span
                  className={`rounded-full px-3.5 py-1 text-xs font-extrabold ${
                    featuredPlant.mood >= 3
                      ? 'bg-[#8FBC96] text-[#1F3B2C]'
                      : featuredPlant.mood === 2
                      ? 'bg-[#F4D77B] text-[#5A440C]'
                      : 'bg-[#F4B6A6] text-[#8B2E14]'
                  }`}
                >
                  {MOOD_LABELS[featuredPlant.mood]}
                </span>
                <div>
                  <span className="text-sm font-extrabold text-[#26352C]">
                    {featuredPlant.name}
                  </span>
                  <span className="mx-2 text-gray-300">|</span>
                  <span className="text-xs font-bold text-[#4B6356]">
                    {featuredPlant.ageDays} Days
                  </span>
                </div>
              </div>

              {/* Three Progress Bars: Vitality & Hydration, Sunlight, Growth */}
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Vitality & Hydration */}
                <div>
                  <div className="flex justify-between text-[11px] font-extrabold text-[#26352C] mb-1">
                    <span>Vitality &amp; Hydration</span>
                    <span>{featuredPlant.hydrationPercent}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#DCEFE1] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#315C46] transition-all duration-500"
                      style={{ width: `${featuredPlant.hydrationPercent}%` }}
                    />
                  </div>
                </div>

                {/* Sunlight */}
                <div>
                  <div className="flex justify-between text-[11px] font-extrabold text-[#26352C] mb-1">
                    <span>Sunlight</span>
                    <span>{featuredPlant.sunlightPercent}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#DCEFE1] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#8FBC96] transition-all duration-500"
                      style={{ width: `${featuredPlant.sunlightPercent}%` }}
                    />
                  </div>
                </div>

                {/* Growth */}
                <div>
                  <div className="flex justify-between text-[11px] font-extrabold text-[#26352C] mb-1">
                    <span>Growth</span>
                    <span>{featuredPlant.growthPercent}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#DCEFE1] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#58996B] transition-all duration-500"
                      style={{ width: `${featuredPlant.growthPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BELOW GARDEN: Today's Tasks (Left) + Plants in Zone (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-1">
          {/* Today's Tasks */}
          <div className="lg:col-span-5 rounded-3xl border-2 border-[#8FBC96] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-extrabold text-[#26352C]">Today&apos;s Tasks</h3>
              <span className="text-xs font-bold text-[#315C46] bg-[#DCEFE1] px-2.5 py-1 rounded-full">
                {plants.filter((p) => p.taskCompleted).length}/{plants.length} done
              </span>
            </div>

            <div className="space-y-2.5">
              {plants.map((plant) => (
                <div
                  key={plant.id}
                  onClick={() => handleToggleTask(plant.id)}
                  className="flex items-center justify-between rounded-2xl border border-[#DCEFE1] bg-[#FFF8EE]/70 px-3.5 py-2.5 cursor-pointer hover:bg-[#DCEFE1]/40 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {plant.taskCompleted ? (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#315C46] text-white">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    ) : (
                      <Circle className="h-6 w-6 text-[#8FBC96]" />
                    )}
                    <div>
                      <p
                        className={`text-sm font-bold ${
                          plant.taskCompleted ? 'line-through text-gray-400' : 'text-[#26352C]'
                        }`}
                      >
                        {plant.taskLabel}
                      </p>
                      <span className="text-[11px] font-semibold text-[#4B6356]">
                        {plant.zone} • Last watered {plant.lastWatered}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#315C46]">&rsaquo;</span>
                </div>
              ))}
            </div>
          </div>

          {/* Plants in Active Zone */}
          <div className="lg:col-span-7 rounded-3xl border-2 border-[#8FBC96] bg-[#DCEFE1]/45 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-extrabold text-[#26352C]">
                Plants in {selectedZone} ({zonePlants.length})
              </h3>
              <Sparkles className="h-4 w-4 text-[#315C46]" />
            </div>

            {zonePlants.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#8FBC96] bg-white/70 p-6 text-center">
                <p className="text-sm font-bold text-[#4B6356]">No plants in {selectedZone} yet</p>
                <p className="text-xs text-gray-500 mt-1">
                  Open any plant profile to move it into this zone.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {zonePlants.map((plant) => {
                  const isSelected = plant.id === featuredPlant.id;
                  return (
                    <div
                      key={plant.id}
                      onClick={() => setActivePlantId(plant.id)}
                      className={`cursor-pointer rounded-2xl border-2 p-3.5 bg-white transition-all ${
                        isSelected
                          ? 'border-[#315C46] shadow-md ring-2 ring-[#8FBC96]/40'
                          : 'border-[#DCEFE1] hover:border-[#8FBC96]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <AnimatedPlantCompanion
                          species={plant.speciesKey}
                          mood={plant.mood}
                          stage={plant.stage}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1">
                          <h4 className="font-extrabold text-sm text-[#26352C] truncate">
                            {plant.name}
                          </h4>
                          <p className="text-xs font-semibold text-[#4B6356]">
                            Status {MOOD_LABELS[plant.mood].toLowerCase()} •{' '}
                            {STAGE_LABELS[plant.stage]}
                          </p>
                          <div className="mt-2.5 flex items-center gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleWaterPlant(plant.id);
                              }}
                              className="rounded-lg bg-[#315C46] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#234232]"
                            >
                              Quick Water
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedPlantModal(plant);
                              }}
                              className="rounded-lg border border-[#8FBC96] bg-[#DCEFE1]/50 px-2.5 py-1 text-[11px] font-bold text-[#315C46] hover:bg-[#DCEFE1]"
                            >
                              Inspect
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Plant Profile Inspector Modal */}
      {selectedPlantModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border-2 border-[#315C46] bg-[#FFF8EE] p-6 shadow-2xl">
            <div className="flex justify-between items-start border-b border-[#DCEFE1] pb-4">
              <div>
                <h2 className="text-2xl font-black text-[#315C46]">{selectedPlantModal.name}</h2>
                <p className="text-sm text-gray-500 italic">{selectedPlantModal.botanicalName}</p>
              </div>
              <button
                onClick={() => setSelectedPlantModal(null)}
                className="rounded-full p-1.5 text-gray-500 hover:bg-white"
              >
                ✕
              </button>
            </div>

            <div className="my-4 flex justify-center rounded-2xl bg-gradient-to-b from-[#D9EEF3] to-[#DCEFE1] py-3">
              <AnimatedPlantCompanion
                species={selectedPlantModal.speciesKey}
                mood={selectedPlantModal.mood}
                stage={selectedPlantModal.stage}
                isWatering={wateringPlantId === selectedPlantModal.id}
                size="lg"
              />
            </div>

            <div className="my-4 grid grid-cols-4 gap-2 text-center text-xs font-bold">
              <div className="p-2 rounded-xl bg-white border border-[#DCEFE1]">
                <Droplets className="mx-auto h-4 w-4 text-sky-500 mb-1" />
                <span>{selectedPlantModal.hydrationPercent}% H2O</span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#DCEFE1]">
                <Sun className="mx-auto h-4 w-4 text-amber-500 mb-1" />
                <span>{selectedPlantModal.sunlightPercent}% Sun</span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#DCEFE1]">
                <CheckCircle2 className="mx-auto h-4 w-4 text-[#315C46] mb-1" />
                <span>{MOOD_LABELS[selectedPlantModal.mood]}</span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#DCEFE1]">
                <Home className="mx-auto h-4 w-4 text-[#315C46] mb-1" />
                <span>{selectedPlantModal.zone}</span>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-2xl mb-5 border border-[#DCEFE1]">
              <label className="block text-xs font-bold text-[#315C46] mb-2">
                Move Companion to Another Zone:
              </label>
              <div className="flex gap-2">
                {zones.map((z) => (
                  <button
                    key={z}
                    onClick={() => {
                      handleUpdatePlantZone(selectedPlantModal.id, z);
                      setSelectedZone(z);
                    }}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-xl border transition-all ${
                      selectedPlantModal.zone === z
                        ? 'bg-[#315C46] text-white border-[#315C46]'
                        : 'bg-[#FFF8EE] hover:bg-[#DCEFE1]/50 text-[#26352C] border-[#DCEFE1]'
                    }`}
                  >
                    {z}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setSelectedPlantModal(null)}
                className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-xs font-bold text-gray-700 hover:bg-gray-100"
              >
                Close
              </button>
              <button
                onClick={() => handleWaterPlant(selectedPlantModal.id)}
                className="rounded-xl bg-[#315C46] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#234232]"
              >
                Water Companion 💧
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}