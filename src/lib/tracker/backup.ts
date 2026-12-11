import type { useTrackerStore } from '../store'

type ImportPayload = Parameters<ReturnType<typeof useTrackerStore.getState>['importData']>[0]

export type BackupPayload = ImportPayload & {
  version?: number
  exportedAt?: string
}

export function createBackupJson(data: ImportPayload, exportedAt = new Date().toISOString()): string {
  return JSON.stringify({ ...data, exportedAt, version: 2 }, null, 2)
}

export function parseBackupJson(json: string): BackupPayload {
  const parsed: unknown = JSON.parse(json)
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Backup must be a JSON object')
  }
  return parsed as BackupPayload
}
