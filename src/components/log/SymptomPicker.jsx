const SYMPTOMS = [
  { id: 'cramps',     label: 'Cramps',      icon: '🩸' },
  { id: 'headache',   label: 'Headache',    icon: '🤕' },
  { id: 'fatigue',    label: 'Fatigue',     icon: '😴' },
  { id: 'bloating',   label: 'Bloating',    icon: '🫃' },
  { id: 'backpain',   label: 'Back pain',   icon: '😣' },
  { id: 'nausea',     label: 'Nausea',      icon: '🤢' },
  { id: 'tenderness', label: 'Tenderness',  icon: '💗' },
  { id: 'moodswings', label: 'Mood swings', icon: '🌊' },
]

export default function SymptomPicker({ selected, onChange }) {
  function toggle(id) {
    onChange(
      selected.includes(id)
        ? selected.filter(s => s !== id)
        : [...selected, id]
    )
  }

  return (
    <div>
      <p className="text-sm font-semibold text-gray-600 mb-3">Symptoms</p>
      <div className="grid grid-cols-4 gap-2">
        {SYMPTOMS.map(s => (
          <button
            key={s.id}
            onClick={() => toggle(s.id)}
            className={`flex flex-col items-center p-2 rounded-xl border-2 transition-all text-xs
              ${selected.includes(s.id)
                ? 'border-brand-400 bg-brand-50 text-brand-600'
                : 'border-gray-100 bg-white text-gray-500 hover:border-brand-200'
              }`}
          >
            <span className="text-2xl">{s.icon}</span>
            <span className="mt-1 leading-tight text-center">{s.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
