const icons = {
  heart: '<path d="M20.6 5.6a5.35 5.35 0 0 0-7.6 0l-1 1-1-1a5.37 5.37 0 0 0-7.6 7.6l8.6 8.1 8.6-8.1a5.35 5.35 0 0 0 0-7.6Z"/>',
  timer: '<circle cx="12" cy="13.8" r="8.25"/><path d="M9.6 2h4.8M12 2v3.4m6.1 2.3 1.8-1.9M12 9.4v4.4l2.9 1.7"/>',
  expand: '<path d="M3 9V4a1 1 0 0 1 1-1h5m6 0h5a1 1 0 0 1 1 1v5m0 6v5a1 1 0 0 1-1 1h-5m-6 0H4a1 1 0 0 1-1-1v-5"/>',
  shrink: '<path d="M9 3v6H3m12-6v6h6M3 15h6v6m12-6h-6v6"/>',
  play: '<path fill="currentColor" stroke="none" d="M5 4.55c0-1.62 1.55-2.42 2.93-1.61l12.1 7.34c1.5.84 1.5 2.6 0 3.46l-12.1 7.32C6.55 21.88 5 21.1 5 19.45Z"/>',
  pause: '<g fill="currentColor" stroke="none"><rect x="5" y="3" width="5.1" height="18" rx="1.5"/><rect x="14" y="3" width="5.1" height="18" rx="1.5"/></g>',
  sliders: '<path d="M2 5h3m4 0h13M2 12h13m4 0h3M2 19h6m4 0h10"/><circle cx="7" cy="5" r="2"/><circle cx="17" cy="12" r="2"/><circle cx="10" cy="19" r="2"/>',
  shuffle: '<path d="M2.1 6h2.4c5.9 0 7.9 12 13.5 12h4m-3.3-3.4L22 18l-3.3 3.4M2 18h2c2.3 0 3.9-1.7 5.2-3.5M14 9.4C15.1 7.6 16.5 6 18.6 6H22m-3.3-3.3L22 6l-3.3 3.4"/>',
  left: '<path d="m14.5 5-7 7 7 7"/>',
  right: '<path d="m9.5 5 7 7-7 7"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  reset: '<path d="M3 4v6h6M3 10a9 9 0 1 1 1.6 8"/>',
  download: '<path d="M12 2v13m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M5.4 6l.8 14a1 1 0 0 0 1 1h9.6a1 1 0 0 0 1-1l.8-14m-9 4v7m4.8-7v7"/>',
  master: '<path d="M3 9h4l5-4.5v15L7 15H3zM16 8a6 6 0 0 1 0 8m2.7-11a10 10 0 0 1 0 14"/>',
  muted: '<path d="M3 9h4l5-4.5v15L7 15H3zM16 10l5 5m0-5-5 5"/>',
  lake: '<path d="M2 9q2.5 2.5 5 0t5 0 5 0 5 0M2 14q2.5 2.5 5 0t5 0 5 0 5 0M2 19q2.5 2.5 5 0t5 0 5 0 5 0"/>',
  wind: '<path d="M2 8h8a2.7 2.7 0 1 0-2.7-2.7M2 12h17a2.9 2.9 0 1 0-2.9-2.9M4 16h9a2.5 2.5 0 1 1-2.5 2.5"/>',
  fire: '<path d="M12.2 2C16 7 21 10 20 15.5a8.15 8.15 0 0 1-16-.5c-.4-2.6.9-5 2.6-7 .2 2.5 1.5 3.6 2.2 3.9C8.6 7.5 12 6 12.2 2Z"/><path d="M9.8 21c-2.9-3.2 1-6.4 2.4-8.6 1.2 2.3 5.4 5.4 2.1 8.6"/>',
  rain: '<path d="M5 15a5 5 0 0 1 .1-9.5A6 6 0 0 1 16 7a4.1 4.1 0 1 1 3.4 7.5M10 13l-3 7m8-7-3 7m7-3-1.5 3.5"/>',
  birds: '<path d="M2 18q4-2 6-8t6-6 4 3l4 1-4 2q0 8-9 8H2l3 3 4-3m-2-3 5-4"/><circle cx="14.7" cy="7" r=".45" fill="currentColor"/>',
  crickets: '<path d="M20.3 15A9 9 0 0 1 9 3.8 9.1 9.1 0 1 0 20.3 15ZM16 2v6m-3-3h6m2 4v3m-1.5-1.5h3"/>',
  brook: '<path d="M19.6 14a7.6 7.6 0 0 1-15.2 0C4.4 9.5 9 6 12 2c3 4 7.6 7.5 7.6 12ZM8 14q.3 3 3 3.6"/>',
  waves: '<path d="M2 16q4 0 6-6c2-6 10-8 13-1-5-2-8 5-2 7h3M2 20q2.5 1.8 5 0t5 0 5 0 5 0"/>'
};
function icon(key) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + icons[key] + '</svg>';
}
