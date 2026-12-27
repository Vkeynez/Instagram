# Theme brief: famous chess games, one fixed theme for a whole series
Goal: a viewer sees ONLY the real game, move by move. Clean and instantly readable on a phone. The board is the star.
The channel owner will pick ONE theme and reuse it unchanged for every famous game, any era (1851 to today).

FIXED for all four themes, so the owner compares style and not layout (1080x1920 canvas, px):
- Black player strip: y 230-390. Board: exactly 984x984 at x 48-1032, y 400-1384 (8 squares of 123). White player strip: y 1394-1554.
- Phone app buttons and captions cover y<200, y>1580, and x>940 below about y 1100. No text or photo there; background only.
- White at the bottom, always. a1 is a dark square, h1 is light.
- Each strip: round photo circle (120 px), player name (>=46 px), small colour marker (white or black piece side), rating if known. The photo is a placeholder: a plain circle with initials. NEVER draw or invent a face.
- The side that just moved is subtly emphasised in its strip.
- Current move in notation, large (>=52 px), in the right part of the TOP strip, e.g. "24. Rxd4" or "24... cxd4".
- Below the top UI zone at y 200-228 a small line may carry event and year: "Wijk aan Zee, 1999" (>=26 px) .
- Last move: from-square and to-square highlighted. Check: king's square marked. Small coordinates a-h / 1-8 inside edge squares.
- No engine evaluation, no arrows, no commentary, no logos, no mascot, no watermark of any chess site, no clutter.
- Do not copy the look or colours of chess.com or lichess.

FILES: themes/shared.js defines window.GAME (white, black, headers, start fen, plies[] with san, uci, fen after move, capture, check) and window.PIECES (SVG path markup, 45x45 viewBox, keys P N B R Q K p n b r q k; Colin M.L. Burnett's set, BSD licence). Pieces may be recoloured, not redrawn. Fonts: node_modules/@fontsource/* (all OFL).
OUTPUT: themes/<id>.html, plain HTML/CSS/JS, no network. ?ply=N shows the position after N plies (0 = start, 47 = 24.Rxd4, 50 = 25...Kb6 area, 87 = end). At the last ply add a calm result state: "1-0" and "Black resigned". ply 0 shows the start position with names (this is also the thumbnail look).
Screenshots at 1080x1920, deviceScaleFactor 1: themes/<id>_0.png, _47.png, _87.png. Use Playwright: require('playwright'), chromium.launch() works from any directory (pre-installed; never install it).
