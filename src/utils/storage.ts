import type { JournalEntry, MasteryStatus } from '../types/tarot'

const MASTERY_KEY = 'yingsun_tarot_mastery_v1'
const JOURNAL_KEY = 'yingsun_tarot_journal_v1'

export function loadMastery(): Record<string, MasteryStatus> {
  try {
    const raw = window.localStorage.getItem(MASTERY_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, MasteryStatus>) : {}
  } catch {
    return {}
  }
}

export function saveMastery(data: Record<string, MasteryStatus>): void {
  try {
    window.localStorage.setItem(MASTERY_KEY, JSON.stringify(data))
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export function loadJournal(): JournalEntry[] {
  try {
    const raw = window.localStorage.getItem(JOURNAL_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as JournalEntry[]) : []
  } catch {
    return []
  }
}

export function saveJournal(entries: JournalEntry[]): void {
  try {
    window.localStorage.setItem(JOURNAL_KEY, JSON.stringify(entries))
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export function createEntryId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `tarot-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function formatJournalDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${d} ${hh}:${mm}`
}
