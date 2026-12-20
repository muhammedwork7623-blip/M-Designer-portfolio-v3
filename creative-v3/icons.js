const paths={
 down:'M12 3v18m-7-7 7 7 7-7',up:'M12 21V3m-7 7 7-7 7 7',open:'M4 20 20 4M5 4h15v15',
 arrow:'M3 12h18m-8-8 8 8-8 8',menu:'M2 8h20M2 16h14',close:'M5 5l14 14M19 5 5 19',
 search:'M17 17l5 5M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0',pause:'M8 5v14M16 5v14',play:'M6 4v16l13-8Z',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',full:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
 mail:'M2 5h20v14H2zM2 5l10 8L22 5',chev:'M6 9l6 6 6-6',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
}
export const ico=(k,cls='')=>`<svg class="ico ${cls}" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`
export const asterisk=`<svg class="star" aria-hidden="true" viewBox="0 0 40 40">${Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30} 20 20)" fill="currentColor" d="M18.4 1h3.2l-.5 16h-2.2Z"/>`).join('')}</svg>`
