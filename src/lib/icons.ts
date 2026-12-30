// Simple monochrome icons (inherit text colour so they match the theme).
export const ICONS: Record<string, { label: string; svg: string }> = {
 "facebook": {
  "label": "Facebook",
  "svg": "<path d=\"M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8z\" fill=\"currentColor\" stroke=\"none\"/>"
 },
 "instagram": {
  "label": "Instagram",
  "svg": "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5.5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.4\" cy=\"6.6\" r=\"1.1\" fill=\"currentColor\" stroke=\"none\"/>"
 },
 "whatsapp": {
  "label": "WhatsApp",
  "svg": "<path d=\"M3.5 20.5l1.4-4.3A8.5 8.5 0 1 1 8 19.3z\"/><path d=\"M9 8.5c0 3.5 3 6.5 6.5 6.5l1.2-1.5-2-1-1 .7c-.9-.4-1.7-1.2-2.1-2.1l.7-1-1-2z\" fill=\"currentColor\" stroke=\"none\"/>"
 },
 "linkedin": {
  "label": "LinkedIn",
  "svg": "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"3.5\"/><circle cx=\"8\" cy=\"8\" r=\"1.2\" fill=\"currentColor\" stroke=\"none\"/><rect x=\"7\" y=\"10.5\" width=\"2\" height=\"6.5\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M11.5 10.5h2v1c.4-.7 1.2-1.2 2.3-1.2 2 0 2.7 1.2 2.7 3.2V17h-2v-3.2c0-1-.3-1.6-1.2-1.6-.9 0-1.6.6-1.6 1.8V17h-2z\" fill=\"currentColor\" stroke=\"none\"/>"
 },
 "indeed": {
  "label": "Indeed",
  "svg": "<circle cx=\"12.5\" cy=\"5\" r=\"2\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M10.5 9.5h3.2V18c0 2-1.2 3-3.2 3\" stroke-width=\"3\"/>"
 },
 "github": {
  "label": "GitHub",
  "svg": "<path d=\"M12 .3C5.4.3 0 5.7 0 12.3c0 5.3 3.4 9.8 8.2 11.4.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.200v3.300c0 .3.2.7.8.6A12 12 0 0 0 24 12.300C24 5.7 18.6.3 12 .3z\" fill=\"currentColor\" stroke=\"none\"/>"
 },
 "reddit": {
  "label": "Reddit",
  "svg": "<ellipse cx=\"12\" cy=\"14\" rx=\"8\" ry=\"5.5\"/><path d=\"M12 8.5l1-4.2 4 1\"/><circle cx=\"18.2\" cy=\"5.6\" r=\"1.2\"/><circle cx=\"4.4\" cy=\"11.4\" r=\"1.6\"/><circle cx=\"19.6\" cy=\"11.4\" r=\"1.6\"/><circle cx=\"9\" cy=\"13.5\" r=\"1.1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"15\" cy=\"13.5\" r=\"1.1\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M9.5 16.5c1.5 1 3.5 1 5 0\"/>"
 },
 "discord": {
  "label": "Discord",
  "svg": "<path d=\"M7 6c3-1.3 7-1.3 10 0l2.2 11c-2 1.6-4 2-5 2l-1-1.500h-3.400L9 19c-1 0-3-.4-5-2z\"/><circle cx=\"9.5\" cy=\"12.5\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"14.5\" cy=\"12.5\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/>"
 },
 "telegram": {
  "label": "Telegram",
  "svg": "<path d=\"M21 4L3 11l6 2 2 6 3-4 5 4z\"/><path d=\"M9 13L21 4\"/>"
 },
 "youtube": {
  "label": "YouTube",
  "svg": "<rect x=\"2\" y=\"5\" width=\"20\" height=\"14\" rx=\"4.5\"/><path d=\"M10 9l5 3-5 3z\" fill=\"currentColor\" stroke=\"none\"/>"
 },
 "x": {
  "label": "X / Twitter",
  "svg": "<path d=\"M5 4l14 16M19 4L5 20\" stroke-width=\"2.2\"/>"
 },
 "tiktok": {
  "label": "TikTok",
  "svg": "<path d=\"M14 4v10.500a3.5 3.5 0 1 1-3.5-3.500M14 4c0 2.5 2 4 4.5 4\"/>"
 },
 "snapchat": {
  "label": "Snapchat",
  "svg": "<path d=\"M12 3c3 0 5 2 5 5v3l2 2-2 1c0 2 2 3 3 3-1 1-3 1-4 1l-1 2-3-1-3 1-1-2c-1 0-3 0-4-1 1 0 3-1 3-3l-2-1 2-2V8c0-3 2-5 5-5z\"/>"
 },
 "pinterest": {
  "label": "Pinterest",
  "svg": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M11 20l1.8-7.500M10 10c1-2.5 5-2 5 1s-3 3.5-4 1.5\"/>"
 },
 "twitch": {
  "label": "Twitch",
  "svg": "<path d=\"M5 3h15v10l-4 4h-4l-3 3v-3H5z\"/><path d=\"M11 7v4M15 7v4\"/>"
 },
 "medium": {
  "label": "Medium",
  "svg": "<circle cx=\"7.5\" cy=\"12\" r=\"4.5\"/><ellipse cx=\"16\" cy=\"12\" rx=\"2.5\" ry=\"4.5\"/><path d=\"M21 7.500v9\"/>"
 },
 "email": {
  "label": "Email",
  "svg": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2.5\"/><path d=\"M3.5 7l8.5 6 8.5-6\"/>"
 },
 "website": {
  "label": "Website",
  "svg": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><ellipse cx=\"12\" cy=\"12\" rx=\"4\" ry=\"9\"/><path d=\"M3 12h18\"/>"
 },
 "phone": {
  "label": "Phone",
  "svg": "<path d=\"M6 3l3 1 1 4-2 1.500a11 11 0 0 0 6.5 6.500L16 14l4 1 1 3c-1 2-3 3-5 3C9 21 3 15 3 8c0-2 1-4 3-5z\"/>"
 }
};

export const iconSvg = (key: string | null | undefined, size = 20) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[key ?? '']?.svg ?? ICONS.website.svg}</svg>`;
