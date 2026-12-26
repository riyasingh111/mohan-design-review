/* Everything inside the Ambassador Knowledge Hub. Loaded only after sign-in.

   TO ADD SOMETHING, copy a block and change it. The page updates itself: filters, counts and all.
     type   'film' | 'site' | 'poster' | 'slides' | 'game'
     when   which plans it suits: 'facts' 'story' 'screen' 'intro' 'evening' (one or more)
     lang   'English', 'Hindi' ... or leave out
     yt     a YouTube id               (films)
     link   a web address              (websites, online games)
     file   a file to download         (posters, slides), e.g. 'files/hub/poster-1.pdf'
     img    a picture for the card     (optional)
     away   true if YouTube will not let the film play inside another website
   When the first poster, slide deck or game is added, its "on the way" patch disappears by itself. */
window.MF_HUB = [
  { id: 'brain-death', type: 'film', when: ['facts'], lang: 'English', time: '5:24', yt: 'jxCKMFpB1aY',
    title: 'What is brain stem death?', text: 'For the question you will be asked most. Watch it once yourself before your first talk.' },
  { id: 'gandhi', type: 'film', when: ['story'], lang: 'Hindi', time: '1:28', yt: 'TBTGWP7Gayo',
    title: 'A donor family remembers', text: 'The family of Mr. Raj N. Gandhi. Short enough to open any session.' },
  { id: 'varun', type: 'film', when: ['story'], lang: 'Hindi', yt: 'wKci1R8ZESg',
    title: 'Live Life Varun Size', text: 'A donor film, for when you want people to feel it before you explain it.' },
  { id: 'animated', type: 'film', when: ['facts', 'screen'], lang: 'English', time: '4:56', yt: 'EmitFig6f-M',
    title: 'Organ donation, animated', text: 'The whole process, step by step. Good for screens in cafeterias, clinics and hospitals.' },
  { id: 'recipient', type: 'film', when: ['story'], lang: 'English', time: '2:11', yt: '9FkA-l1yOoU',
    title: 'A recipient speaks', text: 'Ms. Shreya Siddanagowder, in her own words. The other half of every donor story.' },
  { id: 'mohan', type: 'film', when: ['intro'], time: '2:54', yt: 'Uj33suK0Lfs',
    title: 'Organ donation and MOHAN Foundation', text: 'Who we are and what we do. Play it when a new group asks who sent you.' },
  { id: 'aye-zindagi', type: 'film', when: ['evening'], lang: 'Hindi', yt: 'J5t3gVJlBX4', away: true,
    title: 'Aye Zindagi', text: 'The full movie. For a family watch, or an evening function with your members.' },
  { id: 'organaware', type: 'site', when: ['facts', 'screen'], link: 'https://organaware10m.org/',
    title: 'organaware10m.org', text: 'More to borrow: posters, presentations, a standee and a brochure.' }
];
