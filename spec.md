# Jio Club

## Current State
Color prediction game with manual admin-controlled rounds. No timing modes.

## Requested Changes (Diff)

### Add
- 4 Wingo timing tabs: Wingo 30s, Wingo 1 Min, Wingo 3 Min, Wingo 5 Min
- Frontend countdown timer per mode
- Auto-reveal result (random 0-9) when timer hits 0, auto-start next round after 3s
- Bets close when timeLeft <= 5 seconds

### Modify
- JioClubGame: Add Wingo mode selector tabs
- RoundInfo: Use frontend timer
- BettingPanel: Disable when timeLeft <= 5

### Remove
- Nothing

## Implementation Plan
1. WingoMode component with countdown, auto-reveal, auto-restart
2. Wingo tabs in JioClubGame
3. Wire timeLeft into RoundInfo and BettingPanel
4. Result toast/animation on reveal
5. Keep admin panel
