'use strict';
/* Small line icons, drawn on a 20 x 20 grid. */
const ICONS={
sun:'<circle cx="10" cy="10" r="3.4"/><path d="M10 2.6v1.6M10 15.8v1.6M2.6 10h1.6M15.8 10h1.6M4.8 4.8l1.1 1.1M14.1 14.1l1.1 1.1M15.2 4.8l-1.1 1.1M5.9 14.1l-1.1 1.1"/>',
flower:'<circle cx="10" cy="7.4" r="1.7"/><path d="M10 5.7c-1.6-3.6 1.6-3.6 0 0M11.7 7.4c3.6-1.6 3.6 1.6 0 0M8.3 7.4c-3.6 1.6-3.6-1.6 0 0" transform="translate(0 0)"/><path d="M10 9.1v8.3M10 15.4c-3 0-4-1.4-4.2-3 2.6 0 4 1 4.2 3zM10 16.6c2.6 0 3.8-1.1 4-2.6-2.4 0-3.8.9-4 2.6z"/><circle cx="10" cy="4.2" r="1.8"/><circle cx="13.2" cy="7.4" r="1.8"/><circle cx="6.8" cy="7.4" r="1.8"/>',
chart:'<path d="M3 17h14M5.5 13.8V9.5M10 13.8V4M14.5 13.8V7"/>',
paw:'<path d="M10 10.2c-2.4 0-4.4 2.3-4.4 4.2 0 1.4 1 2 2.1 2 .9 0 1.5-.4 2.3-.4s1.4.4 2.3.4c1.100 0 2.100-.6 2.100-2 0-1.900-2-4.200-4.400-4.200z"/><ellipse cx="7.600" cy="5.400" rx="1.500" ry="2"/><ellipse cx="12.400" cy="5.400" rx="1.500" ry="2"/><ellipse cx="4" cy="9.200" rx="1.300" ry="1.700"/><ellipse cx="16" cy="9.200" rx="1.300" ry="1.700"/>',
bell:'<path d="M10 3a4.600 4.600 0 0 0-4.600 4.600c0 3.900-1.700 5.200-1.700 6.200h12.600c0-1-1.700-2.300-1.700-6.200A4.600 4.600 0 0 0 10 3zM8.300 16.300a1.800 1.800 0 0 0 3.400 0"/>',
phone:'<path d="M6 6v9.600A1.400 1.400 0 0 0 7.400 17h5.200a1.400 1.400 0 0 0 1.400-1.400V14M6.300 3.500A1.400 1.400 0 0 1 7.400 3h5.200A1.400 1.400 0 0 1 14 4.400v6.400M3.500 3.500l13 13"/>',
ghost:'<path d="M4.500 17V9.500a5.500 5.500 0 0 1 11 0V17l-2.200-1.700L11.600 17 10 15.300 8.400 17l-1.700-1.700z"/><circle cx="10" cy="9.300" r="1.900"/>',
check:'<path d="M5 10.500l3.300 3.300L15 6.800"/>',plus:'<path d="M10 5v10M5 10h10"/>',
gear:'<path d="M3 6h7M14 6h3M3 14h3M10 14h7"/><circle cx="12" cy="6" r="2"/><circle cx="8" cy="14" r="2"/>',
drop:'<path d="M10 3c2.700 3.200 4.600 5.500 4.600 8.300a4.600 4.600 0 0 1-9.200 0C5.400 8.500 7.300 6.200 10 3zM7.900 11.700A2.200 2.200 0 0 0 10 13.900"/>',
eye:'<path d="M2.500 10S5.300 5 10 5s7.500 5 7.500 5-2.800 5-7.500 5-7.500-5-7.500-5z"/><circle cx="10" cy="10" r="2.200"/>',
stretch:'<circle cx="10" cy="4.300" r="1.700"/><path d="M4 4.500l3.500 4h5l3.500-4M7.500 8.500l.5 4-1.500 5M12.500 8.500l-.5 4 1.500 5M8 12.500h4"/>',
timer:'<circle cx="10" cy="11.200" r="5.800"/><path d="M10 8v3.400l2 1.300M8.200 2.800h3.600"/>',
moon:'<path d="M16.300 11.900A6.700 6.700 0 1 1 8.100 3.700a5.300 5.300 0 0 0 8.200 8.200z"/>',
screen:'<rect x="2.800" y="4" width="14.400" height="9.400" rx="1.600"/><path d="M10 13.400v3M7 16.400h6"/>',
flame:'<path d="M10 2.800c.5 2.800 4.500 4.300 4.500 8.700a4.500 4.500 0 0 1-9 0c0-1.900.9-3 1.700-3.900.3 1.200.8 1.700 1.500 1.900-.4-2.500-.1-4.900 1.300-6.700z"/>',
spark:'<path d="M10 3l1.700 5.300L17 10l-5.300 1.700L10 17l-1.700-5.300L3 10l5.300-1.700z"/>',
hand:'<path d="M7 10V4.700a1.200 1.200 0 0 1 2.400 0V9M9.400 8.800V7.600a1.200 1.200 0 0 1 2.400 0V9.300M11.800 9.200v-.6a1.200 1.200 0 0 1 2.300 0v4.200c0 2.700-1.700 4.400-4.200 4.400-2 0-3-.9-4-2.700L4.300 11.800c-.6-1.200 1-2 1.700-1l1 1.400"/>',
can:'<path d="M6.500 8h7v6.800a1.400 1.400 0 0 1-1.400 1.400H7.900a1.400 1.400 0 0 1-1.400-1.400zM6.500 12L2.800 7.500M1.800 8.400l2-1.700M13.500 9.500c4 0 4 5 0 5M8 8c0-3.300 4-3.300 4 0"/>',
tidy:'<path d="M4.500 10a5.500 5.500 0 1 0 1.700-4M4.300 3.500v3.200h3.200"/>',
x:'<path d="M6 6l8 8M14 6l-8 8"/>',lock:'<rect x="5" y="9" width="10" height="7.500" rx="1.800"/><path d="M7 9V6.700a3 3 0 0 1 6 0V9"/>'};
const icon=n=>`<svg class="ic" viewBox="0 0 20 20" aria-hidden="true">${ICONS[n]}</svg>`;
/* the four plants of the garden as little drawings, for cards */
const petals=(n,f)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${360/n*i})">${f}</g>`).join('');
const BLOOM={
water:`<path d="M28 80V34" stroke="#6aa55a" stroke-width="3"/><path d="M28 62c-10 0-15-5-16-12 10 0 15 5 16 12zM28 70c9 0 14-4 15-11-9 0-14 4-15 11z" fill="#7dbb6b"/><g transform="translate(28 24)">${petals(12,'<ellipse cy="-13" rx="4" ry="8" fill="#f7c545"/>')}<circle r="8.500" fill="#7a4a28"/><circle r="5" fill="#5b341b"/></g>`,
eye:`<path d="M28 80V34" stroke="#6aa55a" stroke-width="3"/><path d="M28 64c-10 0-15-5-16-12 10 0 15 5 16 12z" fill="#7dbb6b"/><g transform="translate(28 24)">${petals(5,'<path d="M0 0C-12-6-10-20 0-20S12-6 0 0z" fill="#f08bb0"/><path d="M0-3v-10" stroke="#d9628f" stroke-width="1.500"/>')}<circle r="4.500" fill="#b52763"/><path d="M0 0l8-9" stroke="#ffd95e" stroke-width="3" stroke-linecap="round"/></g>`,
stretch:`<path d="M28 80V34" stroke="#6aa55a" stroke-width="3"/><path d="M28 76C16 70 13 58 14 46c9 6 14 16 14 30zM28 76c11-5 15-14 14-24-8 5-13 13-14 24z" fill="#7dbb6b"/><path d="M14 14c4 1 6 4 7 6 1-5 4-9 7-11 3 2 6 6 7 11 1-2 3-5 7-6 2 14-4 24-14 24S12 28 14 14z" fill="#f6a56f"/><path d="M28 9c-6 6-7 20 0 29 7-9 6-23 0-29z" fill="#f9c29b"/>`,
focus:`<path d="M28 80V22M18 80l-3-46M38 80l3-46" stroke="#7bae74" stroke-width="2.500"/>${[[28,8,7],[14,22,5],[42,22,5]].map(([x,y,n])=>Array.from({length:n},(_,i)=>`<ellipse cx="${x-3.500}" cy="${y+i*5.500}" rx="4.500" ry="3.400" fill="#a58ae6"/><ellipse cx="${x+3.500}" cy="${y+2+i*5.500}" rx="4.500" ry="3.400" fill="#8a6dd6"/>`).join('')).join('')}`,
escape:`<g transform="translate(28 50)"><path d="M-19 30V0a19 19 0 0 1 38 0v30l-6.500-5-6 5-6.500-5-6.500 5-6-5z" fill="#7a4aa8"/><circle cy="1" r="9.500" fill="#fff"/><circle cx="2" cy="2" r="4.500" fill="#3b1d2a"/><path d="M-10 15h20l-3 6-3.500-4-3.500 4-3.500-4-3.500 4z" fill="#3b1d2a"/><path d="M-13-19l-4-9 10 5zM13-19l4-9-10 5z" fill="#5b2a8a"/></g>`};
const bloomPic=k=>`<svg viewBox="0 0 56 80" fill="none" aria-hidden="true">${BLOOM[k]}</svg>`;
