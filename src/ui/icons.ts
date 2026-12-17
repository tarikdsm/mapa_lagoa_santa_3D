const paths:Record<string,string>={
  book:'M12 5Q7.5 2 2 4v15q5-2 10 1 5-3 10-1V4Q17 2 12 5v15M5 8q2-.5 4 .35M5 11q2-.5 4 .35M15 8q2-.85 4-.35',
  share:'M9.5 13.5a4.5 4.5 0 0 0 6.4 0l4-4a4.5 4.5 0 0 0-6.4-6.4l-2.2 2.2M14.5 10.5a4.5 4.5 0 0 0-6.4 0l-4 4a4.5 4.5 0 0 0 6.4 6.4l2.2-2.2',
  search:'M20.5 20.5 16 16 M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 0 1 15 0',
  cross:'M5 5 19 19 M19 5 5 19',
  expand:'M3 9V4a1 1 0 0 1 1-1h5 M15 3h5a1 1 0 0 1 1 1v5 M21 15v5a1 1 0 0 1-1 1h-5 M9 21H4a1 1 0 0 1-1-1v-5',
  shrink:'M3 9h6V3 M15 3v6h6 M3 15h6v6 M15 21v-6h6',
  layers:'m12 3 10 5.6L12 14 2 8.6 12 3ZM2 12.4 12 18l10-5.6M2 16.5l10 5.6 10-5.6',
  sun:'M17.1 12a5.1 5.1 0 1 1-10.2 0 5.1 5.1 0 0 1 10.2 0ZM12 1.5v2M12 20.5v2M1.5 12h2M20.5 12h2M4.5 4.5l1.6 1.6M17.9 17.9l1.6 1.6M19.5 4.5l-1.6 1.6M6.1 17.9l-1.6 1.6',
  moon:'M21.5 13.58A9.48 9.48 0 0 1 10.42 2.5 9.5 9.5 0 1 0 21.5 13.58Z',
  sunset:'M2 16h20M5 20h14M6 16a6 6 0 0 1 12 0M12 3v3M3 7l2.2 2.2M21 7l-2.2 2.2',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 4.57 2.56c-1.4.83-1.57 1.19-1.57 2.24M12 17.5h.01',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v6M12 7h.01',
  plus:'M12 5v14M5 12h14',
  minus:'M5 12h14',
  orbit:'M15.16 11.94a3.17 3.17 0 1 1-6.34 0 3.17 3.17 0 0 1 6.34 0M17.2 5.56c-3-.6-7.17.69-10.46 3.37S1.4 14.39 2.5 16.71c1.23 2.58 6.83 2.42 12.01-.23 4.93-2.51 8.4-6.66 6.68-9.25M16.8 2.9l2.7 2-2.64 2.62',
  fly:'M21.4 2.64 13.52 21l-2.3-7.84L3 10.9l18.4-8.26ZM11.22 13.16 21 3',
  walk:'M15.6 4a1.9 1.9 0 1 1-3.8 0 1.9 1.9 0 1 1 3.8 0ZM7 12l1.49-3.35 4.01-1.51 3.25 3.86L19 12M12.5 7.14l-2 7.36 4 2.53L16 22M9.5 17l-3.7 5',
  tour:'M8 5.9a1 1 0 0 1 1.48-.88l9.89 6.12a1 1 0 0 1 0 1.72L9.48 19A1 1 0 0 1 8 18.1V5.9Z',
  pause:'M8 5v14M16 5v14',
  pin:'M19.45 9.8c0 5.21-7.45 11.79-7.45 11.79S4.55 15 4.55 9.8a7.45 7.45 0 1 1 14.9 0ZM14.6 9.5a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 1 1 5.2 0Z',
  spot:'M19.75 12a7.75 7.75 0 1 1-15.5 0 7.75 7.75 0 0 1 15.5 0ZM12 1v4M23 12h-4M12 23v-4M1 12h4M14.18 12a2.18 2.18 0 1 1-4.36 0 2.18 2.18 0 0 1 4.36 0Z',
  map:'m2.5 6.5 6-3 7 3 6-3v14l-6 3-7-3-6 3v-14ZM8.5 3.5v14M15.5 6.5v14',
  ruler:'m2.2 15.9 13.7-13.7 5.9 5.9L8.1 21.8l-5.9-5.9ZM6 12.2l2.1 2.1M9.1 9.1l2.1 2.1M12.3 6l2.1 2.1',
  panorama:'M3 4.6C8 7 16 7 21 4.6v14.8C16 17 8 17 3 19.4V4.6ZM3 15l4.5-4.5 5.14 4.64 3.78-3.73L21 16M15 9.5h.04',
  arrow:'M4 12h16M13 5l7 7-7 7',
  external:'M14 3h7v7M21 3 10 14M10 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-5',
  back:'m14.5 5-7 7 7 7',
  next:'m9.5 5 7 7-7 7',
  down:'m6 9 6 6 6-6',
  check:'M4 12.5 9 17.5 20 6.5',
  home:'M2 11 12 2.8l10 8.2M5.4 8.4V21h13.2V8.4M10 21v-6h4v6',
  terrain:'M1.5 19.5 9.5 4l5.4 10 2.7-4.8L23 19.5H1.5ZM6.3 10.25l2.49 1.41 2.08-2.46 2.17 1.8',
  road:'M4 22 8 2M16 2l4 20M12 3v2.33M12 9v3M12 17v4',
  building:'M3 21h18M5 21V3h10v18M15 9h4v12M8.5 7h3M8.5 11.35h3M8.5 15.5h3',
  tree:'m12 2 6 8h-2l4 7H4l4-7H6l6-8ZM12 17v5',
  detail:'M3 21h18M7 21V4h10M13 4v3h7V4h-7M13 12h7M17 12v9',
  water:'M2 7q2.5-3 5 0t5 0 5 0 5 0M2 12q2.5-3 5 0t5 0 5 0 5 0M2 17q2.5-3 5 0t5 0 5 0 5 0',
  camera:'M4 7h4l2-3h4l2 3h4a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  copy:'M9 9h12v12H9zM15 6V3H3v12h3',
  undo:'M5 5 2 9l3 4M2 9h12a6 6 0 1 1 0 12H9',
  profile:'M3 3v18h18M5 15l4-5 4 3 7-8',
  eye:'M2 12q10-15 20 0-10 15-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  hide:'m3 3 18 18M4.66 7.5 2 12q5.72 7.88 12.83 6.23M10 5.5q6.33-1.3 12 6.5l-2.42 3.1',
  route:'M6 20a2.45 2.45 0 1 1 0-4.9A2.45 2.45 0 1 1 6 20ZM18 8.9A2.45 2.45 0 1 1 18 4a2.45 2.45 0 0 1 0 4.9ZM8.4 17.6h9a2.8 2.8 0 1 0 0-5.6H7a2.8 2.8 0 1 1 0-5.6h8.5',
  download:'M12 3v12M7 10l5 5 5-5M3.5 15v5.5h17V15'
}
export function icon(name:string,size=20){
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.82" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]??paths.info}"/></svg>`
}
export const logo=`<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" fill="none">
  <defs><clipPath id="round"><circle cx="24" cy="24" r="22"/></clipPath></defs>
  <g clip-path="url(#round)">
  <circle cx="24" cy="24" r="22" fill="#21434b"/>
  <circle cx="29" cy="15" r="7.4" fill="#ffc883"/>
  <path d="M-2 25 12 12l17 12 10-6 10 7v21H-2Z" fill="#8fc6ae"/>
  <path d="M-5 26q23-12 55 2v23H-5Z" fill="#255d61"/>
  <path d="M-2 26q17-5 28 0t25 0M1 31q13-5 24.3 0t24 0M1 36q13-5 24.3 0t21 0M0 41q14-5 25.3 0t22 0" stroke="#9aebdc" stroke-width="2.47"/>
  </g></svg>`
export function addIcons(root:ParentNode=document){
  root.querySelectorAll<HTMLElement>('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon!,Number(e.dataset.size??20)))
}
