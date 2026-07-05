'use client'

import { useState, useTransition } from 'react'
import { parseWithAI, savePreferences } from './actions'
import { Sparkles } from 'lucide-react'

const ENUMS = {
  food_preference: ['Veg', 'Non-Veg', 'Any'],
  smoking: ['Smoker', 'Non-Smoker', 'Any'],
  drinking: ['Occasional', 'Regular', 'Non-Drinker', 'Any'],
  sleep_time: ['9:00 PM', '10:00 PM', '11:00 PM', '12:00 AM', '1:00 AM', '2:00 AM+'],
  wake_time: ['5:00 AM', '6:00 AM', '7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM+'],
  study_habits: ['Silent environment', 'Needs music', 'Group study', 'Any'],
  cleanliness: ['Clean Freak', 'Moderate', 'Messy', 'Any']
}

export default function PreferencesForm({ initialData }: { initialData: any }) {
  const [data, setData] = useState({
    food_preference: initialData?.food_preference || 'Any',
    smoking: initialData?.smoking || 'Any',
    drinking: initialData?.drinking || 'Any',
    sleep_time: initialData?.sleep_time || '11:00 PM',
    wake_time: initialData?.wake_time || '8:00 AM',
    study_habits: initialData?.study_habits || 'Any',
    cleanliness: initialData?.cleanliness || 'Any'
  })

  const [aiText, setAiText] = useState('')
  const [isAiLoading, startAiTransition] = useTransition()
  const [isSaving, startSaveTransition] = useTransition()
  const [errorMsg, setErrorMsg] = useState('')

  const handleAiFill = () => {
    if (!aiText) return
    startAiTransition(async () => {
      const res = await parseWithAI(aiText)
      if (res?.error) {
        setErrorMsg(res.error)
      } else if (res?.data) {
        setData(prev => ({ ...prev, ...res.data }))
        setErrorMsg('')
      }
    })
  }

  const handleSave = () => {
    startSaveTransition(async () => {
      const formData = new FormData()
      Object.entries(data).forEach(([key, value]) => formData.append(key, value as string))
      
      const res = await savePreferences(formData)
      if (res?.error) {
        setErrorMsg(res.error)
      }
    })
  }

  return (
    <div className="bg-white border border-border rounded-2xl p-8 shadow-soft">
      <div className="mb-8 p-6 bg-surface border border-primary/20 rounded-xl relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
        <h3 className="font-serif text-xl font-bold text-ink mb-2 flex items-center gap-2">
          <Sparkles className="text-primary" size={20} /> Describe yourself to AI
        </h3>
        <p className="text-text-muted text-sm mb-4">
          Type naturally, and we'll fill out the form for you. E.g., "I sleep around 1 AM, wake up at 9, need total silence to study, and prefer veg food."
        </p>
        <div className="flex gap-3">
          <input 
            type="text" 
            value={aiText}
            onChange={e => setAiText(e.target.value)}
            placeholder="Type your preferences..."
            className="flex-1 bg-white border border-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
          />
          <button 
            onClick={handleAiFill}
            disabled={isAiLoading || !aiText}
            className="bg-primary hover:bg-primary-hover disabled:bg-primary/50 text-white font-mono text-sm font-semibold px-6 py-2 rounded-lg transition-colors"
          >
            {isAiLoading ? 'THINKING...' : 'MAGIC FILL'}
          </button>
        </div>
        {errorMsg && <p className="text-crimson text-xs mt-2">{errorMsg}</p>}
      </div>

      <div className="space-y-6">
        {Object.entries(ENUMS).map(([key, options]) => (
          <div key={key} className="space-y-3">
            <label className="text-sm font-semibold text-ink capitalize">
              {key.replace('_', ' ')}
            </label>
            <div className="flex flex-wrap gap-2">
              {options.map(opt => (
                <button
                  key={opt}
                  onClick={() => setData(prev => ({ ...prev, [key]: opt }))}
                  className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                    (data as any)[key] === opt 
                      ? 'bg-primary/5 border-primary text-primary'
                      : 'bg-white border-border text-text-muted hover:bg-surface'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 pt-6 border-t border-border flex justify-end">
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="bg-primary hover:bg-primary-hover text-white font-mono font-semibold px-8 py-3 rounded-lg transition-colors shadow-sm"
        >
          {isSaving ? 'SAVING...' : 'SAVE PREFERENCES'}
        </button>
      </div>
    </div>
  )
}
