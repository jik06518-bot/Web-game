const glyphs: Record<string, string> = {
  A: "M0 94 13 0H53L66 94H41L39 77H26L24 94ZM27 59H38L33 16Z",
  S: "M0 84V63H23V75H36V56L0 41V10L11 0H50L60 10V30H36V19H24V31L60 46V83L49 94H10Z",
  T: "M0 0H60V21H42V94H18V21H0Z",
  R: "M0 94V0H51L61 10V46L51 54L65 94H39L27 59H24V94ZM24 19V41H37V19Z",
  L: "M0 0H24V73H57V94H0Z",
  B: "M0 94V0H51L61 10V38L52 46L62 54V84L52 94ZM24 18V37H37V18ZM24 55V76H38V55Z",
  E: "M0 0H55V20H24V37H50V56H24V74H56V94H0Z",
  K: "M0 0H24V36L39 0H65L44 45L67 94H40L24 56V94H0Z",
};
const line = (word: string, offsets: number[]) =>
  [...word]
    .map(
      (c, i) =>
        '<path transform="translate(' +
        offsets[i] +
        ' 0)" d="' +
        glyphs[c] +
        '"/>',
    )
    .join("");
export const logo = `<svg role="img" aria-label="Astral Break" viewBox="-25 -29 506 280" class="logo">
<defs><linearGradient id="gold" x2="0" y2="100%"><stop stop-color="#fff228"/><stop offset="1" stop-color="#ffb309"/></linearGradient>
<g id="type" fill-rule="evenodd"><g transform="translate(57 7) skewX(-13)" fill="#fff">${line("ASTRAL", [0, 69, 132, 195, 261, 330])}</g><g transform="translate(34 104) skewX(-13) scale(1.2 1.14)" fill="url(#gold)">${line("BREAK", [0, 66, 133, 190, 258])}</g></g></defs>
<path fill="#03091c" d="M56 2H460L430 92L482 89L431 104L405 183L450 174L359 215L-14 228L3 209L41 49L-10 48L49 38Z"/>
<use href="#type" stroke="#03091c" stroke-width="10" transform="translate(-3 5)"/><use href="#type"/>
<path fill="#ffe021" d="M-21 94L104 88L66 94L11 98ZM-12 103L150 96L43 103ZM260 222L432 205L342 218L373 219L78 230Z"/>
<path fill="#071029" d="M-15 115L319 95L52 117L-15 118ZM277 185L485 111L397 152L441 138L307 190L350 166Z"/>
<path fill="#ffdf12" d="M237 213L391 144L370 159L476 119L354 180L371 167Z"/>
<path fill="white" stroke="#08112b" stroke-width="3" d="M466 24L440 85L477 94L430 104L391 166L409 104L354 96L419 85Z"/>
<path fill="#ffe326" d="M431 80L448 46L438 79Z"/></svg>`;
