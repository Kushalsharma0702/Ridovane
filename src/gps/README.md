# GPS engine notes

`background.ts` registers the TaskManager handler at module load. It is imported at the top of `App.tsx`, before React renders. Keep this import in place; moving `defineTask` into a component will break background delivery.

`engine.ts` opens the same SQLite database file from the background task context. It processes fixes serially, rejects poor accuracy and implausible segments, re-anchors after long gaps, and updates the active ride row. Do not use React state as the source of truth for background metrics.

The current thresholds are conservative starting values, not universal truth. Validate with recorded routes and different phones before changing them. For a speedometer, GPS readings are inherently noisy and must never be marketed as certified vehicle speed.
