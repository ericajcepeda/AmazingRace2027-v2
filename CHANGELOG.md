# Changelog

All notable changes to The Amazing Race: Riverbat Edition. Newest first.

## [2.17.0] - 2026-12-27

- Roadblock, Fast Forward and seatback screens: full screen on the first tap, with a corner button to turn it back on.

## [2.16.0] - 2026-12-27

- Photo booth (students and staff): choose the text color and border color.

## [2.15.2] - 2026-12-27

- Photo wall: heading now reads "Meet our passengers"; removed the labels under photos.

## [2.15.1] - 2026-12-27

- Departures board: larger text, shorter status labels, and the board now takes two thirds of the screen.
- Photo wall: removed the white border around photos.
- Departures board and recap: removed the Bat Flap scores.

## [2.15.0] - 2026-12-27
### Changed
- Facilitator hub grouped by moment, with help text, a team list, shared unlock with auto-lock, and Go to shortcuts.

## [2.14.0] - 2026-12-25
### Added
- Level 3 Stage 4: software development life cycle project tickets.
- Departures: clock, live indicator, landing chime and highlight, full screen, recap, save all photos.
- Sound effects for boarding, scanning, radar, clearance and landing.
- Final approach sequence, shared mission statement, landing notice for Fast Forward.
- Flight View follows the Roadblock partner's level: ground, climb, cruise, landing.
- Phone layouts for the puzzles, pop-ups and departures board.

### Fixed
- "Landed" now needs the judge's code and a finished Fast Forward.
- A slow picture no longer stalls the Level 1 chat.
- Partner and no-talking rules use the same wording everywhere.
- Patch Panel has Next and Clear buttons, and they respond on the first tap after a swipe.

## [2.13.0] - 2026-12-25
### Added
- One facilitator hub design on the Roadblock, Fast Forward and departures screens.
- "Allow & test camera" button for the setup crew.
- Staff photo booth for facilitators.

### Changed
- Departures screen is split: flight board on one side, photo wall (four at a time) on the other.
- Photo booth has one large "Send to facilitator" button.
- Clearing or resetting keeps staff photos.

### Removed
- Photo booth download button.

### Fixed
- Patch Panel icons are centered in their circles.

## [2.12.1] - 2026-12-25
### Added
- "Open departures board" button in the facilitator gear panel.

### Fixed
- Team and booth photos keep the camera's own shape instead of being cropped.
- Game-over messages wrap inside their box.

### Changed
- Patch Panel needs every square used.

## [2.12.0] - 2026-12-25
### Added
- Fast Forward starts with a required team photo with a framed caption for the departure board.
- Seatback apps: Flight View, Campus Stack and Patch Panel. Bug Catch replaces Snack Slice.
- Photo booth takes four shots with borders and draggable stickers.
- Departure board: photos rotate automatically and the top Bat Flap scores are listed.
- "Thanks for flying" screen button for the Fast Forward partner.

### Changed
- Opening screen starts with "Click to begin"; top logos removed.
- Name is optional on the Roadblock and defaults to "racer".
- Riverbat Match reshuffles when no moves are left. Bug Blaster shows an aiming guide.
- Bat Flap uses the Roadblock art and keeps a best score.
- ACC videos play inside the page and stop at the end.
- Light mode carries over to the seatback screen.

### Removed
- Campus Dash.

## [2.11.0] - 2026-12-25
### Added
- Seatback screen for the Fast Forward partner: six games, a photo booth and ACC videos.
- Departure board: facilitators can show passenger photos, sent from the photo booth (after tapping Show) or added from their own computer.

## [2.10.0] - 2026-12-25
### Added
- Departure board: facilitators can mark a team as done, or undo it, from the gear panel.

### Changed
- Message pop-ups hide after a few seconds and stay in the inbox.

## [2.9.0] - 2026-12-25
### Changed
- Departure board music and clear buttons now sit behind a small gear and the hub code.

### Removed
- Departure board link on the Fast Forward finish screen.

## [2.8.0] - 2026-12-25
### Added
- Departure board: facilitator music button (hub code) and an 8-bit airplane flying around the screen.

## [2.7.0] - 2026-12-25
### Added
- Airplane seatback "Welcome aboard" opening screen.
- Animated passport stamp after each Roadblock level.
- Boarding pass scanner before the destination, and a spoiler-free screen after the judge verifies.
- Optional first name in Fast Forward, descriptions on the Control Tower lines, and a daytime Night Flight in light mode.

### Changed
- Takeoff clearance is now passed on a written card. Fast Forward uses "Riverbat PreCheck" and "security hold".

## [2.6.0] - 2026-12-25
### Added
- Faint moving wave behind Level 1.
- Photo of the Chancellor after the last ECHO question.
- Sample web page beside the Level 3 wireframe that highlights each part on hover or tap.
- The AI image step uses your own pictures when img/rb1.jpg, rb2.jpg and rb3.jpg exist.

### Changed
- Nick M.'s photo now follows the Bachelor of Applied Science answer.

## [2.5.1] - 2026-12-25
### Changed
- Removed the clock and the departure time column from the board. Teams are still listed in the order they started.

## [2.5.0] - 2026-12-24
### Added
- "Next team" button in the facilitator hub: readies a computer for a new pair without removing finished teams from the board.
- Departure time for each team on the board.

### Changed
- Mission Control restyled as an airport flight board with split-flap tiles, ordered by departure time.
- Removed the headphones instruction from Fast Forward.

## [2.4.0] - 2026-12-24
### Added
- Live departure board connected to Firebase, so Partner A's path choice and both partners' progress sync.

## [2.3.0] - 2026-12-24
### Changed
- One connected story: ECHO's overnight glitch hits both the Bat Lab and the control tower, and the partner's code is now a takeoff clearance.

## [2.2.0] - 2026-12-24
Playtest feedback on Fast Forward.
### Added
- Control Tower live preview that builds beside the lines and points out mistakes.
- The boarding code starts hidden, with "Retrieve boarding pass" and "Stow in overhead bin" buttons.

### Changed
- Control Tower has exactly one option per line (decoy lines removed).

## [2.1.0] - 2026-12-24
### Added
- Choose-your-path after team selection: Partner A picks Roadblock or Fast Forward, Partner B gets the other.
- Fast Forward airport path (`fastforward.html`): Baggage Scan, Departure Board repair and Control Tower rebuild, with airport station cards between stops.
- Mission Control departure board (`board.html`) showing live team progress through Firebase (setup in `SETUP.md`).
- Boarding code: the Fast Forward partner's code is required on the Roadblock's final screen.

### Changed
- Facilitator "reset" also clears that team from the live board.

## [2.0.0] - 2026-12
Student Life feedback.
### Added
- Download button saves the flight log spreadsheet to the student's computer.

### Changed
- 24 teams in the dropdown.
- Level 1: harder department question and a harder prompt builder that no longer matches the example.
- Level 3 now ends after Stage 3.
- Success screen shows Hays Campus.

### Removed
- Level 3 Stage 4 (Debug the Page) and Stage 5 (Rebuild the skeleton). Both ideas return in Fast Forward in 2.1.0.

### Fixed
- The third box in the prompt builder was cut off.
