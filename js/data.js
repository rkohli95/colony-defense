// Warden's Watch: data tables and constants (everything tunable). Loaded first; see index.html for the order.
// ===================== DATA =====================
// UI icons: one cartoon set (24x24, ink outline, flat fills) for menus and modal titles, instead of emoji. ic(name) returns inline SVG.
const ICONS = {
  check:'<path d="M4.5 12.5 9.8 18 19.5 6.5" stroke-width="7"/><path d="M4.5 12.5 9.8 18 19.5 6.5" stroke="#8fe07a" stroke-width="3.4"/>',
  play:    '<path d="M8 5l11 7-11 7z" fill="#fff3d6"/>',
  scroll:  '<path d="M7 5h11v13a2 2 0 0 1-2 2H6" fill="#f3dfae"/><rect x="4" y="3" width="15" height="3.6" rx="1.8" fill="#d9b06a"/><rect x="3" y="16.6" width="12" height="3.6" rx="1.8" fill="#d9b06a"/><path d="M9.5 9.5h6M9.5 12.5h4.5" stroke-width="1.4"/>',
  compass: '<circle cx="12" cy="12" r="9" fill="#f3dfae"/><path d="M12 4.6l2.4 7.4H9.6z" fill="#c0392b" stroke-width="1.3"/><path d="M12 19.4l2.4-7.4H9.6z" fill="#fff8ea" stroke-width="1.3"/><circle cx="12" cy="12" r="1.3" fill="#2a1608"/>',
  book:    '<path d="M3.5 5.5c3-1.2 5.8-1 8.5 1 2.7-2 5.5-2.2 8.5-1V19c-3-1-5.8-.8-8.5 1.2C9.3 18.2 6.5 18 3.5 19z" fill="#3f6fa8"/><path d="M5.5 6.6c2.2-.6 4.4-.3 6.5 1.2v10.4c-2.1-1.3-4.3-1.6-6.5-1.1z" fill="#f3dfae" stroke-width="1.2"/><path d="M12 6.5v13.7"/>',
  medal:   '<path d="M6.5 2.5h4.5l2 6.5H8.5z" fill="#c0392b"/><path d="M17.5 2.5H13l-2 6.5h4.5z" fill="#3f6fa8"/><circle cx="12" cy="15" r="6.3" fill="#e7c25a"/><path d="M12 11.3l1.1 2.3 2.5.3-1.8 1.7.5 2.5-2.3-1.3-2.3 1.3.5-2.5-1.8-1.7 2.5-.3z" fill="#fff3d6" stroke-width="1.1"/>',
  mug:     '<path d="M5 8h10v10.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" fill="#c98b4a"/><path d="M15 10h2.2a2.3 2.3 0 0 1 2.3 2.3v2.4a2.3 2.3 0 0 1-2.3 2.3H15"/><path d="M4.3 8.4C3.8 5.9 6 4.6 7.7 5.3c1-1.8 4.3-1.9 5.3-.2 1.7-.6 3.2.8 2.6 3.3z" fill="#fff8ea"/><path d="M8.5 11.5v6M11.5 11.5v6" stroke-width="1.3" opacity=".55"/>',
  gear:    '<path d="M18.8 10.3L21.5 10.6L21.5 13.4L18.8 13.7L18 15.6L19.7 17.7L17.7 19.7L15.6 18L13.7 18.8L13.4 21.5L10.6 21.5L10.3 18.8L8.4 18L6.3 19.7L4.3 17.7L6 15.6L5.2 13.7L2.5 13.4L2.5 10.6L5.2 10.3L6 8.4L4.3 6.3L6.3 4.3L8.4 6L10.3 5.2L10.6 2.5L13.4 2.5L13.7 5.2L15.6 6L17.7 4.3L19.7 6.3L18 8.4z" fill="#c9d2da"/><circle cx="12" cy="12" r="3" fill="#5b4a3a"/>',
  quill:   '<path d="M5 21C6 13 10 6 20 3c.6 8-4 14-12 14.6" fill="#e8eef6"/><path d="M4 22c2-6 6-11 11-14"/>',
  close:   '<path d="M7 7l10 10M17 7L7 17" stroke-width="5"/><path d="M7 7l10 10M17 7L7 17" stroke="#fff3d6" stroke-width="2.4"/>',
  home:    '<path d="M4 12.5h16V21H4z" fill="#c98b4a"/><path d="M1.8 13L12 3.6 22.2 13z" fill="#a5432f"/><path d="M9.5 21v-5a2.5 2.5 0 0 1 5 0v5z" fill="#5b3a22"/>',
  egg:     '<path d="M12 2.6c4 0 7.2 6 7.2 10.8a7.2 7.2 0 0 1-14.4 0C4.8 8.6 8 2.6 12 2.6z" fill="#e8b45a"/><path d="M6 10l3 2 3-2.4 3 2.4 3-2" fill="none" stroke-width="1.6"/><path d="M9 6.4c.6-1 1.300-1.700 2-2" stroke="#fff3d6" stroke-width="1.6" fill="none"/>',
  moon:    '<path d="M15 2.800a9.600 9.600 0 1 0 6 14.400A8.400 8.400 0 0 1 15 2.800z" fill="#cfe0ea"/>',
  coin:    '<circle cx="12" cy="12" r="8" fill="#e7c25a"/><circle cx="12" cy="12" r="5" stroke="#a8761c" stroke-width="1.3"/>',
  camp:    '<circle cx="12" cy="13" r="10.5" fill="#ffb84a" opacity=".32" stroke="none"/><path d="M12 1.8c1.2 3.4 6.2 5.6 6.2 10.8a6.2 6.2 0 0 1-12.4 0c0-2.6 1.5-4 2.3-5.8.8.8 1.3 1.5 1.5 2.6C11 7.400 12.300 5 12 1.8z" fill="#ff8a2a"/><path d="M12 9.500c.8 1.900 3 2.900 3 5.300a3 3 0 0 1-6 0c0-2 2.200-3 3-5.300z" fill="#ffe27a" stroke="none"/><path d="M3.800 18.300l15.600 3.400M20.200 18.300L4.600 21.700" stroke="#2a1a0c" stroke-width="4.600"/><path d="M3.800 18.300l15.600 3.400M20.200 18.300L4.600 21.700" stroke="#a8683a" stroke-width="2.200"/>',
  tent:    '<path d="M2.5 19.5L12 4.5l9.5 15z" fill="#c0703a"/><path d="M9.3 19.5L12 12.5l2.7 7z" fill="#3a2414"/><path d="M12 4.5V3"/>',
  map:     '<path d="M3 6.5l6-2.3 6 2.3 6-2.3v13.6l-6 2.3-6-2.3-6 2.3z" fill="#f3dfae"/><path d="M9 4.2v13.6M15 6.5v13.6" stroke-width="1.3"/><path d="M5.5 14l3-2.5 3 2 4.5-4.5" stroke="#c0392b" stroke-width="1.6" stroke-dasharray="2 1.6"/>',
  swords:  '<path d="M5 4l11 11M19 4L8 15" stroke-width="4.4"/><path d="M5 4l11 11M19 4L8 15" stroke="#e3e8ee" stroke-width="2"/><path d="M13.5 17.5l4-4M10.5 17.5l-4-4" stroke-width="2.6"/><circle cx="18.6" cy="18.6" r="1.6" fill="#e7c25a"/><circle cx="5.4" cy="18.6" r="1.6" fill="#e7c25a"/>',
  dice:    '<rect x="4" y="4" width="16" height="16" rx="3.6" fill="#fff8ea"/><circle cx="8.5" cy="8.5" r="1.3" fill="#2a1608" stroke="none"/><circle cx="15.5" cy="15.5" r="1.3" fill="#2a1608" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="#2a1608" stroke="none"/><circle cx="15.5" cy="8.5" r="1.3" fill="#2a1608" stroke="none"/><circle cx="8.5" cy="15.5" r="1.3" fill="#2a1608" stroke="none"/>',
  heart:   '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z" fill="#d0583a"/>',
  star:    '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" fill="#e7c25a"/>',
  shield:  '<path d="M12 3l7.5 3v5.2c0 5-3.6 8-7.5 9.8-3.9-1.8-7.5-4.8-7.5-9.8V6z" fill="#8a2e1a"/><path d="M12 6v12.4M7.5 10.5h9" stroke="#e7c25a" stroke-width="1.6"/>',
  flag:    '<path d="M6 3v18"/><path d="M6 4.5h11.5l-2.6 4 2.6 4H6z" fill="#c0392b"/>',
  sound:   '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="#f3dfae"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  mute:    '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="#f3dfae"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5" stroke-width="2.2"/>',
  wave:    '<path d="M2.5 11c2.2-3 4.3-3 6.5 0s4.3 3 6.5 0 3.8-2.6 6 0v9h-19z" fill="#5aa9d6"/><path d="M3.5 16c2-2.2 3.8-2.2 5.6 0s4.1 2.2 6.1 0 3.3-2 4.9 0" stroke="#e8f6ff" stroke-width="1.4"/>',
  target:  '<circle cx="12" cy="12" r="9" fill="#d0583a"/><circle cx="12" cy="12" r="6" fill="#fff8ea"/><circle cx="12" cy="12" r="2.8" fill="#d0583a"/>',
  leaf:    '<path d="M5 19C5 10 10 5 19.5 4.5 19 14 14 19 5 19z" fill="#6fbf4a"/><path d="M5 19l9-9M10 14h4M12 12v-3" stroke-width="1.5"/>',
  fire:    '<path d="M12 2.5c1 4 6.5 6 6.5 11.5a6.5 6.5 0 0 1-13 0c0-3.2 2-4.6 3-6.5 1 2 2 2.5 3 2.5 0-2.4-1-4.6.5-7.5z" fill="#f08a24"/><path d="M12 12.5c1 2 3.3 2.8 3.3 5.2a3.3 3.3 0 0 1-6.6 0c0-1.6 1.1-2.3 1.6-3.3.5.9 1 1.1 1.7 1.1z" fill="#ffd27a" stroke-width="1.3"/>',
  snow:    '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" stroke-width="4.4"/><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" stroke="#bfe8ff" stroke-width="2"/>',
  bolt:    '<path d="M13.5 2.5L5 13.5h6l-1.5 8 8.5-11h-6z" fill="#ffd23a"/>',
  sun:     '<path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke-width="2.2"/><circle cx="12" cy="12" r="4.8" fill="#ffd23a"/>',
  comet:   '<path d="M3 4l9 6M6 2.5l7.5 7.5M2.5 7.5l8 4.5" stroke="#f08a24" stroke-width="2.2"/><circle cx="15" cy="15" r="6" fill="#f08a24"/><circle cx="14" cy="14" r="2.5" fill="#ffd27a" stroke-width="1.2"/>',
  runestone: '<ellipse cx="12" cy="20.5" rx="8" ry="2.3" fill="none" stroke="#8fe0ff" stroke-width="1.5"/><path d="M11 19.5L6 13 5.5 6 10 1.5 12.5 7 11.5 13z" fill="#a78fe0"/><path d="M13.5 18.5L13 13 14.5 6 19 9.5 18 15.5z" fill="#7a62b8"/><path d="M12.3 18V13l1-6" stroke="#fff6d0" stroke-width="1.6"/>',
  keg:     '<path d="M7 7.5c-1.8 4-1.8 8.5 0 13h9c1.8-4.5 1.8-9 0-13z" fill="#c0762f"/><path d="M5.9 11.2h11.2M5.9 16.8h11.2" stroke-width="2.2"/><path d="M11.5 7.5c0-3 1.5-4 4-3.800"/><circle cx="17.3" cy="3.9" r="2.2" fill="#ffd24a" stroke="#e8502a" stroke-width="1.4"/>',
  cross:   '<path d="M9 3.5h6v5.5h5.5v6H15v5.5H9V15H3.5V9H9z" fill="#6fe07a"/>',
  wing:    '<path d="M3 17c4-1 7-4 9-11 3 3 6 9 9 10-5 3-12 3-18 1z" fill="#fff8ea"/><path d="M9.5 13.5c2.3.5 5 .4 7.5-.3M8 16.2c3 .6 6 .5 9-.1" stroke-width="1.2"/>',
  burst:   '<path d="M12 2l2 6.5 6.5-2.5-4 5.5 5.5 3.5-7 .5 1 6.5L12 17l-4 4 1-6.5-7-.5 5.5-3.5-4-5.5L10 8.5z" fill="#ffb03a"/>',
  boom:    '<path d="M12 2l2 6.5 6.5-2.5-4 5.5 5.5 3.5-7 .5 1 6.5L12 17l-4 4 1-6.5-7-.5 5.5-3.5-4-5.5L10 8.5z" fill="#f0603a"/><circle cx="12" cy="12.3" r="3" fill="#ffd27a" stroke-width="1.2"/>',
  eye:     '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z" fill="#fff8ea"/><circle cx="12" cy="12" r="3.8" fill="#5b7fa8"/><circle cx="12" cy="12" r="1.5" fill="#2a1608" stroke="none"/>',
  pick:    '<path d="M12 7v14" stroke-width="4.2"/><path d="M12 7v14" stroke="#c98b4a" stroke-width="2"/><path d="M3.5 9.5C7 4 17 4 20.5 9.5 16.5 7.5 7.5 7.5 3.5 9.5z" fill="#c9d2da"/>',
  anvil:   '<path d="M3 7h13c0 2.5 2 3.5 5 3.5V12h-6l-1.5 3h2.5v3.5H7V15h2.5L8 12H5C4 10.5 3 9.2 3 7z" fill="#8a96a3"/>',
  rune:    '<circle cx="12" cy="12" r="9" fill="#5a3a8a"/><path d="M12 5.2l5.9 10.3H6.1zM12 18.8L6.1 8.5h11.8z" stroke="#e7c25a" stroke-width="1.3"/>',
  rings:   '<circle cx="9" cy="12" r="5.3" stroke-width="4.2"/><circle cx="15" cy="12" r="5.3" stroke-width="4.2"/><circle cx="9" cy="12" r="5.3" stroke="#e7c25a" stroke-width="2"/><circle cx="15" cy="12" r="5.3" stroke="#e7c25a" stroke-width="2"/>',
  hourglass:'<path d="M7 3.5h10c0 5-5 6-5 8.5s5 3.5 5 8.5H7c0-5 5-6 5-8.5S7 8.5 7 3.5z" fill="#f3dfae"/><path d="M9.2 19.5c1-1.8 1.9-2.4 2.8-2.4s1.8.6 2.8 2.4z" fill="#e7c25a" stroke-width="1"/><path d="M5.5 3h13M5.5 21h13" stroke-width="2.4"/>',
  sparkle: '<path d="M10 3l1.8 5.2L17 10l-5.2 1.8L10 17l-1.8-5.2L3 10l5.2-1.8z" fill="#e7c25a"/><path d="M18 13l.9 2.1 2.1.9-2.1.9L18 19l-.9-2.1L15 16l2.1-.9z" fill="#fff3d6" stroke-width="1.2"/>',
  bag:     '<path d="M9 6.5C5 9 3.5 13 4.5 17c.6 2.4 2.7 3.5 7.5 3.5s6.9-1.1 7.5-3.5c1-4-.5-8-4.5-10.5z" fill="#c98b4a"/><path d="M9 6.5h6l-1.5-3.2h-3z" fill="#c98b4a"/><circle cx="12" cy="14" r="3" fill="#e7c25a" stroke-width="1.3"/>',
  dagger:  '<path d="M12 2.5l2.2 3V14h-4.4V5.5z" fill="#e3e8ee"/><path d="M7 14h10" stroke-width="2.6"/><path d="M12 15v4" stroke-width="3"/><circle cx="12" cy="20.3" r="1.7" fill="#e7c25a"/>',
  drum:    '<path d="M4 8v8c0 1.7 3.6 3 8 3s8-1.3 8-3V8" fill="#c0392b"/><path d="M6.5 12l3 6M12 12v7M17.5 12l-3 6" stroke="#e7c25a" stroke-width="1.3"/><ellipse cx="12" cy="8" rx="8" ry="3" fill="#f3dfae"/>',
  spyglass:'<path d="M3 15.5l11.5-7.5 3 4.5L6 20z" fill="#c98b4a"/><path d="M14.5 8l3.5-2.3 3 4.5-3.5 2.3z" fill="#e7c25a"/><path d="M6 20l-1.5 2.5" stroke-width="1.6"/>',
  clover:  '<path d="M12 13v8" stroke-width="2.2"/><circle cx="8.6" cy="8.6" r="3.5" fill="#5fbf4a"/><circle cx="15.4" cy="8.6" r="3.5" fill="#5fbf4a"/><circle cx="8.6" cy="14.4" r="3.5" fill="#5fbf4a"/><circle cx="15.4" cy="14.4" r="3.5" fill="#5fbf4a"/>',
  sigil:   '<path d="M12 2.5l8 4.6v9.8l-8 4.6-8-4.6V7.1z" fill="#5a3a8a"/><path d="M12 6.5l4.6 2.7v5.6L12 17.5l-4.6-2.7V9.2z" fill="#ffd84a" stroke-width="1.3"/><path d="M12 9.3v5.4M9.6 12h4.8" stroke-width="1.3"/>',
  orb:     '<circle cx="12" cy="12" r="8.5" fill="#6fb3e0"/><circle cx="9.4" cy="9.2" r="2.6" fill="#e8f6ff" stroke="none"/><path d="M6.5 15.5c2.6 2.4 7.6 2.6 10.6-.6" stroke="#2e5a7a" stroke-width="1.3"/>',
  crystal: '<path d="M12 2.5l6 5-2 11-4 3-4-3-2-11z" fill="#bfe8ff"/><path d="M12 2.5v19M6 7.5l6 3 6-3" stroke-width="1.2"/>',
  storm:   '<path d="M6.5 13a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.5 1.5A3.3 3.3 0 0 1 17 13z" fill="#9aa6b3"/><path d="M12.5 10.5l-3.2 5.3h3l-1.4 5.2 4.6-6.6h-3l1.6-3.9z" fill="#ffd23a" stroke-width="1.3"/>',
  notes:   '<path d="M9 17.5V5.5l10-2.2v12" stroke-width="2"/><path d="M9 9l10-2.2" stroke-width="2"/><circle cx="6.5" cy="17.5" r="2.8" fill="#3f6fa8"/><circle cx="16.5" cy="15.3" r="2.8" fill="#3f6fa8"/>',
  bow:     '<path d="M6.5 3c8 3 8 15 0 18" stroke-width="4.2"/><path d="M6.5 3c8 3 8 15 0 18" stroke="#c98b4a" stroke-width="2"/><path d="M6.5 3v18" stroke-width="1"/><path d="M3 12h15" stroke-width="1.8"/><path d="M21 12l-3.5-2.2v4.4z" fill="#c9d2da"/>',
  move:    '<path d="M12 2l3.6 4.4h-2.2v4.2h4.2V8.4L22 12l-4.4 3.6v-2.2h-4.2v4.2h2.2L12 22l-3.6-4.4h2.2v-4.2H6.4v2.2L2 12l4.4-3.6v2.2h4.2V6.4H8.4z" fill="#8fd0f0"/>',
  lock:    '<path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" stroke-width="2.6"/><rect x="5" y="10.5" width="14" height="10.5" rx="2.2" fill="#e7c25a"/><circle cx="12" cy="15.5" r="1.7" fill="#2a1608" stroke="none"/>',
  tree:    '<path d="M12 17v4.5" stroke-width="3"/><path d="M12 2.5l6 7.5h-3l4.5 6.5h-15L9 10H6z" fill="#3f8a4a"/>',
  peak:    '<path d="M1.5 20.5L9 7l4 6 2.8-3.8 6.7 11.3z" fill="#8a96a3"/><path d="M9 7l-2.6 4.6 2.6-1.1 2 1.3z" fill="#fff" stroke-width="1.2"/>',
  ruin:    '<path d="M4 20.5V10l8-6 8 6v10.5z" fill="#a8927a"/><path d="M10 20.5V15h4v5.5" fill="#3a2414"/><path d="M15 6.8l1.8-1.8M7 13l3 1" stroke-width="1.3"/>',
  shell:   '<path d="M12 20.5L3 11.5C3.5 6 7.5 3.5 12 3.5s8.5 2.5 9 8z" fill="#f2b89a"/><path d="M12 20V4M12 20L7 5.2M12 20l5-14.8" stroke-width="1.2"/><path d="M8.5 20.5h7" stroke-width="2.6"/>',
  cactus:  '<path d="M9.5 21V6a2.5 2.5 0 0 1 5 0v15z" fill="#5f9e3a"/><path d="M9.5 15H7a2.5 2.5 0 0 1-2.5-2.5V10M14.5 12.5H17a2.5 2.5 0 0 0 2.5-2.5V8" stroke-width="4.4"/><path d="M9.5 15H7a2.5 2.5 0 0 1-2.5-2.5V10M14.5 12.5H17a2.5 2.5 0 0 0 2.5-2.5V8" stroke="#5f9e3a" stroke-width="2"/>',
  column:  '<path d="M5 3.5h14v3H5zM5 17.5h14v3H5z" fill="#cfd8c8"/><path d="M7.5 6.5h9v11h-9z" fill="#e8ecdc"/><path d="M10.5 8.5v7M13.5 8.5v7" stroke-width="1.2"/>',
  castle:  '<path d="M3.5 21V6h3v2.5H9V4h6v4.5h2.5V6h3v15z" fill="#5a4a78"/><path d="M10 21v-4.5a2 2 0 0 1 4 0V21z" fill="#ff8a2a"/><path d="M12 4V1.5M6.8 12v2M17.2 12v2" stroke-width="1.6"/>',
  chart:   '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5" fill="#fff8ea"/><path d="M7.5 17v-4M12 17V8M16.5 17v-6" stroke-width="2.8"/>',
  palette: '<path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 1.5-2-.6-1.2 0-2.5 1.5-2.5H18a3 3 0 0 0 3-3C21 8 17 3 12 3z" fill="#f3dfae"/><circle cx="7.5" cy="11" r="1.7" fill="#c0392b"/><circle cx="10.5" cy="7" r="1.7" fill="#3f6fa8"/><circle cx="15" cy="7.5" r="1.7" fill="#5fbf4a"/>',
  skull:   '<path d="M12 2.5c-5.2 0-8.5 3.4-8.5 8 0 3 1.4 4.9 3.5 6v4h10v-4c2.1-1.1 3.5-3 3.5-6 0-4.6-3.3-8-8.5-8z" fill="#f1e6cf"/><circle cx="8.6" cy="11" r="2.1" fill="#2a1608"/><circle cx="15.4" cy="11" r="2.1" fill="#2a1608"/><path d="M12 13.8v1.6M10.3 17.8v2.6M13.7 17.8v2.6"/>',
  warn:    '<path d="M12 3L22 20.5H2z" fill="#ffd23a"/><path d="M12 9.5v5" stroke-width="2.4"/><circle cx="12" cy="17.4" r="1.3" fill="#2a1608" stroke="none"/>',
  stun:    '<path d="M3.5 14.5c0-3 3.8-5.5 8.5-5.5s8.5 2.5 8.5 5.5-3.8 5.5-8.5 5.5" stroke="#ffd23a" stroke-width="2.2"/><path d="M12 2l1.4 3 3.1.4-2.3 2.1.6 3.1L12 9.1l-2.8 1.5.6-3.1-2.3-2.1 3.1-.4z" fill="#ffd23a" stroke-width="1.2"/>',
  fleur:   '<path d="M12 3c2.5 2.5 2.5 6 0 9-2.5-3-2.5-6.5 0-9z" fill="#e7c25a"/><path d="M12 12c-1-3.5-6-4.5-7.5-1.5 2-.5 3.5.5 4 3.5h7c.5-3 2-4 4-3.5C18 7.5 13 8.5 12 12z" fill="#e7c25a"/><path d="M8 15.5h8M12 15.5V21" stroke-width="2.2"/>',
};
const ic = (k, cls='') => `<svg class="ic${cls?' '+cls:''}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#2a1608" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]||''}</svg>`;
// Rich text: strings may carry {icon} tokens (e.g. `+20{coin}`). rich() escapes the rest and swaps tokens for ic() for the DOM;
// fillRich() draws the same strings on a canvas. Use tokens instead of emoji anywhere text names an icon.
const ICON_TOKEN = /\{([a-z]+)\}/g;
const esc = t => String(t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rich = t => esc(t).replace(ICON_TOKEN, (m,k) => ICONS[k]?ic(k):m);
const plain = t => String(t).replace(ICON_TOKEN, (m,k) => ICONS[k]?'':m).replace(/\s+/g,' ').trim();
function setRich(el, t){ if(el._rich!==t){ el._rich=t; el.innerHTML=rich(t); } }
function setRich2(el, t, sub){ const k=t+'|'+sub; if(el._rich!==k){ el._rich=k; el.innerHTML=rich(t)+(sub?`<small class="bsub">${rich(sub)}</small>`:''); } }   // a label with a small second line (costs)
const icAt = (k,x,y,size) => `<svg x="${x-size/2}" y="${y-size/2}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="#2a1608" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]||''}</svg>`;   // inside another svg
const icImgs = {};
function icImg(k){   // the icon as an image for canvas drawing (decoded once, async)
  if(!icImgs[k]){ const im=new Image(); im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(ic(k).replace('<svg ','<svg width="64" height="64" ')); icImgs[k]=im; }
  return icImgs[k];
}
function drawIc(k, x, y, size){ const im=icImg(k); if(im.complete && im.naturalWidth) ctx.drawImage(im, x-size/2, y-size/2, size, size); }
// Draw a rich string centred (or per ctx.textAlign) at x,y with the current font; stroke = outline width (0 for none).
const richIc = () => parseFloat(/(\d+(\.\d+)?)px/.exec(ctx.font)?.[1]||12)*1.25, RICH_GAP = 2;
const richW = t => String(t).split(ICON_TOKEN).reduce((a,p,i)=>a+(i%2?(ICONS[p]?richIc()+RICH_GAP*2:0):ctx.measureText(p).width),0);   // width of a rich string in the current font
function fitFont(t, font, maxW){   // set `font` (written with {n} for the px size, e.g. ['900 {n}px Georgia',22]) as large as fits maxW
  let n=font[1]; do { ctx.font=font[0].replace('{n}',n); } while(n>9 && richW(t)>maxW && (n-=0.5));
}
function richLines(t, maxW){   // break a rich string into lines no wider than maxW
  const out=[]; let cur='';
  for(const w of String(t).split(' ')){ const next=cur?cur+' '+w:w; if(cur && richW(next)>maxW){ out.push(cur); cur=w; } else cur=next; }
  return [...out,cur];
}
function fillRich(t, x, y, fill, stroke=0, strokeStyle=MAP_INK){
  const parts=String(t).split(ICON_TOKEN), sz=richIc(), gap=RICH_GAP, w=richW(t);
  const align=ctx.textAlign; let cx=align==='center'?x-w/2:align==='right'||align==='end'?x-w:x;
  ctx.textAlign='left';
  parts.forEach((p,i)=>{ if(i%2){ if(ICONS[p]){ drawIc(p,cx+gap+sz/2,ctx.textBaseline==='middle'?y:y-sz*0.32,sz); cx+=sz+gap*2; } return; }
    if(!p) return; if(stroke){ ctx.strokeStyle=strokeStyle; ctx.lineWidth=stroke; ctx.strokeText(p,cx,y); } ctx.fillStyle=fill; ctx.fillText(p,cx,y); cx+=ctx.measureText(p).width; });
  ctx.textAlign=align;
}
const W = 480, H = 720;
const FUSE_RANGE = 90, WAVES_PER_REGION = 8;   // MAX_LEVEL comes from ASCENSION
// What a multiclass asks for, by how many classes the merged hero will have: the level BOTH heroes need, and the gold.
// A merge adds a whole class of damage at the lead's level, so a cheap recruit must not be enough to buy one. Side modes
// (heroes capped at Lv6, short runs) use the flat SIDE_MERGE. Read with mergeRule(n) / mergeLevel(a,b) / fuseCost(a,b).
const MERGE_RULES = { 2:{level:5, gold:120}, 3:{level:8, gold:350}, 4:{level:12, gold:800}, 5:{level:14, gold:1500} };
const YEAR_CHORDS = { 2:{level:5, gold:120}, 3:{level:9, gold:350}, 4:{level:13, gold:800}, 5:{level:16, gold:1500} };   // the same for a chord of the Thousandth Year, by how many classes the learner will have
// Damage multiplier on the summed DPS of a hero's classes, by class count: a pair is worth 2.6 single heroes, then 3.4, 4.2 and 5.
const SYNERGY = [1, 1, 1.3, 1.13, 1.05, 1];
// Splash and chain hits do this share of their usual damage, by class count: one hero with every trade should not clear a pack alone.
const SPREAD = [1, 1, 0.8, 0.6, 0.45, 0.35];
const SPLASH_MAX = 90;                 // widest splash radius a hero's own kit can reach (a Wizard with Fireball has 82)
const RANGE_PER_LEVEL = 0.035;         // range gained per level
const SIDE_MERGE = { level:3, gold:60 };
// Heroes and gold carry over between regions and phases, so difficulty runs on one continuous curve:
// global wave = (phase-1)*regions*waves + region*waves + wave. Enemy HP = (1 + HP_PER_WAVE*(gw-1)) x HP_GROWTH^(gw-1)
// x STRONGHOLD_HP^(strongholds taken) x the HP_CURVE point of that wave (hpCurve()).
// The compounding term keeps pace with Ascension (heroes multiply level x rank x Potential); side modes skip it,
// since they run short flat curves tuned on their own. Tune with `node tests/balance.js`.
const HP_PER_WAVE = 0.3, SIDE_HP_PER_WAVE = 0.2;   // side modes keep their own, gentler slope
const HP_GROWTH = 1.011;              // campaign only: x1.4 after 4 regions, x2.4 by the end of Phase 1 (10 regions)
const STRONGHOLD_HP = 1.27;           // extra HP multiplier per stronghold taken, campaign only (3 strongholds per phase, so Phase 2 opens at x2.05)
// Campaign only: [global wave, HP x], straight lines between the points. The formula alone multiplies HP by ten in Phase 2, while
// a party's damage not quite doubles there. With the curve HP climbs to region 10, rests for two regions, then grows about x1.8 a phase.
const HP_CURVE = [[56,1],[80,1],[90,0.62],[104,0.42],[160,0.24],[240,0.08]];
const WAVE_SIZE_CAP = 24;             // wave size stops growing at this global wave; HP keeps climbing
const START_GOLD = 200, REGION_GOLD = 100;   // gold at a new game; bonus gold when entering each new region
const KILL_GOLD = 0.7;                // campaign only: share of a foe's `reward` a kill pays
const WEAK_MULT = 1.5, RESIST_MULT = 0.5;
// Calling the next wave while one is still on the field pays base + per enemy of the latest wave still queued or alive.
// The boss wave can't be called early. Each wave still pays its own clear bonus (20 + 5 x wave) when the field clears.
const CALL_EARLY_BASE = 5, CALL_EARLY_PER_ENEMY = 1;
// Wave pacing (F27): when the field is empty the rest of the wave walks on almost at once (emptyGap seconds apart),
// and with Auto-start on (Settings) the next wave starts autoDelay seconds after one is cleared. Wave 1 is always manual.
const PACING = { gap:0.6, swarmGap:0.25, emptyGap:0.15, autoDelay:4 };

// Warden powers: spells the player aims on the map (tap the button, then tap the map). Effects are data:
// root = seconds enemies stand still (bosses half), dmg = damage x the current wave's HP scale, dtype = damage type.
// Cooldowns run in game time and reset when a region starts; calling a wave early cuts POWER_EARLY_CUT s off each.
const POWERS = {
  entangle:    { name:'Entangle',     icon:'leaf', color:'#5fbf4a', r:60, cd:20, root:2.5,
                 blurb:'Vines root enemies in place for 2.5 s (bosses 1.25 s).' },
  flameStrike: { name:'Flame Strike', icon:'fire', color:'#ff7a2a', r:50, cd:60, dmg:120, dtype:'fire',
                 blurb:'A pillar of fire burns everything in the circle.' },
};
const POWER_EARLY_CUT = 5;

// Camp research: spend research points (stars + laurels + phase seals) on small permanent bonuses, kept in the
// profile (P.research, id -> rank). Each effect (`eff`) adds `per` x rank; no single effect passes RESEARCH_CAP.
// Effects are read with R(eff). Refunds are free, so trying a build costs nothing.
const RESEARCH = {
  drill:    { branch:'Training', icon:'anvil', name:'Drill Yard',        eff:'trainCost',  per:0.08, cost:[2,4,6], fmt:'pct-', blurb:'Training costs less' },
  barracks: { branch:'Training', icon:'tent', name:'Barracks',          eff:'placeCost',  per:0.05, cost:[2,4,6], fmt:'pct-', blurb:'Posting a hero costs less' },
  circle:   { branch:'Fusion',   icon:'rune', name:'Ritual Circle',     eff:'fuseCost',   per:0.08, cost:[2,4,6], fmt:'pct-', blurb:'Multiclassing costs less' },
  bond:     { branch:'Fusion',   icon:'rings', name:'Shared Oaths',      eff:'fuseRange',  per:0.08, cost:[2,4,6], fmt:'pct+', blurb:'Heroes can multiclass from farther apart during a wave' },
  focus:    { branch:'Powers',   icon:'hourglass', name:'Meditation',        eff:'powerCd',    per:0.08, cost:[2,4,6], fmt:'pct-', blurb:'Warden powers recharge faster' },
  fury:     { branch:'Powers',   icon:'sparkle', name:'Wild Magic Study',  eff:'powerPow',   per:0.08, cost:[2,4,6], fmt:'pct+', blurb:'Flame Strike hits harder; Entangle holds longer' },
  purse:    { branch:'Economy',  icon:'bag', name:'War Chest',         eff:'startGold',  per:0.08, cost:[2,4,6], fmt:'pct+', blurb:'More gold when a new campaign starts' },
  toll:     { branch:'Economy',  icon:'coin', name:'Road Tolls',        eff:'regionGold', per:0.08, cost:[2,4,6], fmt:'pct+', blurb:'More gold when you march to a new region' },
};
const RESEARCH_CAP = 0.25;   // the most any one effect can add (ranks x per stays under this)
const PHASE_SEAL = 5;        // research points for clearing every region of a phase

// Daily quest (F14): one seeded quest per local calendar day, the same for every player: region, faction, twist and
// every wave come from the date. Fresh party, not saved mid-run, never touches the campaign. Stars by lives kept
// (DAILY.stars, fractions of starting lives). The streak counts days with a cleared quest and survives one missed
// day (DAILY.grace). Streak rewards are cosmetic cloaks (DAILY.cloaks). Twists are data: goldMul, hpMul, speedMul,
// lives, oneSpecies (only one seeded species can be posted), noPowers.
const DAILY = {
  gold:300, waveOffset:3, grace:2, stars:[{f:0.9,stars:3},{f:0.5,stars:2},{f:0,stars:1}],
  cloaks:[{at:3, c:'#d9762a', title:'Dawnrunner'}, {at:7, c:'#2a3f8f', title:'Duskwarden'}],
  twists:{
    plain:   { name:'Clear skies',    blurb:'No twist today.' },
    swift:   { name:'Forced march',   blurb:'Enemies move 20% faster.', speedMul:1.2 },
    tough:   { name:'Iron rations',   blurb:'Enemies have 25% more HP; you start with 30% more gold.', hpMul:1.25, goldMul:1.3 },
    lean:    { name:'Lean purse',     blurb:'You start with 30% less gold.', goldMul:0.7 },
    kin:     { name:'Kinfolk only',   blurb:'Only one species answers the call today.', oneSpecies:true },
    silent:  { name:'Dead magic',     blurb:'Warden powers are sealed.', noPowers:true },
    fragile: { name:'Thin line',      blurb:'Only 10 lives.', lives:10 },
  },
};

// Expedition (F15): a roguelite side mode. A fresh party marches through EXPEDITION.legs regions drawn
// at random, waves on one flat curve (leg x 8 + wave), with gold carried leg to leg. After every cleared wave
// you draft 1 of 3 BOONS. Losing ends the run; the best number of waves cleared is kept in P.expedition. No effect on
// the campaign.
const EXPEDITION = { gold:250, legGold:100, legs:4, offer:3, legHp:2.2 };   // legHp: enemy HP x per leg on top of the curve (leg 4 = x10.6), since boons stack every wave
// Boons: mul / add on towerStats() fields (same vocabulary as ABILITIES), for every hero or only those with a class
// (cls) or species (sp). gold and lives pay out once. max = how many times one boon can be drafted.
const BOONS = {
  whetstone: { icon:'dagger', name:'Whetstones',       blurb:'All heroes deal +15% damage.',        mul:{dmg:1.15}, max:3 },
  drills:    { icon:'drum', name:'War Drums',        blurb:'All heroes attack 10% faster.',       mul:{rate:0.9}, max:3 },
  spyglass:  { icon:'spyglass', name:'Spyglasses',       blurb:'All heroes get +10% range.',          mul:{range:1.1}, max:2 },
  charm:     { icon:'clover', name:'Lucky Charms',     blurb:'All heroes get +8% crit chance.',      add:{crit:0.08}, max:3 },
  powder:    { icon:'boom', name:'Blasting Powder',  blurb:'Wizard splash +30%.',                  mul:{splash:1.3}, cls:'wizard', max:2 },
  rime:      { icon:'crystal', name:'Rime Totems',      blurb:'Druid slows are 20% stronger.',        mul:{slow:0.8}, cls:'druid', max:2 },
  arc:       { icon:'storm', name:'Lodestones',       blurb:'Sorcerer lightning jumps to 1 more foe.', add:{chain:1}, cls:'sorcerer', max:2 },
  hymn:      { icon:'notes', name:'Battle Hymns',     blurb:'Cleric auras +10% damage, +20% radius.', add:{auraDmg:0.1}, mul:{auraR:1.2}, cls:'cleric', max:2 },
  oath:      { icon:'shield', name:'Sworn Blades',     blurb:'Fighters deal +30% damage.',           mul:{dmg:1.3}, cls:'fighter', max:2 },
  stonecut:  { icon:'pick', name:'Stonecutters',     blurb:'Dwarves ignore 4 more armor.',         add:{pierce:4}, sp:'dwarf', max:2 },
  fletch:    { icon:'bow', name:'Elven Fletching',  blurb:'Elves deal +25% damage.',              mul:{dmg:1.25}, sp:'elf', max:2 },
  plunder:   { icon:'bag', name:'Plunder',          blurb:'+120 gold now.',                       gold:120, max:9 },
  rally:     { icon:'heart', name:'Rally the Line',   blurb:'+5 lives now.',                        lives:5, max:9 },
};

// Region ratings. Clearing a region scores stars by lives left (of 20); best per region per phase is kept forever.
// After a clear you can take the Heroic challenge: the same region with your current party, fewer lives and
// tougher enemies, for a laurel. Losing it costs nothing: you return to the cleared state.
// Guided first region (Phase 1, region 1, first time only). Each step shows a short prompt and points at a spot
// on the map (map), a power button (power: index) or a panel button (el: element id). It completes on its game
// event (done); `ready` gates when it appears; `skip` completes it silently (e.g. the player already did it).
const TUTORIAL = [
  { text:'Tap a hero card, then beside the road.', point:{map:[240,180], el:'build'}, done:'place', skip:()=>S.towers.length>0 },
  { text:'Tap Start wave when you are ready.',   point:{el:'bWave'},    done:'wave',  skip:()=>S.wave>0 },
  { text:'Select a hero, then tap Train.',        point:{el:'bUp'},      done:'level', ready:()=>S.wave>=1 && !S.waveActive,
    skip:()=>S.towers.some(t=>t.level>1) },
  { text:'At Lv3 a hero picks a class. Keep training!', point:{el:'bUp'}, done:'classPick', skip:()=>S.towers.some(t=>t.cls.length) },
  { text:'Mid-wave, tap {leaf} then tap the road.',   point:{power:0},       done:'power', ready:()=>S.waveActive && S.wave>=2 },
  { text:`At Lv${MERGE_RULES[2].level}, drag one class onto another to Multiclass.`, point:{el:'bFuse'}, done:'fuse',
    ready:()=>mergeReady(), skip:()=>S.wave>=7 },
];
// The new campaign teaches placing in the drill, so its first map only shows what is left: the player's own powers, the round buttons
// in the corner. One step per wave, in the same strip. `k` = the power; `aim` = the words once its button is tapped. Progress is P.tips.powers.
const POWER_STEPS = [
  { k:'entangle',    wave:1, text:'Your own power: tap {leaf} to root foes', aim:'Now tap the foes on the road' },
  { k:'flameStrike', wave:2, text:'Your own power: tap {fire} to burn foes', aim:'Now tap the foes on the road' },
];
const POWER_LEARNT = 'Heroes use their skills by themselves. {leaf}{fire} wait for you.';
// Just-in-time tips (F33): each shows once per profile (P.tips), in the tutorial strip, the first time its event fires
// and `when` holds. Campaign only; a tip waits while a tutorial step is showing. Tap the strip to dismiss; it fades after TIP_SECS.
const TIPS = {
  move:   { on:'clear',      when:()=>S.towers.length>0 && S.state==='play', text:'{move} Between waves, drag a hero to move it.' },
  cap:    { on:'level',      when:d=>d.t && d.t.level>=levelCap(d.t) && levelCap(d.t)<MAX_LEVEL, text:'{sigil} Level cap. Tap Ascend to see what the next rank needs.' },
  rankup: { on:'clear',      when:()=>S.towers.some(ascReady), text:'{sigil} A hero can Ascend: tap the mark beside them.' },
  insight:{ on:'clear',      when:()=>S.towers.some(potReady), text:'{orb} Insight! A hero can step on a path: Sheet, then Growth.' },
  camp:   { on:'camp',       text:'{camp} Stars buy camp upgrades for good. Refunds are always free.' },
  fog:    { on:'wave',       when:()=>!!hz().fog?.length, text:'{eye} Fog hides foes. Only heroes who see invisible can hit them there.' },
  merge:  { on:'level',      when:()=>!G.side && !yearOn() && !Object.keys(P.codex).length && mergeReady(), text:'{rings} Two heroes can Multiclass: drag one onto the other.' },
  skill:  { on:'skillReady', when:d=>!d.t || !isAuto(d.t), text:'{star} A skill is ready: tap the bubble over the hero.' },
  auto:   { on:'skill',      when:d=>d.auto, text:'{star} Heroes use their skills by themselves. To choose the moment, open a Sheet.' },
  down:   { on:'heroDown',   text:'{heart} A hero fell! They stand up in a few seconds. Clerics heal.' },
  rune:   { on:'clear',      when:()=>S.regionIdx>0 && runesOpen() && !S.runes.length && !S.stand && partyFull() && S.gold>=fortCost('rune'), text:'{runestone} A Rune Stone copies the hero beside it. Build one.' },
  battle: { on:'clear',      when:()=>S.wave>=2, text:'{flag} Tap the party flag up top to see what each hero did.' },
  heroic: { on:'regionClear',when:()=>!S.heroic && !G.side, text:'{swords} Cleared! Try Heroic: 5 lives, tougher foes, a laurel.' },
};
const TIP_SECS = 9;
// Phase mutators (F26): from Phase 2 on, the player picks one extra rule for the whole phase right after the faction.
// Each pays more gold (kills and wave clears, x(1+gold)). Effects: hpMul, speedMul, rangeMul (heroes), regen (share of
// max HP healed per second), twinBoss (boss waves bring a second boss). Campaign only. Read with mut().
const MUTATORS = {
  hardy:     { name:'Hardy foes', color:'#7d8798', foe:'tank',     icon:'shield',  blurb:'Foes have 20% more HP.',                  hpMul:1.2,     gold:0.15 },
  march:     { name:'Forced march', color:'#c98a3a', foe:'scout',   icon:'compass', blurb:'Foes move 12% faster.',                   speedMul:1.12, gold:0.15 },
  nightfall: { name:'Nightfall', color:'#3a3f7a', foe:'grunt',      icon:'eye',     blurb:'Heroes see 10% less far.',                rangeMul:0.9,  gold:0.15 },
  regen:     { name:'Regeneration', color:'#4f8a45', foe:'swarm',   icon:'leaf',    blurb:'Foes heal 1.5% of their HP each second.', regen:0.015,   gold:0.2 },
  twin:      { name:'Twin warlords', color:'#a03a2a', foe:'boss',  icon:'swords',  blurb:'Boss waves bring a second boss.',         twinBoss:true, gold:0.2 },
};
const mut = () => (!G.side && G.phase>=(G.tale==='year'?4:2) && MUTATORS[G.mutator]) || {};
const TUT_BAR = { y0:6, h:30 };   // prompt strip at the top of the screen; its ✕ skips the tutorial. Both grow with view.k
const tutY = () => view.top+TUT_BAR.y0*view.k, tutH = () => TUT_BAR.h*view.k;

// Battle stats: what each hero contributed, one column per entry. credit(hero, key, n) in sim.js does the counting, and a
// column shows only once somebody has a number in it, so a new stat (healing, damage taken) is one entry here plus its
// credit() calls. fmt: 'secs' for seconds, else a plain number. grp:1 =
// defence: with more than four columns in play (all a phone fits) the table splits into offence and defence.
const BATTLE_STATS = {
  dmg:   { name:'Damage',  icon:'swords', color:'#e8603c', blurb:'HP and shields taken off foes' },
  taken: { name:'Taken',   icon:'shield', color:'#8fa3c8', blurb:'damage taken from foes', grp:1 },
  heal:  { name:'Healing', icon:'cross',  color:'#7cc968', blurb:'HP given back to heroes', grp:1 },
  hold:  { name:'Control', icon:'snow',   color:'#5ab8e8', blurb:'time foes lost to slows', fmt:'secs' },
  aid:   { name:'Support', icon:'sun',    color:'#f0c040', blurb:'damage added to allies by auras, rallies and marks' },
  lives: { name:'Lives',   icon:'heart',  color:'#e0607a', blurb:'lives restored', grp:1 },
};
// After-action report (F29): what got through, the heroes who carried the wave, and one counter for the biggest cause
// (weighted by lives lost). {powers} = the icons of the player's own powers, which differ in Book Two (answer()). Causes: an enemy trait, 'fog' (slipped through fog unseen), 'boss', 'tank' or 'rush'.
const AAR_TIPS = {
  fog:       'Foes in the fog can only be targeted by heroes that see invisible foes: post an Elf, or a hero in a Cleric aura, beside the fog.',
  flying:    'Flyers ignore the road and fly straight to the exit. Post heroes along that line; Elves hit flyers 50% harder.',
  invisible: 'Invisible foes can only be targeted by Elves, Clerics, heroes in a Cleric aura and True Sight.',
  shield:    'Shields soak damage first. Sorcerer lightning and Dwarves break them twice as fast.',
  raider:    'Raiders shoot heroes. Post a Fighter in front, a Cleric beside the party, or set a hero to target Raiders.',
  keg:       'Keg throwers aim at heroes who stand close together. Spread them out between waves.',
  healer:    'Healers keep the pack alive. Set a hero to target Strong, or splash the pack with a Wizard.',
  split:     'Splitters burst into swarms when they fall. Wizard splash and a Spike Pit clean up the pieces.',
  outrider:  'An outrider costs 3 lives. Slow it with frost, hold it with a Barricade, and keep your powers {powers} ready.',
  boss:      'The boss costs 5 lives. Save your powers {powers} for it; a Barricade holds it in range.',
  tank:      'Tanks wear armour. Dwarves ignore some of it; Flame Strike and Spike Pits ignore all of it.',
  rush:      'Too many slipped past. Caltrops and Druid frost slow the road, a Barricade holds it, and Entangle roots a pack.',
};
// Threat preview (F30): the next-wave strip names the wave's main threat and a short counter, in plain words. Causes as
// in AAR_TIPS; threatOf(queue) picks one (boss, then the most common trait, then a heavy tank or swarm share).
const THREAT_COUNTER = {
  boss:      'save your {powers} for it',
  outrider:  'slow it, hold it, worth 3 lives',
  keg:       'don\'t stand close together',
  flying:    'Elves on the flight line',
  invisible: 'Elves, Clerics or True Sight see them',
  shield:    'Sorcerers and Dwarves break shields',
  raider:    'Fighters up front, a Cleric to heal',
  healer:    'target Strong or splash the pack',
  split:     'Wizard splash and Spike Pits',
  tank:      'Dwarves pierce armour',
  rush:      'Caltrops, frost and splash',
};
const THREAT_NAME = { boss:'the boss', outrider:'outrider', keg:'keg throwers', flying:'flyers', invisible:'invisible foes', shield:'shields', raider:'raiders', healer:'healers', split:'splitters', tank:'armoured tanks', rush:'a swarm' };
const THREAT_ICON = { boss:'skull', rush:'burst', tank:'anvil' };   // the trait's own icon otherwise
function threatOf(q){
  if(!q || !q.length) return null;
  if(q.some(x=>x.role==='boss')) return {k:'boss', n:1};
  if(q.some(x=>x.traits?.includes('outrider'))) return {k:'outrider', n:1};
  const kegs=q.filter(x=>x.traits?.includes('keg')).length; if(kegs && !P.seen.keg) return {k:'keg', n:kegs};   // news before you meet them, one of many after
  const news=newsIn(q)[0]; if(news && THREAT_COUNTER[news]) return {k:news, n:q.filter(x=>x.traits?.includes(news)).length};   // what this run has not met yet goes before what is most common
  const tc={}; for(const {traits} of q) for(const k of traits||[]) if(THREAT_COUNTER[k]) tc[k]=(tc[k]||0)+1;
  const top=Object.entries(tc).sort((a,b)=>b[1]-a[1])[0];
  if(top && top[1]>=2) return {k:top[0], n:top[1]};
  const tanks=q.filter(x=>x.role==='tank').length, swarm=q.filter(x=>x.role==='swarm').length;
  if(tanks>=q.length/3) return {k:'tank', n:tanks};
  if(swarm>=q.length/3) return {k:'rush', n:swarm};
  return top ? {k:top[0], n:top[1]} : null;
}
const STAR_RULES = [ {lives:18, stars:3}, {lives:10, stars:2}, {lives:1, stars:1} ];
const HEROIC = { lives:5, hpMult:1.3 };
const POWER_BTN_R = 22, powerR = () => POWER_BTN_R*view.k, powerSlot = i => [view.left+(34+i*56)*view.k, view.bot-34*view.k];   // in the corner of the screen, partly beside the map

// Who a hero shoots among enemies in range. score(enemy, hero): the highest score is the target. Order = cycle order.
const TARGETING = {
  first:  { name:'First',  blurb:'closest to the exit', score:(e)=>e.d/e.len },
  last:   { name:'Last',   blurb:'furthest back',       score:(e)=>-e.d/e.len },
  strong: { name:'Strong', blurb:'most HP left',        score:(e)=>(e.hp+(e.shield||0))*1e4+e.d/e.len },
  raider: { name:'Raiders',blurb:'foes that attack heroes', score:(e)=>(hasTrait(e,'raider')||e.role==='boss'?10:0)+e.d/e.len },
  close:  { name:'Close',  blurb:'nearest to the hero',     score:(e,t)=>-dist(e.x,e.y,t.x,t.y) },
};
// Party size (F23): heroes on the field at once. The campaign starts at `base` and adds 1 every `every` regions cleared
// (counting every phase), up to `max`; side modes allow `side`. Multiclassing frees a slot, so a full party grows by
// merging. Heroes carried over above the cap stay; you just can't post more until the party is under it.
const PARTY = { base:4, every:2, max:8, side:6 };
// Fortifications (F21): traps and barricades bought with gold and placed ON the road. They last one region and are
// the gold sink for a party that has trained everything it can. Cost x fortScale() (grows each region); damage and
// barricade HP x the wave's enemy HP scale, so a trap is worth the same at every point of the campaign. Flyers pass over
// all of them. At most FORT_MAX on the road at once.
//   spikes:    the first `uses` foes to cross take dmg (ignores armour), once each
//   caltrops:  foes inside r are slowed to `slow` x speed for the whole region
//   barricade: foes stop at it and chew `chew` HP/s each (bosses x`bossChew`) until it breaks; it holds them for splash
const FORTS = {
  spikes:    { name:'Spike Pit', icon:'dagger', cost:40, r:20, dmg:45, uses:8,  blurb:'Wounds the first 8 foes to cross.' },
  caltrops:  { name:'Caltrops',  icon:'burst',  cost:60, r:34, slow:0.6,         blurb:'Slows foes on this stretch by 40% all region.' },
  barricade: { name:'Barricade', icon:'shield', cost:80, r:16, hp:260, chew:14, bossChew:6, blurb:'Holds foes in place until they break it.' },
  rune:      { name:'Rune Stone', icon:'runestone', cost:40, grow:.25, beside:true, blurb:'Copies the magic of the nearest hero.' },   // stands beside the road, see RUNE
};
const FORT_MAX = 6;
// How a map of the three books begins (js/muster.js): the four heroes are there already. gold = at the start of a book, instead of START_GOLD, because nobody has to be bought;
// near / apart / sees = the ground they take: at most this far from the road, never this close to another (more than TRAITS.keg.r), judged by this share of their range.
// runes = the map (from 0) on which the Rune Stones, found at the fire before it, can be built for the first time. The first one there is free.
const MUSTER = { gold:60, near:62, apart:92, sees:.8, runes:2 };
// Rune stones (js/runes.js): bought with the Forts button, at most `max`, on open ground `near` px from the middle of the road and `gap` apart, for one region. A stone
// wakes to the nearest hero within `link`, one hero per stone, so a crowd gains nothing by sharing one. It works the stretch of road beside it (radius r) once every
// `every` s with that hero's class: their own first, or any other they know (a tap between waves turns it). Damage = the hero's DPS x `share` x `known` (by how many classes
// the hero has: a stone grows with what its hero learns)
// x `party` (by how many heroes are posted, so that one strong hero with a stone can't hold a map alone). It never makes a hero stronger: that would bring bunching back.
const RUNE = { max:3, near:[28,64], gap:90, link:130, r:62, every:1, known:[0,1,3,7,10,12], party:[0,.05,.4,.7,1],
  share:{ fighter:.5, wizard:.16, druid:.06, sorcerer:.2, cleric:.08 }, stun:.5, slow:.6, leaps:3, mark:.15,
  does:{ fighter:'strikes', wizard:'burns', druid:'slows', sorcerer:'leaps from foe to foe', cleric:'marks foes to take more damage' } };
const UNLOCKS = { 3:'class', 5:'ability', 6:'ability', 12:'ability' };   // level reached -> what the player picks
// In the Thousandth Year a party meets something new on almost every map: with 5, 6 and 12, eight of a book's twelve picks fell on its first two maps
// and then nothing for two. Read either table through unlocks().
const YEAR_UNLOCKS = { 5:'ability', 8:'ability', 11:'ability', 14:'ability', 17:'ability' };

// Towers are species. Base stats, one passive trait, and a gift that decides how the species is played:
//   gift    fields added to towerStats() from Lv1 (see GIFT below); hidden = foes strike other heroes first
//   kin     the weaker gift a merged hero gets from a companion of this species (t.kin lists those species)
//   twist   what every class skill does as well when this species uses it (skillTwist()): cheer, mark, stun or keep; the lead's, in a merge
//   routes  the hero's Potential board: two routes only this species has, then two shared ones
const SPECIES = {
  human:    { name:'Human',    cost:50, hp:100, range:105, rate:0.5,  dmg:11, color:'#d9c7a3', upDiscount:0.2,
    gift:{rally:0.08}, routes:['banner','trades','might','swift'], trait:'Rallies allies: nearby heroes attack 8% faster. Training costs 20% less.',
    kin:{ add:{rally:0.04}, blurb:'nearby heroes attack 4% faster' },
    twist:{ name:'Battle cry', icon:'flag', cheer:0.25, dur:4, blurb:'Using a skill makes nearby heroes attack 25% faster for 4 s.' } },
  elf:      { name:'Elf',      cost:60, hp:80, range:128, rate:0.35, dmg:7,  color:'#8fd18a', sees:true, traitMul:{flying:1.5},
    gift:{far:0.25}, routes:['deadeye','starlight','reach','fortune'], trait:'Strikes from afar: up to +25% damage at the edge of its range. Sees invisible foes, +50% vs. flyers.',
    kin:{ add:{far:0.12}, blurb:'up to +12% damage at the edge of range' },
    twist:{ name:'Starfall', icon:'sparkle', mark:0.15, blurb:'Using a skill lights up every foe in range: they take 15% more damage for 3 s.' } },
  dwarf:    { name:'Dwarf',    cost:70, hp:140, range:85,  rate:0.9,  dmg:20, color:'#c48b5a', pierce:4, traitMul:{shield:2},
    gift:{stun:0.5}, routes:['hammer','stonewall','might','reach'], trait:'Staggers foes: every 4th blow stops its target for 0.5 s. Ignores 4 armor, smashes shields (x2).',
    kin:{ add:{stun:0.2}, blurb:'every 4th blow staggers for 0.2 s' },
    twist:{ name:'Tremor', icon:'stun', r:90, stun:0.6, blurb:'Using a skill shakes the ground: foes within 90 stop for 0.6 s.' } },
  halfling: { name:'Halfling', cost:45, hp:90, range:95,  rate:0.3,  dmg:6.5, color:'#e8b86b', crit:0.2, hidden:true,
    gift:{again:0.5, big:0.5}, routes:['lucky','cheap','fortune','swift'], trait:'Giant slayer: +50% damage to tanks, bosses and outriders. 20% crit, and half its crits strike again. Foes attack others first.',
    kin:{ add:{crit:0.05, again:0.25}, blurb:'+5% crit; a quarter of crits strike again' },
    twist:{ name:'Light fingers', icon:'clover', keep:0.25, blurb:'Using a skill leaves a quarter of its charge for the next one.' } },
};
// Goblins are not on any card: one joins as a guest of the story (YEAR_GUESTS in year-books.js), so they stay out of Object.keys(SPECIES).
Object.defineProperty(SPECIES,'goblin',{ enumerable:false, value:{ name:'Goblin', cost:50, hp:95, range:105, rate:0.45, dmg:9.5, color:'#c8794f',
    gift:{mark:0.08}, routes:['might','swift','reach','fortune'], trait:'Finds the weak spot: foes it hits take 8% more damage from everyone for 3 s.',
    kin:{ add:{mark:0.04}, blurb:'foes it hits take 4% more damage from everyone' },
    twist:{ name:'Give it back', icon:'sun', keep:0.25, blurb:'Using a skill leaves a quarter of its charge for the next one.' } } });
// Species gifts and what their routes and abilities add, all plain towerStats() fields in the add / mul vocabulary:
//   rally     heroes within rallyR attack this much faster (the best one counts, like a Cleric aura); rallyDmg = and hit harder
//   study     extra skill charge per attack; encore = charge nearby heroes gain when this one uses a skill
//   far       extra damage at the edge of range, falling to none at `near` of it; opener = extra damage to an unhurt foe
//   mark      foes it hits take this much more damage from everyone for `markFor` s; lit = and everyone can see them
//   stun      every `blows`th attack stops its target this many seconds (bosses x `boss`, then `rest` s of immunity); quake = its radius
//   thorns    share of its own hit dealt back to a foe that strikes it; ward = share of damage it shrugs off; draws = draws fire
//   again     chance that a crit strikes again at once; critX = added to the x2 of a crit
//   big       extra damage to big foes: tanks, bosses and outriders (isBig())
//   exploit   extra damage to slowed, rooted or staggered foes; finish = foes (not bosses) left under this share of HP fall
const GIFT = { rallyR:90, near:0.4, markFor:3, blows:4, boss:0.4, rest:1.5, againMax:0.5 };

// Picked at Lv3. Each class brings a damage type and an effect.
const CLASSES = {
  fighter:  { name:'Fighter',  dtype:'physical', pick:'Strikes fast and draws fire',  hpMul:1.5, color:'#e05a5a', rateMul:0.7,               guard:true, blurb:'Strikes 30% faster. 50% more HP; foes attack Fighters first.' },
  wizard:   { name:'Wizard',   dtype:'fire', pick:'Slow fire bolts that splash',      hpMul:0.9, color:'#ff9f40', rateMul:1.6, dmgMul:1.9, splash:55, blurb:'Slow fire bolts that splash.' },
  druid:    { name:'Druid',    dtype:'cold', pick:'Frost slows foes by half',      hpMul:1.1, color:'#5ad1ff', slow:0.5,                  blurb:'Frost slows enemies by 50%.' },
  sorcerer: { name:'Sorcerer', dtype:'lightning', pick:'Lightning jumps to 3 more foes', hpMul:0.9, color:'#c77dff', rateMul:1.4, dmgMul:1.2, chain:3, blurb:'Lightning jumps to 3 more enemies.' },
  cleric:   { name:'Cleric',   dtype:'radiant', pick:'Makes allies stronger and heals',   hpMul:1.1, color:'#ffe066', aura:{r:80, dmg:0.15},     blurb:'Radiant. Heroes within 80 deal +15% damage and heal.' },
};

// Damage types: an icon beside every colour so nothing depends on colour alone (sheet, class pick, wave preview, map badges).
const DTYPES = {
  physical:  { icon:'swords', color:'#d9c7a3' },
  fire:      { icon:'fire', color:'#ff9f40' },
  cold:      { icon:'snow', color:'#5ad1ff' },
  lightning: { icon:'bolt', color:'#c77dff' },
  radiant:   { icon:'sun', color:'#ffe066' },
};
const dtText = k => `${DTYPES[k]?ic(DTYPES[k].icon):''} ${k}`;   // HTML

// Class skills: every attack charges each of the hero's classes by 1. At `need`, a bubble pops over the hero;
// tap it to fire. Multiclass heroes have one skill per class. Effects are in useSkill() keyed by class id.
const SKILLS = {
  fighter:  { name:'Action Surge',    icon:'swords', need:30, dur:4, rateMul:0.5,     blurb:'Attacks twice as fast for 4 s.' },
  wizard:   { name:'Fireball',        icon:'comet', need:12, r:70, dmgMul:4,         blurb:'A fireball for 4x damage around its best target in range.' },
  druid:    { name:'Ice Storm',       icon:'snow', need:18, r:55, dur:5, slow:0.3, tick:0.5, dmgMul:0.6, blurb:'A storm on the road slows enemies by 70% and chills them for 5 s.' },
  sorcerer: { name:'Chain Lightning', icon:'bolt', need:16, targets:8, dmgMul:2,    blurb:'Lightning strikes up to 8 enemies in range for 2x damage.' },
  cleric:   { name:'Mass Cure',       icon:'cross', need:40, lives:2,                heal:0.5, blurb:'Restores 2 lives and heals every hero by half. Fallen heroes stand up.' },
};
// Heroes use their own skills (the default; `autoSkills` in the settings, `t.auto` on one hero). They hold a charged skill for a moment worth it:
// `crowd` foes it would reach, a big one (isBig), or (Mass Cure) `lives` lost, a hero down, or somebody missing `hurt` of their health.
// After `wait` seconds in which it could have been used, they use it anyway.
const AUTO_SKILL = { crowd:3, lives:2, hurt:0.4, wait:3 };
const HERO_BADGE = { dx:-27, dy:-6, gap:23, r:10 };   // 'ready to ascend' and 'can multiclass' marks beside a hero
const DRAG = { slop:8, lift:26, snap:40, merge:32 };   // dragging heroes: px before a press is a drag, px a hero floats above a finger, world units it snaps to legal ground / reaches a merge partner
const SKILL_BUBBLE = { dy:-54, gap:26, r:12 };   // where skill bubbles sit over a hero, and their tap size

// Keys are class ids sorted alphabetically and joined with '+'.
const MULTICLASS_NAMES = {
  'cleric+fighter':'Paladin',  'druid+fighter':'Ranger',     'fighter+sorcerer':'Spellblade', 'fighter+wizard':'Battlemage',
  'cleric+druid':'Oracle',     'cleric+sorcerer':'Zealot',   'cleric+wizard':'Theurge',
  'druid+sorcerer':'Stormcaller', 'druid+wizard':'Hexwarden', 'sorcerer+wizard':'Arcanist',
};
const MULTI_3 = 'Champion', MULTI_4 = 'Legend';
// Multiclass perks (F24): each pair has one passive on top of the synergy bonus, in the ability vocabulary (mul / add on
// towerStats fields, plus traitMul and sees). A hero keeps the perk of the first pair it formed (t.perk, see perkOf);
// Champions and Legends keep that one, so growing further never trades it away.
const MULTICLASS_PERKS = {
  'cleric+fighter':   { name:'Sacred Oath',   blurb:'Aura radius +50%.',                         mul:{auraR:1.5} },
  'druid+fighter':    { name:'Hunter\'s Mark', blurb:'x1.5 damage vs. flyers; +10% range.',       traitMul:{flying:1.5}, mul:{range:1.1} },
  'fighter+sorcerer': { name:'Arc Strike',    blurb:'Chains to 1 more enemy; +10% crit.',        add:{chain:1, crit:0.1} },
  'fighter+wizard':   { name:'Arcane Blade',  blurb:'Splash +30%; attacks 10% faster.',          mul:{splash:1.3, rate:0.9} },
  'cleric+druid':     { name:'Second Sight',  blurb:'Sees invisible foes; slows 10% harder.',    sees:true, mul:{slow:0.9} },
  'cleric+sorcerer':  { name:'Smite',         blurb:'x1.6 damage vs. healers; chains to 1 more.', traitMul:{healer:1.6}, add:{chain:1} },
  'cleric+wizard':    { name:'Holy Fire',     blurb:'Aura +5% damage; splash +20%.',             add:{auraDmg:0.05}, mul:{splash:1.2} },
  'druid+sorcerer':   { name:'Thunderhead',   blurb:'Chains to 2 more enemies.',                 add:{chain:2} },
  'druid+wizard':     { name:'Sundering Hex', blurb:'x1.5 damage vs. shields; slows 10% harder.', traitMul:{shield:1.5}, mul:{slow:0.9} },
  'sorcerer+wizard':  { name:'Overload',      blurb:'+20% damage.',                              mul:{dmg:1.2} },
};
// What the Multiclass card shows as gained, most telling first: v(stats) is compared with the hero who leads, say() is the big figure, `name` the
// words under it. pct = say the change in percent. Rows that stay the same are left out, and at most MERGE_GAINS_MAX show.
const MERGE_GAINS_MAX = 6, MERGE_GAINS = [
  { icon:'snow',    name:'slower foes',      v:st=>st.slow?Math.round((1-st.slow)*100):0, say:n=>`${n}%` },
  { icon:'bolt',    name:'jumps per bolt',   v:st=>st.chain||0,                    say:n=>n },
  { icon:'burst',   name:'splash size',      v:st=>Math.round(st.splash||0),       say:n=>n },
  { icon:'sun',     name:'stronger allies',  v:st=>Math.round((st.auraDmg||0)*100), say:n=>`+${n}%` },
  { icon:'flag',    name:'faster allies',    v:st=>Math.round((st.rally||0)*100),  say:n=>`+${n}%` },
  { icon:'eye',     name:'invisible foes',   v:st=>st.sees?1:0,                    say:()=>'Sees' },
  { icon:'stun',    name:'stagger',          v:st=>+(st.stun||0).toFixed(2),       say:n=>`${n} s` },
  { icon:'bow',     name:'from afar',        v:st=>Math.round((st.far||0)*100),    say:n=>`+${n}%` },
  { icon:'sparkle', name:'critical hits',    v:st=>Math.round((st.crit||0)*100),   say:n=>`${n}%` },
  { icon:'clover',  name:'crits hit twice',  v:st=>st.crit?Math.round((st.again||0)*100):0, say:n=>`${n}%` },
  { icon:'dagger',  name:'armor ignored',    v:st=>st.pierce||0,                   say:n=>n },
  { icon:'target',  name:'range',            v:st=>st.range,                       pct:true },
  { icon:'heart',   name:'health',           v:st=>st.hp,                          pct:true },
];
const perkOf = t => t.cls.length<2 ? null : MULTICLASS_PERKS[t.perk] ? t.perk : t.cls.slice(0,2).join('+');   // old saves: first two classes

// The tavern codex: one page per multiclass name. Discovering one (first multiclass of that kind, ever) pays
// CODEX_REWARD gold and reveals its page. Keys: the MULTICLASS_NAMES key, or 'champion' (3 classes) / 'legend' (4+).
const CODEX_REWARD = 25;
// Merge scene: seconds for the two heroes to walk in, circle each other (first find of a multiclass / one you know)
// and lift the reveal. Tiers by class count: kicker line, number of light rays, confetti.
// fare: the farewell before the light takes over (FAREWELLS in together.js), base + perChar * its length seconds for each line, at least min.
const MERGE = { fare:{ base:0.7, perChar:0.03, min:1.6 }, gather:0.45, spin:1.5, spinKnown:0.7, turns:2.25, count:0.8, tapAfter:0.6,
  tiers:{ 2:{ kicker:'Multiclass', rays:14, confetti:0 }, 3:{ kicker:'Three classes in one', rays:20, confetti:60 }, 4:{ kicker:'A legend is born', rays:28, confetti:110 } } };
// Ascension scene (same stage as the merge scene): the hero's sigils fly in one every `per` seconds, then `charge` seconds
// of build-up, so higher ranks take longer. rays / confetti of the reveal are indexed by the new rank.
// Class callings: a hero's first class plays on the same stage as an ascension, this many lights flying in.
const CALLING = { lights:3, rays:14, confetti:0 };
const ASCEND = { gather:0.4, per:0.26, fly:0.34, charge:0.75, rays:[0,12,16,22,30], confetti:[0,0,0,50,130] };
const ascPer = rank => Math.min(ASCEND.per, 1.04/rank.sigils);   // seconds between sigils: a big price flies in faster, not longer
// The power that fills the air round a hero in the scenes, by class (AURAS in heroes.js). A POTENTIAL route may name an `aura` as well.
const CLASS_AURA = { fighter:'steel', wizard:'embers', druid:'snow', sorcerer:'bolts', cleric:'motes' };
// Story lines for arrival scenes: 'faction:phase:region' (region from 0), or 'faction:region' for every phase. Each is a list of
// { who:'boss' | 'hero' | 'narrator', text }. A hero line is spoken by the party's highest hero, or by the first of species `sp`.
// Text may use [hero], [region] and [boss]. The first line comes with the boss, each tap turns to the next. A map with no
// entry gets the boss's `cry` (FACTIONS). Example: 'undead:0':[ {who:'boss', text:'...'}, {who:'hero', text:'...'} ]
const STORY = {};
const CODEX_LORE = {
  'cleric+fighter':'Steel and sunlight. The line holds wherever a paladin stands.',
  'druid+fighter':'Blade and bramble. Frost-tipped arrows for anything that runs.',
  'fighter+sorcerer':'A sword that crackles. Strike once, and lightning finishes the thought.',
  'fighter+wizard':'Fire at arm\'s length, steel up close.',
  'cleric+druid':'Reads the storm before it breaks, and blesses those who weather it.',
  'cleric+sorcerer':'Radiance that leaps from foe to foe.',
  'cleric+wizard':'Holy fire, carefully aimed.',
  'druid+sorcerer':'Ice and lightning: the mountain\'s temper.',
  'druid+wizard':'Frost to slow them, flame to finish them.',
  'sorcerer+wizard':'Two schools of magic, and no patience for either.',
  champion:'Three paths walked as one. Bards argue over which came first.',
  legend:'Four trades or more. The songs are already being written.',
};
const codexKey = cls => cls.length===2 ? cls.join('+') : cls.length===3 ? 'champion' : cls.length>3 ? 'legend' : null;

// Picked at Lv5, Lv6 and Lv12. Every ability belongs to one class (cls) or one species (sp), three each, and nobody else is
// offered it (abilityOffer() deals the cards). mul multiplies an existing stat, add adds to it; pictures are in ABILITY_ART.
// Blurbs go on the cards: one short line, 38 characters at most.
// shown = on every pick of a hero who can still learn it: without True Sight a party may have nobody to hit invisible foes with.
const ABILITY_CARDS = 4;   // most cards on one pick
const ABILITIES = {
  extraAttack: { name:'Extra Attack',      cls:'fighter',  blurb:'Attacks 25% faster',              mul:{rate:0.75} },
  greatWeapon: { name:'Great Weapon',      cls:'fighter',  blurb:'+40% damage, 10% slower',         mul:{dmg:1.4, rate:1.1} },
  toughness:   { name:'Toughness',         cls:'fighter',  blurb:'+40% HP',                         mul:{hp:1.4} },
  fireball:    { name:'Fireball',          cls:'wizard',   blurb:'Splash reaches 50% wider',        mul:{splash:1.5} },
  evocation:   { name:'Evocation',         cls:'wizard',   blurb:'+30% damage',                     mul:{dmg:1.3} },
  keenEye:     { name:'True Sight',        cls:'wizard',   blurb:'+10% crit, sees invisible foes',  add:{crit:0.1}, sees:true, shown:true },
  deepFreeze:  { name:'Deep Freeze',       cls:'druid',    blurb:'Slows 70% instead of 50%',        mul:{slow:0.6} },
  iceStorm:    { name:'Ice Storm',         cls:'druid',    blurb:'Every shot splashes',             add:{splash:35} },
  entangle:    { name:'Entangle',          cls:'druid',    blurb:'Every 4th hit holds a foe still', add:{stun:0.35} },
  twinned:     { name:'Twinned Spell',     cls:'sorcerer', blurb:'Jumps to 2 more foes',            add:{chain:2} },
  overchannel: { name:'Overchannel',       cls:'sorcerer', blurb:'+35% damage',                     mul:{dmg:1.35} },
  quickened:   { name:'Quickened Spell',   cls:'sorcerer', blurb:'Attacks 20% faster',              mul:{rate:0.8} },
  bless:       { name:'Bless',             cls:'cleric',   blurb:'Aura +10% damage, 30% wider',     add:{auraDmg:0.1}, mul:{auraR:1.3} },
  guidingBolt: { name:'Guiding Bolt',      cls:'cleric',   blurb:'+50% damage',                     mul:{dmg:1.5} },
  shieldFaith: { name:'Shield of Faith',   cls:'cleric',   blurb:'Takes 35% less damage',           add:{ward:0.35} },
  warCry:      { name:'War Cry',           sp:'human',     blurb:'Rally +6% speed, 25% wider',      add:{rally:0.06}, mul:{rallyR:1.25} },
  quickStudy:  { name:'Quick Study',       sp:'human',     blurb:'Skills charge 35% faster',        add:{study:0.35} },
  sharpshooter:{ name:'Sharpshooter',      sp:'human',     blurb:'+25% range',                      mul:{range:1.25} },
  longShot:    { name:'Long Shot',         sp:'elf',       blurb:'+10% range, +15% far damage',     add:{far:0.15}, mul:{range:1.1} },
  starArrow:   { name:'Star Arrows',       sp:'elf',       blurb:'Foes hit take 6% more from all',  add:{mark:0.06} },
  ambush:      { name:'Ambush',            sp:'elf',       blurb:'+50% damage to unhurt foes',      add:{opener:0.5} },
  earthshaker: { name:'Earthshaker',       sp:'dwarf',     blurb:'Stagger hits all foes nearby',    add:{stun:0.1, quake:35} },
  grudge:      { name:'Old Grudge',        sp:'dwarf',     blurb:'+25% HP, strikes back when hit',  add:{thorns:0.5}, mul:{hp:1.25} },
  hammerfall:  { name:'Hammerfall',        sp:'dwarf',     blurb:'+15% crit, crits deal x2.5',      add:{crit:0.15, critX:0.5} },
  hotStreak:   { name:'Hot Streak',        sp:'halfling',  blurb:'+5% crit, crits repeat more',     add:{crit:0.05, again:0.2} },
  cheapShot:   { name:'Cheap Shot',        sp:'halfling',  blurb:'+20% to slowed or held foes',     add:{exploit:0.2} },
  finisher:    { name:'Finishing Touch',   sp:'halfling',  blurb:'Fells foes under 8% HP, not bosses', add:{finish:0.08} },
};

// Enemy factions (player picks one per world phase). Roles: scout, grunt, tank, swarm, boss.
// Faction difficulty on the Quest Board (1-3), from the balance bots: the lazy bot (2 heroes, no powers) holds all 20 lives in
// Wildwood vs. goblins, drops 0-5 vs. the dead, and vs. the Dragon Cult loses 7-10 there and gets stuck a region earlier.
const DIFFICULTY = ['', 'Easier', 'Normal', 'Harder'];
// Faction crests: 64x64 cartoon SVG (ink outline, flat fills), drawn by factionCrest(k). `sky` (top, bottom) and `poster` (360x180, the
// land behind the boss; keep key art right of centre, the name sits on the left) make the faction's Quest Board poster, see questPoster(k).
const FACTION_ART = {
  goblins: { bg:'#4f6e34', sky:['#f2c65a','#b7cf6a'],
    poster:'<circle cx="235" cy="62" r="78" fill="#fff0a8" opacity=".35"/><circle cx="235" cy="62" r="50" fill="#fff6c8" opacity=".6"/><path d="M0 120q90-34 180-10t180-16v90H0z" fill="#6f9a45"/><path d="M18 66l19 30h-8l19 26h-9l16 22h-71l16-22h-9l19-26h-8z" fill="#3f6b34"/><path d="M58 76l14 22h-6l14 20h-7l12 17h-54l12-17h-7l14-20h-6z" fill="#3f6b34"/><path d="M150 66l16 26h-7l16 22h-8l13 19h-62l13-19h-8l16-22h-7z" fill="#3f6b34"/><path d="M196 80l12 19h-5l12 17h-6l10 14h-46l10-14h-6l12-17h-5z" fill="#3f6b34"/><path d="M338 40l24 38h-10l24 34h-12l20 29h-93l20-29h-12l24-34h-10z" fill="#3f6b34"/><path d="M306 64l17 26h-7l17 23h-8l14 20h-64l14-20h-8l17-23h-7z" fill="#3f6b34"/><path d="M0 146q100-22 200-6t160-6v50H0z" fill="#35562a"/>',
    art:'<path d="M19 31L3 20l4 15 13 6z" fill="#7fbf4d"/><path d="M45 31l16-11-4 15-13 6z" fill="#7fbf4d"/><path d="M8 25l9 8M56 25l-9 8" stroke-width="1.4"/>'
    +'<ellipse cx="32" cy="35" rx="15" ry="14" fill="#7fbf4d"/><path d="M22 29l7 3M42 29l-7 3" stroke-width="2.6"/><ellipse cx="26" cy="35" rx="3.6" ry="3" fill="#ffe066"/><ellipse cx="38" cy="35" rx="3.6" ry="3" fill="#ffe066"/>'
    +'<circle cx="26.5" cy="35.3" r="1.4" fill="#2a1608" stroke="none"/><circle cx="37.5" cy="35.3" r="1.4" fill="#2a1608" stroke="none"/><path d="M30 40l2 2.5 2-2.5" stroke-width="1.6"/>'
    +'<path d="M23 44c5 5 13 5 18 0z" fill="#5a2410"/><path d="M26 44.5l1.5 3 1.5-2.6M35 44.5l1.5 2.6 1.5-3" fill="#fff8ea" stroke-width="1.2"/>' },
  undead:  { bg:'#463760', sky:['#2b2458','#7a6bb0'],
    poster:'<circle cx="238" cy="58" r="64" fill="#cfe6ff" opacity=".2"/><circle cx="238" cy="58" r="46" fill="#e9f3ff" opacity=".85"/><path d="M0 118q80-26 170-8t190-14v90H0z" fill="#4a3f74"/><path d="M340 150V62M340 96l-22-26M340 84l18-24M329 83l-2-16" stroke="#2c2550" stroke-width="7" stroke-linecap="round" fill="none"/><path transform="rotate(-6 24 142)" d="M12 142v-24a12 12 0 0 1 24 0v24z" fill="#2c2550"/><path transform="rotate(5 70 138)" d="M61 138v-16a9 9 0 0 1 18 0v16z" fill="#2c2550"/><path transform="rotate(4 128 142)" d="M115 142v-28a13 13 0 0 1 26 0v28z" fill="#2c2550"/><path transform="rotate(-5 172 138)" d="M163 138v-18a9 9 0 0 1 18 0v18z" fill="#2c2550"/><path transform="rotate(8 300 142)" d="M288 142v-24a12 12 0 0 1 24 0v24z" fill="#2c2550"/><path d="M0 142q100-18 200-4t160-6v50H0z" fill="#201b3c"/><path d="M0 134q50-12 110 0t120 0 130-4v10q-70 8-130 2t-120 2-110-2z" fill="#9fc7e8" opacity=".3"/>',
    art:'<path d="M32 12c-12 0-20 8.5-20 19.5 0 6.5 3 10 6.5 12V50h27v-6.5c3.5-2 6.5-5.5 6.5-12C52 20.5 44 12 32 12z" fill="#efe6d0"/>'
    +'<ellipse cx="24.5" cy="32" rx="5.3" ry="6" fill="#2a1608"/><ellipse cx="39.5" cy="32" rx="5.3" ry="6" fill="#2a1608"/><circle cx="25" cy="32.5" r="1.9" fill="#6fe7ff" stroke="none"/><circle cx="40" cy="32.5" r="1.9" fill="#6fe7ff" stroke="none"/>'
    +'<path d="M32 38l-3 5h6z" fill="#2a1608"/><path d="M26 50v-5M30 50v-5M34 50v-5M38 50v-5" stroke-width="1.6"/><path d="M41 15l-3 7 4 2-2 5" stroke-width="1.4"/>' },
  dragonkin:{ bg:'#7a2418', sky:['#6e1a1c','#f07a35'],
    poster:'<circle cx="235" cy="80" r="90" fill="#ffd27a" opacity=".35"/><path d="M120 150L206 46l14 8 14-9 18 9L346 150z" fill="#5a1c1c"/><path d="M206 46l14 8 14-9 18 9 8 12-18-4-6 22-12-20-8 10-6-14-14 10z" fill="#ff9a3a"/><path d="M0 150L46 92l36 34 30-22 44 46zM300 150l36-50 40 50z" fill="#47151a"/><path d="M0 144q100-18 200-4t160-6v50H0z" fill="#2e0d12"/><circle cx="30" cy="60" r="2.4" fill="#ffcf5a"/><circle cx="74" cy="34" r="1.8" fill="#ffcf5a"/><circle cx="118" cy="66" r="2.6" fill="#ffcf5a"/><circle cx="150" cy="22" r="2" fill="#ffcf5a"/><circle cx="176" cy="84" r="1.8" fill="#ffcf5a"/><circle cx="312" cy="30" r="2.6" fill="#ffcf5a"/><circle cx="338" cy="72" r="2" fill="#ffcf5a"/><circle cx="96" cy="100" r="1.8" fill="#ffcf5a"/><circle cx="290" cy="88" r="1.6" fill="#ffcf5a"/>',
    art:'<path d="M27 22L17 6l15 13z" fill="#f3dfae"/><path d="M36 21l2-15 6 16z" fill="#f3dfae"/>'
    +'<path d="M10 52c0-17 9-31 26-31l13 5 8 8-6 2 4 6-11 2c-4 7-12 11-21 11z" fill="#d9583b"/><path d="M11 40l-5 2 5 3M12 33l-5 0 4 4M15 27l-4-2 2 5" fill="#f08a24" stroke-width="1.4"/>'
    +'<path d="M36 30c3-2 7-2 9 1-3 2-6 2-9-1z" fill="#ffe066"/><path d="M40.5 28.5v4" stroke-width="1.6"/><circle cx="52" cy="33" r="1.2" fill="#2a1608" stroke="none"/><path d="M38 43l6-2M30 45l4 2" stroke-width="1.4"/>' },
};
const factionCrest = k => { const A=FACTION_ART[k]||{bg:'#6b4423',art:ICONS.shield}; return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" fill="none" stroke="#2a1608" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">`
  +`<circle cx="32" cy="32" r="30" fill="${A.bg}"/><circle cx="32" cy="32" r="26.5" stroke="#e7c25a" stroke-width="1.6" opacity=".7"/><g>${A.art}</g><circle cx="32" cy="32" r="30" stroke-width="2.4"/></svg>`; };
const FACTIONS = {
  goblins: { name:'Goblin Horde', outrider:'Snaggle the Quick', difficulty:1, blurb:'Fast and numerous. No resistances.', weak:[], resist:[], units:{
    scout:{ name:'Wolf Rider',        hp:28,  speed:78, reward:4,  r:8,  color:'#b9a47e' },
    grunt:{ name:'Goblin',            hp:60,  speed:45, reward:6,  r:9,  color:'#7fbf4d' },
    tank: { name:'Bugbear',           hp:230, speed:28, reward:14, r:13, color:'#a0673a', armor:4 },
    swarm:{ name:'Goblin Rabble',     hp:14,  speed:62, reward:2,  r:5,  color:'#c6e07a' },
    boss: { name:'Hobgoblin Warlord', hp:900, speed:24, reward:60, r:18, color:'#d9583b', armor:6, cry:'Rally to me!',
            phases:[ {at:0.66, act:'summon', role:'swarm', n:5, say:'Rally to me!'}, {at:0.33, act:'dash', mul:2, dur:2.5, say:'Charge!'} ] } } },
  undead: { name:'Restless Dead', outrider:'Old Lope', difficulty:2, blurb:'Slow and tough.', weak:['radiant'], resist:['cold'], units:{
    scout:{ name:'Ghoul',          hp:32,  speed:68, reward:4,  r:8,  color:'#9aa58a' },
    grunt:{ name:'Skeleton',       hp:66,  speed:42, reward:6,  r:9,  color:'#e8e2cf' },
    tank: { name:'Ogre Zombie',    hp:270, speed:24, reward:14, r:14, color:'#6f7f5c', armor:2 },
    swarm:{ name:'Crawling Claw',  hp:14,  speed:58, reward:2,  r:5,  color:'#cfc4a8' },
    boss: { name:'Wight',          hp:950, speed:22, reward:60, r:17, color:'#7a8fb0', armor:4, cry:'Rise, my servants!',
            phases:[ {at:0.66, act:'summon', role:'grunt', n:3, say:'Rise, my servants!'}, {at:0.33, act:'shield', amt:0.25, say:'A ward of shadow!'} ] } } },
  dragonkin: { name:'Dragon Cult', outrider:'Cinderwing', difficulty:3, blurb:'Kobolds and drakes.', weak:[], resist:['fire'], units:{
    scout:{ name:'Winged Kobold',  hp:24,  speed:86, reward:4,  r:7,  color:'#d97a4a' },
    grunt:{ name:'Kobold',         hp:52,  speed:50, reward:6,  r:8,  color:'#c4553a' },
    tank: { name:'Guard Drake',    hp:240, speed:30, reward:14, r:13, color:'#8c2f2f', armor:5 },
    swarm:{ name:'Kobold Pack',    hp:12,  speed:66, reward:2,  r:5,  color:'#e0a070' },
    boss: { name:'Young Red Dragon', hp:1000, speed:26, reward:60, r:19, color:'#e0412b', armor:5, weak:['cold'], cry:'Burn it all!',
            phases:[ {at:0.66, act:'breath', r:110, dur:2.5, say:'Fire breath!'}, {at:0.33, act:'dash', mul:2, dur:2.5, say:'The dragon takes wing!'} ] } } },
};

// A boss's `cry` is what it shouts in the arrival scene.
// Boss phases (FACTIONS[*].units.boss.phases): when HP drops to `at`, the boss shouts `say`, a warning shows for
// BOSS_WARN seconds, then the act runs. Acts: summon n of a role beside it; shield = amt x max HP; dash = speed x mul
// for dur s; breath = heroes within r stop attacking for dur s.
const BOSS_WARN = 1.5;
const BOSS_ACTS = {
  summon: (e,p) => { for(let i=0;i<p.n;i++){ const c=spawn({role:p.role, n:e.n}); c.d=Math.max(0,e.d-10-i*9); [c.x,c.y]=posAt(c.d); } },
  shield: (e,p) => { e.shield=e.maxShield=e.maxHp*p.amt; },
  dash:   (e,p) => { e.dashT=p.dur; e.dashMul=p.mul; },
  breath: (e,p) => { for(const t of S.towers) if(dist(t.x,t.y,e.x,e.y)<=p.r){ t.stunT=p.dur; hurtHero(t,foeDmg(e)); }
                     S.fx.push({k:'ring',x:e.x,y:e.y,r:p.r,c:'#ff7a2a',t:0.6,m:0.6}); },
};

// Enemy traits. A unit of one of these roles rolls the trait with this chance once the campaign reaches global wave
// `from` (8 waves per region, so Phase 1 meets one new trait per region). Bosses never roll traits.
// Counters live on species/abilities: traitMul (damage x vs. that trait) and sees (can target invisible foes).
// Foes that fight back: raiders (a trait) and every boss strike heroes as they pass. dmg by role grows by perWave for each
// global wave up to `until` (region 7 of Phase 1: hero HP only grows with level, so past it every blow would fell); a hero has HP (species hp x class hpMul x level, see towerStats) and is knocked down for `down` seconds at 0, then
// stands up with `back` of its HP. All wounds heal when the field is clear. Slows slow their attacks and roots stop them; a thicket
// blocks the shot. They pick Fighters (guard) first, then the nearest hero. Clerics heal heroes in their aura by `aura` of max HP per s.
const FOE_ATTACK = { range:{grunt:105, tank:85, boss:130}, every:{grunt:2, tank:2.6, boss:2.4}, dmg:{grunt:13, tank:22, boss:34}, targets:{boss:2}, perWave:0.07, until:56 };
const HERO_HP = { perLevel:0.1, perClass:0.1, down:10, back:0.5, aura:0.03 };
const TRAITS = {
  shield:    { name:'Shielded',  icon:'shield', from:5,  roles:['grunt','tank'],  chance:0.3,  shield:0.6, breakBy:{lightning:2},
               blurb:'A shield soaks 60% of its HP first. Lightning and Dwarves break it twice as fast.' },
  flying:    { name:'Flying',    icon:'wing', from:9,  roles:['scout'],         chance:0.6,  speedMul:0.75,
               blurb:'Flies straight to the exit at 75% speed, ignoring the road. Elves hit flyers 50% harder.' },
  raider:    { name:'Raider',    icon:'bow', from:13, roles:['grunt','tank'],  chance:0.3,
               blurb:'Shoots at heroes as it passes. Fighters draw its fire, Clerics heal, a thicket blocks the shot.' },
  healer:    { name:'Healer',    icon:'cross',  from:17, roles:['grunt'],         chance:0.12, heal:0.08, healR:60, healEvery:2,
               blurb:'Heals nearby allies 8% every 2 s. Kill it first.' },
  split:     { name:'Splitter',  icon:'burst',  from:21, roles:['tank'],          chance:0.5,  splitInto:2,
               blurb:'Bursts into 2 swarm enemies when it falls. Splash cleans up.' },
  // Never rolled: one named foe (FACTIONS[*].outrider) rides in on these waves of every region. `lives` = what it costs if it gets through.
  outrider:  { name:'Outrider',  icon:'flag', from:33, roles:['scout'], waves:[3,6], lives:3, hpMul:17, speedMul:1.1, size:1.5, reward:5,
               blurb:'Fast and tough. Costs 3 lives if it gets through.' },
  // Never rolled either, and only in the Thousandth Year: `n` of them walk in every wave from map 5 of a book on. Every `every` s one throws a keg at the
  // spot within `range` where most heroes stand within `r` of each other. It lands after `fall` s, takes `dmg` x a tank's blow from each and stops them for `stun` s.
  // A hero with nobody within `r` is never a target, so this is the price of standing bunched (updateKegs()).
  keg:       { name:'Keg thrower', icon:'keg', from:33, roles:['tank'], few:2, full:41, n:4, r:75, range:240, first:1.5, every:4, fall:1.4, dmg:0.6, stun:1.5,
               blurb:'Throws powder kegs at heroes who stand close together. Spread them out.' },
  invisible: { name:'Invisible', icon:'eye', from:25, roles:['scout','grunt'], chance:0.15,
               blurb:'Unseen. Only Elves, True Sight, Clerics and heroes in a Cleric aura can target it.' },
};
// The card before a wave with a new kind of foe (js/warning.js), one row per trait. text = one short line (44 characters at most), answer(st, t) = the heroes who
// deal with it best: a gold frame on the card and `icon` (else the trait's own) over their head on the map. only = nobody else can hit it, and `none` is the line
// when no hero can. reach = the map shows how far they see, line = it shows the way through the air, bad(t) = heroes in danger where they stand.
const FOE_NEWS = {
  shield:    { text:'Lightning and Dwarves break shields fast.', icon:'bolt', answer:(st,t)=>t.cls.some(k=>TRAITS.shield.breakBy[CLASSES[k].dtype])||(st.traitMul?.shield||1)>1 },
  flying:    { text:'They fly straight to the exit.', icon:'bow', line:true, answer:st=>(st.traitMul?.flying||1)>1 },
  raider:    { text:'They shoot heroes. Fighters draw the fire.', icon:'shield', answer:(st,t)=>!!st.draws||t.cls.some(k=>CLASSES[k].guard) },
  healer:    { text:'They heal others. Splash hits them all.', icon:'fire', answer:st=>st.splash>0 },
  split:     { text:'Each bursts into two. Splash cleans up.', icon:'fire', answer:st=>st.splash>0 },
  invisible: { text:'Only heroes with {eye} can hit them.', none:'No {eye} yet: Elf, Cleric, True Sight.', only:true, reach:true, answer:st=>!!st.sees },
  outrider:  { text:'Fast, and costs 3 lives. Slow it down.', icon:'snow', answer:st=>!!st.slow||st.stun>0 },
  keg:       { text:'Kegs hit heroes who stand close together.', icon:'check', answer:(st,t)=>!kegClose(t), bad:t=>kegClose(t) },
};
const hasTrait = (e,k) => e.traits && e.traits.includes(k);
// Terrain (F22): features that make one legal spot better than another. Each region lists them in `terrain` as circles
// {kind, x, y, r}. A hero standing inside gets the kind's mods (mul/add on towerStats fields, like abilities); `block`
// refuses placement; `sight` blocks line of sight: a hero can't target a foe if the line between them crosses it.
const TERRAIN_KINDS = {
  hill:    { name:'High ground', mul:{range:1.15}, blurb:'+15% range' },
  shrine:  { name:'Shrine',      mul:{dmg:1.1}, add:{crit:0.05}, blurb:'+10% damage, +5% crit' },
  thicket: { name:'Thicket',     block:true, sight:true, blurb:'blocks line of sight; nothing can stand in it' },
};
const HAZARD_KINDS = { pond:{name:'the pond', fill:'#3d7fa8'}, crevasse:{name:'the crevasse', fill:'#1c2730'}, lava:{name:'the lava', fill:'#ff6a1a'},
  // kinds with a `rim` use the generic painter: rim, fill, then `lines` (ripples) or `deep` (a darker heart)
  tidepool:{name:'the tide pool', fill:'#3fa3b8', rim:'#e9d9a8', lines:'#c8f0f0'}, quicksand:{name:'the quicksand', fill:'#c79a55', rim:'#a87a3c', lines:'#8f6630'},
  bog:{name:'the bog', fill:'#4a5a34', rim:'#2e2a26', lines:'#8fa05a'}, meltwater:{name:'the meltwater', fill:'#5fa8cc', rim:'#e8f2f6', lines:'#d8f2fa'},
  flood:{name:'the flooded hall', fill:'#2f7f86', rim:'#9fae9a', lines:'#a8e0d8'}, chasm:{name:'the chasm', fill:'#241d38', rim:'#7d73a0', deep:'#0e0a1a'} };

// Regions of the world. path = polyline in a 480x720 world. Foes always come in from the top or the left (Ravi's rule), so
// its first point is above or left of the map; the last may be on any side. Beat the last one -> Phase N+1 from region 1.
// icon, pos = its stop on the realm map (WM_W x WM_H). stronghold = the end of a stretch of road: clearing it pays
// SIGIL_GAIN.stronghold, toughens the foes beyond it (STRONGHOLD_HP) and lets the player pick who marches next. The last
// region must be one. mods (optional) = mul / add on towerStats fields for every hero there, like abilities.
// hazards (F16): blocks = ellipses heroes can't stand in (kind: HAZARD_KINDS); fog = circles over the road where
// enemies can only be targeted by heroes that see invisible foes (Elves, True Sight, Cleric aura); slides = during a
// wave, every `every` s a rockslide is telegraphed for `warn` s on one of `spots`, then stuns heroes within r for `stun` s
// (look and wording from SLIDE_KINDS, `kind` defaults to rock). fogTint = the fog's r,g,b.
const SLIDE_KINDS = { rock:{ say:'Rockslide!', c:'#9aa6ad', bed:'110,120,130', bit:'#8a96a0' }, crystal:{ say:'Falling crystals!', c:'#b9a0f0', bed:'110,120,190', bit:'#b9a0f0' },
  bolt:{ say:'Lightning strike!', c:'#ffe14a', bed:'40,46,66', bit:'#5a6078', icon:'bolt' },
  slag:{ say:'Falling slag!', c:'#ff8a3a', bed:'70,40,30', bit:'#5a3a30', icon:'fire' } };
const REGIONS = [
  { name:'Wildwood Grove', icon:'tree', pos:[78,500], desc:'A quiet forest road. No modifiers.', ground:['#18331d','#244a2a'], road:'#6b5536', prop:'tree',
    path:[[-20,100],[380,100],[380,260],[100,260],[100,420],[380,420],[380,580],[240,580],[240,740]],
    speedMult:1, hpMult:1, splashMult:1, rangeMult:1,
    hazard:'A mill pond blocks the meadow.', hazards:{ blocks:[{kind:'pond',x:250,y:342,rx:62,ry:34}] },
    terrain:[{kind:'hill',x:442,y:180,r:32},{kind:'hill',x:40,y:340,r:32},{kind:'shrine',x:300,y:500,r:22},{kind:'thicket',x:170,y:500,r:28}] },
  { name:'Frostpeak Pass', icon:'peak', pos:[240,488], desc:'Icy mountain road: enemies move 20% faster.', ground:['#22323d','#3b5664'], road:'#a9b9c4', prop:'rock',
    path:[[240,-20],[240,120],[60,120],[60,320],[420,320],[420,500],[120,500],[120,640],[500,640]],
    speedMult:1.2, hpMult:1.15, splashMult:1, rangeMult:1,
    hazard:'Rockslides stun heroes on the scree.', hazards:{
      blocks:[{kind:'crevasse',x:330,y:215,rx:44,ry:18}],
      slides:{ every:16, warn:2, stun:3, r:46, spots:[[150,220],[270,412],[300,570],[420,215]] } },
    terrain:[{kind:'hill',x:190,y:410,r:30},{kind:'hill',x:370,y:570,r:28},{kind:'shrine',x:36,y:560,r:20},{kind:'thicket',x:250,y:225,r:28}] },
  { name:'Shadowcursed Moor', icon:'ruin', pos:[392,506], desc:'Choking gloom: hero range -15%.', ground:['#151022','#2a1f3a'], road:'#4a4058', prop:'deadtree',
    path:[[-20,90],[390,90],[390,250],[180,250],[180,400],[400,400],[400,560],[80,560],[80,740]],
    speedMult:1, hpMult:1.25, splashMult:1, rangeMult:0.85,
    hazard:'Fog hides foes from all but keen eyes.', hazards:{ fog:[{x:180,y:325,r:62},{x:230,y:560,r:62}] },
    terrain:[{kind:'hill',x:280,y:170,r:32},{kind:'hill',x:290,y:480,r:30},{kind:'shrine',x:80,y:330,r:22},{kind:'thicket',x:295,y:325,r:28}] },
  { name:'Emberforge Undercity', icon:'fire', pos:[392,356], stronghold:true, desc:'Furnace streets: tougher enemies, splash +40%.', ground:['#2a0f08','#4a1d12'], road:'#5a4a40', prop:'brazier',
    path:[[-20,620],[120,620],[120,80],[260,80],[260,560],[400,560],[400,140],[500,140]],
    speedMult:1, hpMult:1.4, splashMult:1.4, rangeMult:1,
    hazard:'Lava pools leave little room to build.', hazards:{ blocks:[
      {kind:'lava',x:190,y:250,rx:30,ry:46},{kind:'lava',x:330,y:400,rx:30,ry:50},{kind:'lava',x:48,y:330,rx:28,ry:60},{kind:'lava',x:448,y:380,rx:26,ry:56}] },
    terrain:[{kind:'hill',x:190,y:450,r:28},{kind:'hill',x:330,y:220,r:28},{kind:'shrine',x:56,y:500,r:20},{kind:'thicket',x:190,y:145,r:26}] },  { name:'Saltwind Coast', icon:'shell', pos:[240,370], desc:'Clear sea air: hero range +10%, but enemies move 10% faster.', ground:['#2f5a5e','#4a8a86'], road:'#d9c48a', prop:'palm',
    path:[[-20,80],[200,80],[200,220],[60,300],[60,440],[280,440],[280,260],[420,260],[420,600],[160,600],[160,740]],
    speedMult:1.1, hpMult:1.05, splashMult:1, rangeMult:1.1,
    hazard:'Tide pools break up the beach.', hazards:{ blocks:[
      {kind:'tidepool',x:72,y:178,rx:44,ry:32},{kind:'tidepool',x:385,y:125,rx:52,ry:34},{kind:'tidepool',x:350,y:520,rx:34,ry:38},{kind:'tidepool',x:60,y:560,rx:34,ry:48}] },
    terrain:[{kind:'hill',x:342,y:350,r:28},{kind:'hill',x:135,y:370,r:28},{kind:'shrine',x:440,y:662,r:20},{kind:'thicket',x:272,y:168,r:26}] },
  { name:'Sunscorch Dunes', icon:'cactus', pos:[78,358], desc:'Deep sand slows enemies 10%; the heat slows hero attacks 8%.', ground:['#6a4a1e','#a87a34'], road:'#e8c77a', prop:'cactus',
    path:[[240,-20],[240,90],[420,90],[420,240],[140,240],[60,360],[200,460],[400,380],[440,520],[300,640],[60,600],[-20,600]],
    speedMult:0.9, hpMult:1.25, splashMult:1, rangeMult:1, mods:{mul:{rate:1.08}},
    hazard:'Sandstorms hide foes from all but keen eyes.', hazards:{ fogTint:'232,200,140', fog:[{x:420,y:165,r:56},{x:320,y:412,r:60}],
      blocks:[{kind:'quicksand',x:120,y:130,rx:56,ry:36},{kind:'quicksand',x:240,y:335,rx:42,ry:26},{kind:'quicksand',x:165,y:548,rx:48,ry:24}] },
    terrain:[{kind:'hill',x:330,y:165,r:30},{kind:'hill',x:330,y:500,r:28},{kind:'shrine',x:442,y:312,r:20},{kind:'thicket',x:150,y:352,r:24}] },
  { name:'Drowned Temple', icon:'column', pos:[78,212], stronghold:true, desc:'Flooded halls: tougher enemies, and wet stone smothers splash 20%.', ground:['#12353a','#2a6468'], road:'#8fa08e', prop:'column',
    path:[[-20,60],[180,60],[180,180],[400,180],[400,340],[80,340],[80,480],[300,480],[300,620],[140,620],[140,740]],
    speedMult:1, hpMult:1.35, splashMult:0.8, rangeMult:1,
    hazard:'Deep water leaves little room to build.', hazards:{ blocks:[
      {kind:'flood',x:78,y:200,rx:54,ry:66},{kind:'flood',x:245,y:260,rx:66,ry:28},{kind:'flood',x:190,y:550,rx:56,ry:26},{kind:'flood',x:408,y:480,rx:44,ry:56}] },
    terrain:[{kind:'hill',x:40,y:584,r:30},{kind:'hill',x:300,y:98,r:30},{kind:'shrine',x:410,y:616,r:20},{kind:'thicket',x:190,y:410,r:26}] },
  { name:'Crystal Hollow', icon:'crystal', pos:[240,226], desc:'Singing crystals guide every blow: hero crit chance +8%.', ground:['#1a2446','#34487e'], road:'#9a8cb8', prop:'crystal',
    path:[[60,-20],[60,160],[400,160],[400,300],[80,300],[80,460],[240,460],[240,610],[400,610],[400,450],[500,450]],
    speedMult:1, hpMult:1.2, splashMult:1, rangeMult:1, mods:{add:{crit:0.08}},
    hazard:'Crystals shake loose and stun heroes below.', hazards:{
      blocks:[{kind:'chasm',x:148,y:592,rx:44,ry:48},{kind:'chasm',x:320,y:530,rx:36,ry:34},{kind:'chasm',x:240,y:230,rx:66,ry:24},{kind:'chasm',x:330,y:58,rx:66,ry:32}],
      slides:{ kind:'crystal', every:16, warn:2, stun:3, r:44, spots:[[320,375],[160,380],[160,80],[446,230]] } },
    terrain:[{kind:'hill',x:320,y:380,r:28},{kind:'hill',x:446,y:370,r:26},{kind:'shrine',x:50,y:560,r:20},{kind:'thicket',x:200,y:98,r:26}] },
  { name:'Stormspire Heights', icon:'storm', pos:[392,208], desc:'Above the clouds: hero range +10%, but the gale drives enemies 15% faster.', ground:['#2a3348','#4c5a78'], road:'#b0a890', prop:'pine',
    path:[[240,-20],[240,100],[60,100],[60,260],[420,260],[420,400],[140,400],[140,540],[340,540],[340,660],[500,660]],
    speedMult:1.15, hpMult:1.25, splashMult:1, rangeMult:1.1,
    hazard:'Lightning strikes the peaks and stuns heroes.', hazards:{
      blocks:[{kind:'chasm',x:150,y:180,rx:54,ry:26},{kind:'chasm',x:58,y:480,rx:38,ry:58},{kind:'chasm',x:275,y:330,rx:66,ry:22},{kind:'chasm',x:430,y:535,rx:34,ry:58}],
      slides:{ kind:'bolt', every:12, warn:1.6, stun:2.5, r:40, spots:[[235,470],[340,180],[150,330],[240,610]] } },
    terrain:[{kind:'hill',x:235,y:470,r:28},{kind:'hill',x:340,y:180,r:30},{kind:'shrine',x:440,y:150,r:20},{kind:'thicket',x:345,y:470,r:26}] },
  { name:'Obsidian Citadel', icon:'castle', pos:[240,76], stronghold:true, desc:'The last gate: enemies are tougher and move 10% faster.', ground:['#1a1226','#3a2a4a'], road:'#6a6078', prop:'obsidian',
    path:[[400,-20],[400,120],[80,120],[80,280],[240,280],[240,400],[80,400],[80,580],[400,580],[400,360],[500,360]],
    speedMult:1.1, hpMult:1.3, splashMult:1, rangeMult:1,
    hazard:'Lava moats and ash clouds guard the walls.', hazards:{ fogTint:'150,130,150', fog:[{x:160,y:580,r:56},{x:400,y:450,r:54}], blocks:[
      {kind:'lava',x:326,y:222,rx:44,ry:52},{kind:'lava',x:160,y:200,rx:42,ry:24},{kind:'lava',x:320,y:488,rx:42,ry:44},{kind:'lava',x:62,y:680,rx:40,ry:24}] },
    terrain:[{kind:'hill',x:442,y:250,r:28},{kind:'hill',x:322,y:360,r:28},{kind:'shrine',x:240,y:660,r:20},{kind:'thicket',x:160,y:340,r:26}] },
];
// Remixed maps (F41): from Phase 2 the realm's roads have moved. A region's remix replaces the fields it lists (path,
// hazards, terrain, wording, prop, modifiers) and keeps the rest; `place` names the new road, shown with the region's name.
// Flying foes go straight from the road's first point to its last, so keep that line across the map, in heroes' reach.
// Its colours are in REMIX_ART. A region without one plays its own map mirrored.
const REMIXES = {
  'Wildwood Grove': { place:'The Old Mill Road', desc:'Autumn on the mill road. No modifiers.',
    path:[[120,-20],[120,120],[390,120],[390,280],[200,280],[90,375],[200,470],[400,470],[400,600],[200,600],[200,740]],
    hazard:'Morning mist hides foes from all but keen eyes.', hazards:{ fogTint:'245,232,205', fog:[{x:390,y:200,r:54}], blocks:[{kind:'pond',x:300,y:375,rx:56,ry:32}] },
    terrain:[{kind:'hill',x:300,y:535,r:30},{kind:'hill',x:250,y:200,r:30},{kind:'shrine',x:200,y:375,r:20},{kind:'thicket',x:70,y:220,r:26}] },
  'Frostpeak Pass': { place:'The Thawing Switchback', desc:'Spring slush over ice: enemies move 20% faster.', prop:'pine',
    path:[[-20,70],[400,160],[70,290],[400,420],[70,550],[280,640],[280,740]],
    hazard:'The thaw shakes rocks loose, and meltwater pools below.', hazards:{
      blocks:[{kind:'meltwater',x:300,y:290,rx:58,ry:26},{kind:'meltwater',x:170,y:420,rx:58,ry:26}],
      slides:{ every:16, warn:2, stun:3, r:44, spots:[[150,185],[420,290],[55,420],[350,550]] } },
    terrain:[{kind:'hill',x:55,y:420,r:28},{kind:'hill',x:420,y:290,r:28},{kind:'shrine',x:80,y:180,r:20},{kind:'thicket',x:410,y:560,r:24}] },
  'Shadowcursed Moor': { place:'The Hanging Crossroads', desc:'A blood moon over the crossroads: hero range -15%.',
    path:[[-20,300],[320,300],[320,470],[120,470],[120,150],[430,150],[430,600],[500,600]],
    hazard:'Fog drifts over the road, and the bog swallows the rest.', hazards:{ fogTint:'225,170,180', fog:[{x:290,y:150,r:58},{x:430,y:470,r:56}],
      blocks:[{kind:'bog',x:220,y:590,rx:80,ry:36},{kind:'bog',x:50,y:200,rx:34,ry:46}] },
    terrain:[{kind:'hill',x:220,y:385,r:32},{kind:'hill',x:375,y:300,r:24},{kind:'shrine',x:180,y:225,r:20},{kind:'thicket',x:290,y:225,r:26}] },
  'Emberforge Undercity': { place:'The Slag Canals', desc:'The forges have burned out: tougher enemies, splash +40%.',
    path:[[400,-20],[400,190],[240,190],[240,80],[80,80],[80,330],[400,330],[400,500],[180,500],[180,740]],
    hazard:'Slag drops from the roof, and one canal still glows.', hazards:{ blocks:[{kind:'lava',x:160,y:215,rx:34,ry:50},{kind:'lava',x:320,y:90,rx:32,ry:52},{kind:'lava',x:300,y:610,rx:62,ry:34}],
      slides:{ kind:'slag', every:16, warn:2, stun:3, r:42, spots:[[320,260],[300,415],[110,420],[450,280]] } },
    terrain:[{kind:'hill',x:240,y:262,r:26},{kind:'hill',x:330,y:415,r:28},{kind:'shrine',x:100,y:590,r:20},{kind:'thicket',x:210,y:415,r:26}] },
  'Saltwind Coast': { place:'The Smugglers\' Sandbar', desc:'A storm offshore: hero range +10%, but enemies move 10% faster.',
    path:[[-20,660],[120,660],[120,520],[360,580],[420,440],[240,370],[60,410],[60,240],[240,270],[400,200],[400,80],[500,80]],
    hazard:'Sea fog rolls over the bar between the tide pools.', hazards:{ fogTint:'205,225,230', fog:[{x:320,y:400,r:54}], blocks:[
      {kind:'tidepool',x:250,y:125,rx:70,ry:44},{kind:'tidepool',x:400,y:320,rx:48,ry:34},{kind:'tidepool',x:280,y:655,rx:66,ry:30}] },
    terrain:[{kind:'hill',x:150,y:335,r:26},{kind:'hill',x:240,y:460,r:30},{kind:'shrine',x:40,y:560,r:20},{kind:'thicket',x:90,y:140,r:28}] },
  'Sunscorch Dunes': { place:'Nightfall Canyon', desc:'Deep sand slows enemies 10%; the night cold slows hero attacks 8%.',
    path:[[-20,90],[300,90],[430,190],[300,290],[180,290],[60,390],[180,490],[420,490],[420,620],[260,620],[260,740]],
    hazard:'Canyon walls crumble onto heroes below.', hazards:{ blocks:[{kind:'chasm',x:130,y:190,rx:74,ry:34},{kind:'chasm',x:390,y:390,rx:60,ry:48},{kind:'quicksand',x:115,y:615,rx:66,ry:36}],
      slides:{ every:14, warn:2, stun:3, r:44, spots:[[290,190],[180,390],[320,555],[50,250]] } },
    terrain:[{kind:'hill',x:310,y:190,r:28},{kind:'hill',x:320,y:555,r:28},{kind:'shrine',x:260,y:390,r:20},{kind:'thicket',x:425,y:75,r:26}] },
  'Drowned Temple': { place:'The Inner Sanctum', desc:'The deepest halls: tougher enemies, and wet stone smothers splash 20%.',
    path:[[80,-20],[80,560],[380,560],[380,160],[210,160],[210,380],[500,380]],
    hazard:'Steam from the old baths veils the road, and deep water fills the halls.', hazards:{ fogTint:'190,235,225', fog:[{x:80,y:300,r:54},{x:240,y:560,r:54}], blocks:[
      {kind:'flood',x:240,y:60,rx:82,ry:36},{kind:'flood',x:442,y:250,rx:30,ry:66},{kind:'flood',x:200,y:655,rx:90,ry:30}] },
    terrain:[{kind:'hill',x:295,y:270,r:30},{kind:'hill',x:145,y:440,r:28},{kind:'shrine',x:295,y:460,r:20},{kind:'thicket',x:145,y:130,r:22}] },
  'Crystal Hollow': { place:'The Geode Heart', desc:'The geode sings: hero crit chance +8%.',
    path:[[-20,640],[400,640],[400,200],[240,100],[80,200],[80,400],[240,500],[500,500]],
    hazard:'A chasm splits the geode, and crystals shake loose above it.', hazards:{
      blocks:[{kind:'chasm',x:240,y:300,rx:62,ry:74},{kind:'chasm',x:80,y:535,rx:60,ry:34},{kind:'chasm',x:60,y:70,rx:54,ry:36}],
      slides:{ kind:'crystal', every:16, warn:2, stun:3, r:42, spots:[[145,300],[330,300],[320,570],[400,90]] } },
    terrain:[{kind:'hill',x:240,y:190,r:28},{kind:'hill',x:325,y:420,r:28},{kind:'shrine',x:170,y:560,r:20},{kind:'thicket',x:240,y:415,r:24}] },
  'Stormspire Heights': { place:'The Broken Stair', desc:'Dusk above the clouds: hero range +10%, but the gale drives enemies 15% faster.',
    path:[[420,-20],[420,90],[300,90],[300,210],[180,210],[180,330],[60,330],[60,630],[200,630],[200,480],[340,480],[340,740]],
    hazard:'Lightning strikes the stair, and clouds hide the steps.', hazards:{ fogTint:'235,205,225', fog:[{x:125,y:630,r:52}],
      blocks:[{kind:'chasm',x:434,y:440,rx:32,ry:86},{kind:'chasm',x:110,y:105,rx:76,ry:46}],
      slides:{ kind:'bolt', every:12, warn:1.6, stun:2.5, r:40, spots:[[130,480],[270,340],[420,290],[270,580]] } },
    terrain:[{kind:'hill',x:130,y:480,r:28},{kind:'hill',x:270,y:340,r:28},{kind:'shrine',x:420,y:290,r:20},{kind:'thicket',x:390,y:175,r:26}] },
  'Obsidian Citadel': { place:'The Siege Road', desc:'The breached wall: enemies are tougher and move 10% faster.',
    path:[[80,-20],[80,260],[390,260],[390,120],[240,120],[240,420],[90,420],[90,590],[390,590],[390,740]],
    hazard:'Burning slag rains on the breach between lava and ash.', hazards:{ fogTint:'150,130,150', fog:[{x:240,y:340,r:50}], blocks:[
      {kind:'lava',x:380,y:460,rx:58,ry:44},{kind:'lava',x:160,y:60,rx:34,ry:36},{kind:'lava',x:240,y:670,rx:80,ry:28}],
      slides:{ kind:'slag', every:14, warn:2, stun:3, r:42, spots:[[165,505],[320,345],[160,180],[445,190]] } },
    terrain:[{kind:'hill',x:165,y:505,r:28},{kind:'hill',x:315,y:190,r:28},{kind:'shrine',x:160,y:340,r:20},{kind:'thicket',x:315,y:510,r:24}] },
};
// The maps a campaign cycles through, one per phase: the first roads, the remixes, then both mirrored.
// Phase 5 starts over. `S.map` is the index in play; mapFor() picks it, side modes always use 0.
const MAPS = [{}, {remix:true}, {flip:true}, {remix:true, flip:true}];
// A road from the left is mirrored top to bottom and one from the top left to right, so foes still come in from the same side.
const flipRegion = r => { const down=r.path[0][0]<0, f=([x,y])=>down?[x,H-y]:[W-x,y], m=p=>{ const [x,y]=f([p.x,p.y]); return {...p,x,y}; }, h=r.hazards||{};
  return {...r, path:r.path.map(f), terrain:(r.terrain||[]).map(m), hazards:{...h, ...(h.blocks?{blocks:h.blocks.map(m)}:{}), ...(h.fog?{fog:h.fog.map(m)}:{}),
    ...(h.slides?{slides:{...h.slides, spots:h.slides.spots.map(f)}}:{})}}; };
// Region i as it is on map set m. Map 0 is the REGIONS entry itself.
function regionMap(i, m=0){
  const r=REGIONS[i], k=MAPS[m]||MAPS[0], x=k.remix&&REMIXES[r.name]; if(!k.remix && !k.flip) return r;
  const out=x?{...r, ...x, remixed:true}:r; return (k.flip ? !k.remix||x : !x) ? flipRegion(out) : out;
}
// Strongholds taken before region i of a phase; every phase adds a full set. Drives STRONGHOLD_HP.
const strongholdsBefore = (phase, i) => (phase-1)*REGIONS.filter(r=>r.stronghold).length + REGIONS.slice(0,i).filter(r=>r.stronghold).length;

// Character sheet customization options (cosmetic only).
const LOOKS = {
  skin:  ['#f3d2b3','#e0ac69','#c68642','#8d5524','#5c3a21','#9fbf8f','#a7b8d8'],
  hair:  ['#2b1d14','#6b4423','#b5651d','#e6c36a','#e8e8e8','#a33a2a','#3a4a8a'],
  cloak: ['#7a2e2e','#2e5a7a','#2f6b3a','#6b4a2a','#5a3a7a','#8a7a3a','#333333'],
  eyes:  ['#5b7fa8','#4f9a6a','#6b4a2e','#8a6a2e','#7a5aa8','#3c8f9a','#9a3a3a'],
  style: ['short','long','braids','bald'],
};
// Renown (cosmetic only): heroes earn it from kills, bosses and cleared regions. Each tier gives a title and may
// unlock cloak colours (`cloak`) or a map badge (`badge`: pennant, crown). The Hall of Legends (P.roster) keeps
// every hero's best renown and look, so a lost or abandoned run never erases them; a new hero can take up a legend's name.
const RENOWN = {
  gain:{ kill:1, boss:25, region:15, laurel:30 },
  tiers:[
    { at:0,   title:'Recruit' },
    { at:40,  title:'Blooded',  cloak:['#b0302a','#1f7a7a'] },
    { at:120, title:'Veteran',  badge:'pennant' },
    { at:300, title:'Champion', cloak:['#d4a62a','#c0c8d0'] },
    { at:700, title:'Legend',   badge:'crown' },
  ],
  hallMax:40,   // the Hall keeps this many legends (highest renown first)
};
// Ascension: the long road after Lv6. A hero's rank sets its level cap. At the cap, Ascend spends sigils plus gold
// to raise it. Sigils come only from play (clearing regions and strongholds, laurels): never bought, never timed.
// Each rank adds a damage multiplier (`mul`), opens one more node on every Potential route, and changes the hero's
// look; the last rank is a transformation (`form`). Dismissing a hero refunds the sigils spent on it.
const ASCENSION = [
  { name:'Novice',    cap:6,  color:'#b9ad98' },
  { name:'Adept',     cap:10, sigils:2,  gold:250, mul:1.05, color:'#6fb3e0' },
  { name:'Exalted',   cap:14, sigils:4,  gold:600, mul:1.10, color:'#6fcf7a' },
  { name:'Mythic',    cap:18, sigils:7,  gold:1200, mul:1.15, color:'#b98ae8' },
  { name:'Ascendant', cap:22, sigils:10, gold:2400, mul:1.25, color:'#ffd84a', form:'Transformed: a golden aura and a ring of light.' },
];
const MAX_LEVEL = ASCENSION[ASCENSION.length-1].cap;
const SIGIL_GAIN = { region:2, laurel:2, stronghold:3 };   // per region cleared, per Heroic laurel, extra for a stronghold
const OLD_SIGILS = [0,1,3,6,10];   // what a hero of each rank had paid before 2026-12-22; saves from then refund this, not today's price
const TRAIN_LATE = 0.2;   // training past Lv6 costs +20% more per level above 6 (Lv10 -> 11 costs x1.8)
// Potential board (hidden potential): four routes of five nodes per hero (SPECIES.routes, see boardOf()), bought with the hero's own Insight, which it earns by
// fighting. Node i of a route needs rank >= i (a Novice opens node 1 of each route; an Ascendant opens all five).
// `sp` marks a route only that species learns; a merged hero keeps any route either hero had begun. `aura` = its particle look in scenes.
// Nodes use the ability vocabulary (mul / add on towerStats fields, species ones under GIFT); `sees` grants true sight; `bounty` = gold per kill.
const POTENTIAL = {
  might:   { name:'Might',     icon:'swords',   color:'#d9583b', aura:'embers', nodes:[
    {mul:{dmg:1.05}, blurb:'+5% damage'},{mul:{dmg:1.08}, blurb:'+8% damage'},{mul:{dmg:1.08}, blurb:'+8% damage'},{mul:{dmg:1.08}, blurb:'+8% damage'},
    {mul:{dmg:1.12}, add:{pierce:2}, blurb:'Capstone: +12% damage, ignores 2 more armor'}] },
  swift:   { name:'Swiftness', icon:'wing',     color:'#5fb3d9', aura:'wind', nodes:[
    {mul:{rate:0.97}, blurb:'Attacks 3% faster'},{mul:{rate:0.93}, blurb:'Attacks 7% faster'},{mul:{rate:0.93}, blurb:'Attacks 7% faster'},{mul:{rate:0.93}, blurb:'Attacks 7% faster'},
    {mul:{rate:0.9, slow:0.9}, blurb:'Capstone: attacks 10% faster, slows 10% harder'}] },
  reach:   { name:'Reach',     icon:'spyglass', color:'#6fcf7a', aura:'leaves', nodes:[
    {mul:{range:1.03}, blurb:'+3% range'},{mul:{range:1.03}, blurb:'+3% range'},{mul:{range:1.04, splash:1.1}, blurb:'+4% range, +10% splash'},{mul:{range:1.04, splash:1.1}, blurb:'+4% range, +10% splash'},
    {mul:{range:1.06}, add:{chain:1}, sees:true, blurb:'Capstone: +6% range, chains +1, sees invisible'}] },
  fortune: { name:'Fortune',   icon:'clover',   color:'#e7c25a', aura:'motes', nodes:[
    {add:{crit:0.02}, blurb:'+2% crit'},{add:{crit:0.07}, blurb:'+7% crit'},{add:{crit:0.07}, blurb:'+7% crit'},{add:{crit:0.07}, blurb:'+7% crit'},
    {add:{crit:0.08, critX:0.15, bounty:1}, blurb:'Capstone: +8% crit, +15% crit damage, +1 gold per kill'}] },
  banner:  { name:'Banner', sp:'human', icon:'flag', color:'#e0a63a', aura:'embers', nodes:[
    {add:{rally:0.02}, blurb:'Nearby heroes 2% faster'},{mul:{dmg:1.08, rallyR:1.15}, blurb:'+8% damage, rally reaches 15% further'},{mul:{dmg:1.08}, add:{rally:0.05}, blurb:'+8% damage, nearby heroes 5% faster'},{mul:{dmg:1.08, rallyR:1.15}, blurb:'+8% damage, rally reaches 15% further'},
    {mul:{dmg:1.09}, add:{rallyDmg:0.12}, blurb:'Capstone: +9% damage, nearby heroes +12%'}] },
  trades:  { name:'Many Trades', sp:'human', icon:'book', color:'#c99a6a', aura:'motes', nodes:[
    {add:{study:0.1}, blurb:'Skills charge 10% faster'},{mul:{dmg:1.06}, add:{study:0.25}, blurb:'+6% damage, skills charge 25% faster'},{mul:{dmg:1.06}, add:{study:0.25}, blurb:'+6% damage, skills charge 25% faster'},{mul:{dmg:1.06}, add:{study:0.25}, blurb:'+6% damage, skills charge 25% faster'},
    {mul:{dmg:1.05}, add:{encore:5}, blurb:'Capstone: +5% damage, a skill charges nearby heroes by 5'}] },
  deadeye: { name:'Deadeye', sp:'elf', icon:'bow', color:'#4fae7c', aura:'wind', nodes:[
    {add:{far:0.05}, blurb:'+5% damage from afar'},{add:{far:0.17}, blurb:'+17% damage from afar'},{add:{far:0.17}, blurb:'+17% damage from afar'},{add:{far:0.17}, blurb:'+17% damage from afar'},
    {add:{far:0.15, opener:1}, blurb:'Capstone: +15% from afar, double damage to unhurt foes'}] },
  starlight:{ name:'Starlight', sp:'elf', icon:'sparkle', color:'#9db7f0', aura:'sparks', nodes:[
    {add:{mark:0.02}, blurb:'Foes it hits take 2% more from all'},{add:{mark:0.08}, blurb:'Foes it hits take 8% more from all'},{add:{mark:0.08}, blurb:'Foes it hits take 8% more from all'},{add:{mark:0.08}, blurb:'Foes it hits take 8% more from all'},
    {add:{mark:0.08, lit:1}, blurb:'Capstone: 8% more, and all heroes see foes it hit'}] },
  hammer:  { name:'Hammer', sp:'dwarf', icon:'anvil', color:'#c8743c', aura:'sparks', nodes:[
    {add:{stun:0.05}, blurb:'Stagger lasts 0.05 s longer'},{add:{stun:0.1, exploit:0.2}, blurb:'Stagger +0.1 s, +20% vs. slowed or stopped foes'},{add:{stun:0.1, exploit:0.2}, blurb:'Stagger +0.1 s, +20% vs. slowed or stopped foes'},{add:{stun:0.15, exploit:0.2}, blurb:'Stagger +0.15 s, +20% vs. slowed or stopped foes'},
    {add:{quake:45, exploit:0.15}, blurb:'Capstone: the stagger hits every foe within 45, +15%'}] },
  stonewall:{ name:'Stonewall', sp:'dwarf', icon:'shield', color:'#9aa3ad', aura:'stone', nodes:[
    {mul:{hp:1.1}, blurb:'+10% HP'},{mul:{dmg:1.06}, add:{thorns:0.3}, blurb:'+6% damage, strikes back for 30% of a blow'},{mul:{hp:1.2, dmg:1.06}, blurb:'+20% HP, +6% damage'},{mul:{dmg:1.05}, add:{thorns:0.3}, blurb:'+5% damage, strikes back 30% harder'},
    {add:{ward:0.3, draws:1}, blurb:'Capstone: draws fire, takes 30% less damage'}] },
  lucky:   { name:'Lucky Streak', sp:'halfling', icon:'dice', color:'#8fc257', aura:'leaves', nodes:[
    {add:{again:0.06}, blurb:'Crits strike again 6% more often'},{add:{again:0.1, critX:0.4}, blurb:'+40% crit damage, 10% more second strikes'},{add:{again:0.1, critX:0.4}, blurb:'+40% crit damage, 10% more second strikes'},{add:{again:0.1, critX:0.4}, blurb:'+40% crit damage, 10% more second strikes'},
    {add:{critX:0.6}, blurb:'Capstone: +60% crit damage'}] },
  cheap:   { name:'Dirty Tricks', sp:'halfling', icon:'dagger', color:'#b0705a', aura:'wind', nodes:[
    {add:{exploit:0.06}, blurb:'+6% vs. slowed or stopped foes'},{add:{exploit:0.25}, blurb:'+25% vs. slowed or stopped foes'},{add:{exploit:0.25}, blurb:'+25% vs. slowed or stopped foes'},{add:{exploit:0.25}, blurb:'+25% vs. slowed or stopped foes'},
    {add:{exploit:0.15, finish:0.12}, blurb:'Capstone: +15%, and foes left under 12% HP fall (not bosses)'}] },
};
// What the nodes of a path add up to, on its card: [field, text(n, st)], n = the sum (add) or the change in % (mul), st = the hero's stats.
const PATH_SAYS = [
  ['dmg',n=>`+${n}% damage`],['rate',n=>`attacks ${n}% faster`],['range',n=>`+${n}% range`],['far',n=>`+${n}% from afar`],['crit',n=>`+${n}% crit`],['critX',n=>`+${n}% crit damage`],['again',n=>`${n}% more second strikes`],
  ['stun',(n,st)=>`stops a foe for ${+st.stun.toFixed(2)} s`],['exploit',n=>`+${n}% vs. slowed or stopped`],['mark',n=>`foes it hits take ${n}% more`],['rally',(n,st)=>`rallies others by ${Math.round(st.rally*100)}%`],['study',n=>`skills charge ${n}% faster`],
  ['hp',n=>`+${n}% HP`],['thorns',n=>`strikes back for ${n}%`],['splash',n=>`+${n}% splash`],['finish',n=>`fells foes under ${n}% HP`],['ward',n=>`takes ${n}% less damage`],['rallyDmg',n=>`nearby heroes +${n}% damage`],
];
const POTENTIAL_COST = [20, 50, 110, 200, 340];   // Insight per node, by depth (a whole path is 720, and a hero follows two)
const POTENTIAL_PATHS = 2;   // how many paths a hero may take past the first node
const INSIGHT = { kill:1, boss:20, wave:3, region:10, talk:0.4, talkAll:0.16 };   // earned by the hero that lands the blow / every hero on the field; talk = a share of the next node (talkPay()), for one hero / for each
// Practice lessons (js/lessons.js): a minute on a practice road with your own heroes' faces, at campaign rules and prices.
// heroes: at [x,y], sp when you have no such hero yet; wave: [role, count]; hp: foe HP x. steps: text(X) (X.a / X.b are the
// heroes, {icon} tokens work), el: selectors to light up, the first one on screen wins; done: the event that completes it, if
// when(d, X) holds; pick: hero to select; drag: show the drag; wave: the wave may start; sigils: paid when it completes;
// gold / ins: topped up to this much, so nobody gets stuck. offer(): when the campaign offers it, cast() and pitch() (words) or road() (a picture) what
// that card shows. facts(): the guide, [icon, headline, detail]. next(): the player's own next step. Read numbers from the
// tables, never type them here.
const LESSONS = {
  merge:{ name:'Multiclassing', icon:'rings', sub:'Two heroes become one, and keep everything.', gold:400, hp:1.6,
    heroes:[{at:[220,182], sp:'human', cls:['wizard'], level:MERGE_RULES[2].level}, {at:[320,182], sp:'elf', cls:['druid'], level:MERGE_RULES[2].level-1}],
    wave:[['grunt',9],['swarm',10]],
    steps:[
      { text:X=>`Two different classes can become one hero, once both are Lv${MERGE_RULES[2].level}. Train ${X.b.look.name}.`, pick:'b', el:['#bUp'], gold:300, done:'level', when:(d,X)=>X.b.level>=MERGE_RULES[2].level },
      { text:X=>cardHas('#mcGo')?'See what you gain, then confirm.':cardHas('.mcRow')?'Pick the partner.':cardHas('.opt')?`Pick an ability for ${X.b.look.name}. The new hero keeps it.`
          :`Drag ${X.b.look.name} onto ${X.a.look.name}, or tap Multiclass.`, el:['#mcGo','.mcRow','#bFuse'], drag:true, gold:MERGE_RULES[2].gold, done:'fuse' },
      { text:()=>S.waveActive?'Watch: fire that splashes and frost that slows, from one hero.':'One hero, both trades, and a free place in the party. Start the wave.', el:['#bWave'], wave:true, done:'clear' },
    ],
    offer:()=>!Object.keys(P.codex).length && mergePairs().length>0, cast:()=>mergePairs()[0],
    pitch:(a,b)=>`${a.look.name} and ${b.look.name} can become one hero who does both jobs. It is the strongest thing you can do with two heroes.`,
    facts:()=>[
      ['rings','Two classes, both at the right level',Object.entries(MERGE_RULES).slice(0,3).map(([n,r])=>`${n} classes: Lv${r.level}, ${r.gold}{coin}`).join(' · ')],
      ['star','Nothing is lost','The new hero keeps every class, ability and skill, and leaves a free place in the party.'],
      ['anvil',`Stop the helper at Lv${MERGE_RULES[2].level}`,'The new hero keeps the higher of the two levels, so put your gold into one of them.'],
      ['flag','Lead with the play style you want',`The lead keeps its species, gift and paths. The other's gift comes along weaker. A path the helper has opened can be followed too, so buy its first node (${POTENTIAL_COST[0]}{orb}) before you merge. Your main character always leads.`],
      ['book','Choose the first pair with care','Each pair has its own perk, and a hero keeps the perk of its first pair for good.'],
    ],
    next:()=>{ const [a,b]=mergePairs()[0]||[]; if(!a) return 'Post a second hero and give it a class your first one does not have (Lv3).';
      const lv=mergeLevel(a,b), low=[a,b].filter(t=>t.level<lv), A=a.look.name, B=b.look.name, c=fuseCost(a,b);
      const path=a.sp!==b.sp && SPECIES[b.sp].routes.filter(r=>POTENTIAL[r].sp), open=path && !path.some(r=>b.pot?.[r]) && (b.ins|0)>=POTENTIAL_COST[0];   // the helper could bring a species path along
      if(!low.length && open) return `Open ${path.map(r=>POTENTIAL[r].name).join(' or ')} on ${B}'s Growth tab so ${A} can keep that path, then drag ${B} onto ${A}.`;
      return low.length?`Train ${low.map(t=>`${t.look.name} (Lv${t.level})`).join(' and ')} to Lv${lv}, then drag ${B} onto ${A}.`:S.gold<c?`Save ${c}{coin}, then drag ${B} onto ${A}.`:`${A} and ${B} are ready: drag one onto the other.`; } },
  ascend:{ name:'Ascension', icon:'sigil', sub:'How a hero grows past the level cap.', gold:300, hp:1.4,
    heroes:[{at:[260,182], sp:'human', cls:['wizard'], level:6}],
    wave:[['grunt',12],['swarm',6]],
    steps:[
      { text:X=>`${X.a.look.name} is Lv${levelCap(X.a)}, the most a ${rankOf(X.a).name} can reach. Ranks lift that cap. Tap Ascend.`, pick:'a', el:['#bUp'], done:'sheet' },
      { text:()=>S.waveActive?'Kills also give the hero Insight. You will spend it in a moment.':cardHas('#shAscend')?'The next rank needs sigils. Clearing regions pays them. Close the sheet to go and earn some.':'Hold this road to earn your sigils. Start the wave.',
        el:['#shClose','#bWave'], wave:true, sigils:SIGIL_GAIN.region, done:'clear' },
      { text:()=>`Region held: +${SIGIL_GAIN.region}{sigil}. Level, sigils and gold are all there. ${cardHas('#shAscend')?'Ascend!':'Tap Ascend.'}`, pick:'a', el:['#shAscend','#bUp'], gold:ASCENSION[1].gold, done:'ascend' },
      { text:X=>`The rank is the door, the new levels are the prize. Train ${X.a.look.name} to Lv${ASCENSION[0].cap+2} and watch the DPS.`, pick:'a', el:['#shTrain','#bUp'], gold:600, done:'level', when:(d,X)=>X.a.level>=ASCENSION[0].cap+2 },
      { text:X=>`${X.a.look.name} earned Insight by fighting. Spend it on a path. You can follow two, and change them later.`, pick:'a', ins:POTENTIAL_COST[0]*2, el:['#paneGrowth .pot .buy.can','.tabs [data-tab="growth"]','#bSheet'], done:'potential' },
    ],
    offer:()=>!S.towers.some(t=>t.rank) && G.sigils>=ASCENSION[1].sigils && (S.towers.some(canAscend) || S.regionIdx>=2 || G.phase>1),
    cast:()=>[growthPick()],
    road:a=>{ const at=a.rank|0, n=nextRank(a)?.sigils;
      return `<div class="road" role="img" aria-label="Highest level: ${ASCENSION.map(r=>`${r.name} ${r.cap}`).join(', ')}. ${esc(a.look.name)} is ${ASCENSION[at].name}.">${ASCENSION.map((r,i)=>`<div class="${i<=at?'':i===at+1?'nx':'far'}" style="--rc:${r.color}"><span>${r.cap}</span><b>${r.name}</b>${i===at?'<em>now</em>':i===at+1?'<em>next</em>':''}</div>`).join('')}</div>
      ${n?`<div class="pay">${ic('sigil')}<span>${n} sigils</span><em>${ic('check')}Ready</em></div>`:''}`; },
    facts:()=>{ const [n,a]=ASCENSION, all=ASCENSION.reduce((s,r)=>s+(r.sigils||0),0), phase=REGIONS.length*SIGIL_GAIN.region+REGIONS.filter(r=>r.stronghold).length*SIGIL_GAIN.stronghold;
      return [
      ['star','The new levels are the prize',`${a.name} gives +${Math.round((a.mul-1)*100)}% damage. The ${a.cap-n.cap} levels it opens give +${Math.round((levelMul(a.cap)/levelMul(n.cap)-1)*100)}%. Keep training after you ascend.`],
      ['sigil','Back one or two heroes',`A phase pays ${phase}{sigil}, plus ${SIGIL_GAIN.laurel} for each Heroic laurel. One hero needs ${all} to reach ${ASCENSION[ASCENSION.length-1].name}.`],
      ['rings','Multiclass your best hero first',`Levels lift every class at once. A third class needs both heroes at Lv${MERGE_RULES[3].level}, so both must ascend. When they merge, the lower rank's sigils come back.`],
      ['orb','Spend Insight as it comes','It goes to whoever lands the kill, and it buys nothing but steps on a path. Even a Novice can open the first node of each path.'],
    ]; },
    next:()=>{ const t=growthPick(); if(!t) return 'Post a hero and train it. The one who fights most is the one to ascend.';
      const n=t.look.name, miss=ascNeeds(t).find(q=>q.have<q.need); if(potReady(t)) return `${n} has Insight to spend: open the Sheet, then Growth.`; if(!nextRank(t)) return `${n} holds the highest rank. Back a second hero.`;
      return !miss?`${n} is ready: Ascend now.`:miss.k==='level'?`Train ${n} from Lv${t.level} to Lv${miss.need}, the cap for a ${rankOf(t).name}.`:miss.k==='sigils'?`${n} needs ${miss.need-miss.have} more {sigil}. The next region pays ${SIGIL_GAIN.region}.`:`Save ${miss.need}{coin} for ${n}.`; } },
};
const NAMES = ['Aria','Bram','Corin','Dara','Eryn','Finn','Galen','Hilde','Ivo','Jora','Kael','Lira','Milo','Nessa',
  'Orin','Pip','Quill','Rowan','Sable','Tamsin','Ulric','Vex','Wren','Yara','Zane','Brenna','Tobin','Ysolde'];

