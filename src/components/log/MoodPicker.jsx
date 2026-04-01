const MOODS = [
  { id: 'happy',     label: 'Happy',     icon: '😊' },
  { id: 'calm',      label: 'Calm',      icon: '😐' },
  { id: 'irritable', label: 'Irritable', icon: '😤' },
  { id: 'sad',       label: 'Sad',       icon: '😢' },
  { id: 'exhausted', label: 'Exhausted', icon: '😩' },
]

export default function MoodPicker({ selected, onChange }) {
  return (
    <div>
      <p className="text-sm font-semibold text-gray-600 mb-3">Mood</p>
      <div className="flex gap-2">
        {MOODS.map(m => (
          <button
            key={m.id}
            onClick={() => onChange(selected === m.id ? '' : m.id)}
            className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all flex-1
              ${selected === m.id
                ? 'border-brand-400 bg-brand-50 text-brand-600'
                : 'border-gray-100 bg-white text-gray-500 hover:border-brand-200'
              }`}
          >
            <span className="text-2xl">{m.icon}</span>
            <span className="text-xs mt-1">{m.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
