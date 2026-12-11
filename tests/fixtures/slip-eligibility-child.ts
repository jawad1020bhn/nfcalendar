import { canMarkSlip } from '../../src/lib/tracker/stats'

process.stdout.write(String(canMarkSlip({ '2024-12-31': 2 }, '2025-01-01')))
