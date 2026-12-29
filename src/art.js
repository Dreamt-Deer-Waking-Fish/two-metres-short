import {artURL} from './assets.js'
const shapes={
 arrow:'M3 12h17m-7-7 7 7-7 7',back:'M21 12H4l7-7m-7 7 7 7',next:'m9 5 7 7-7 7',prev:'m15 5-7 7 7 7',down:'m5 9 7 7 7-7',check:'m4 12 5 5L20 6',hint:'M9 17c0-3-4-4-4-8a7 7 0 1 1 14 0c0 4-4 5-4 8ZM10 21h4M12 17v-6m-2-1 2 1 2-1',close:'M6 6l12 12M18 6 6 18',reset:'M4 4v6h6M4 10a8.5 8.5 0 1 1 .5 6',play:'M7 4v16l13-8Z',pause:'M7 4v16M16 4v16',plus:'M4 12h16M12 4v16',minus:'M4 12h16',lock:'M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',book:'M3 5q4-2 9 1 5-3 9-1v15q-4-2-9 0-5-2-9 0ZM12 6v14',
 star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',copy:'M8 9h12v12H8ZM4 15V4h11',print:'M7 9V3h10v6M6 17H3V9h18v8h-3M7 14h10v7H7ZM18 12h.1',share:'M12 16V3m-5 5 5-5 5 5M4 12v9h16v-9',volume:'M3 9h4l5-5v16l-5-5H3Zm13-1q4 4 0 8m3-11q6 7 0 14',muted:'M3 9h4l5-5v16l-5-5H3Zm13 1 5 5m0-5-5 5',
 eye:'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0',pin:'M17 3l4 4-3 1-3 5v5l-9-9h5l5-3ZM10 14l-7 7',ruler:'M2 16 16 2l6 6-14 14ZM6 12l3 3m0-6 2 2m1-5 3 3',globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20m-10 10q-8-10 0-20 8 10 0 20',menu:'M4 6h16M4 12h16M4 18h16',scissors:'M9 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0M9 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0M9 9l12 10M9 15 21 4',edit:'M4 20l1-5L17 3l4 4L9 19ZM14 6l4 4',
 spark:'M11 3q0 8 8 9-8 1-8 9-1-8-9-9 8-1 9-9Zm8-2v6m-3-3h6',flag:'M5 22V4c5-5 9 5 15 0v11c-6 5-10-5-15 0',map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15',motion:'M2 8h6M2 16h6M4 12h4M20 12a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0',
 settings:'M4 6h4m4 0h8M4 12h9m4 0h3M4 18h3m4 0h9M8 6a2 2 0 1 0 4 0 2 2 0 0 0-4 0m5 6a2 2 0 1 0 4 0 2 2 0 0 0-4 0M7 18a2 2 0 1 0 4 0 2 2 0 0 0-4 0',
 home:'M2 11 12 3l10 8M5 10v11h5v-7h4v7h5V10',
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M16 8l-2 6-6 2 2-6z',
 expand:'M4 10V4h6m4 0h6v6m0 4v6h-6M4 14v6h6', shrink:'M10 4v6H4m10-6v6h6M4 14h6v6m4 0v-6h6',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2.2Q12 12 12 14m0 3h.01',
 bookmark:'M6 3h12v18l-6-4-6 4Z',csv:'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4'
}
shapes.left=shapes.prev;shapes.right=shapes.next;
export const icon=(key)=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${shapes[key]||shapes.spark}"/></svg>`
export const pip=(line,pose="pip")=>`<div class="pip-aside"><img width="64" height="64" alt="" src="${artURL(pose)}"><div>${line}</div></div>`
export function threadMark(){
 return `<svg viewBox="0 0 56 48" width="46" height="42" aria-hidden="true" fill="none" stroke-linecap="round">
 <path d="M23 33Q34 46 42 37T54 39" stroke="#952e18" stroke-width="4"/>
 <g transform="rotate(-23,21,24)"><rect x="8" y="10" width="26" height="29" rx="5" fill="#853020"/>
 <path d="M9 15L32 14M9 20L33 18M9 24L32 23M9 30L33 26M10 34L33 31" stroke="#db472a" stroke-width="4"/>
 <path d="M11 13L27 13M10 19L28 17M10 23L27 22M9 28L29 25M11 32L27 30" stroke="#ff8853" stroke-width="1.3"/>
 <path d="M7 9H35M7 38H35" stroke="#8b4b27" stroke-width="8"/><path d="M7 8H35M7 37H35" stroke="#efb561" stroke-width="6"/>
 <path d="M7 7H33M7 36H33" stroke="#ffe19e" stroke-width="2"/></g></svg>`
}
