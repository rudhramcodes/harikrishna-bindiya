// Every fact here comes from "Wedding card 2.pdf". Additions from the family: the Haldi dress code (lavender), Haldi is at home.

const maps = (q) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q)

export const WEDDING_AT = '2027-01-18T19:00:00+05:30'
export const PHONES = ['9825289908', '9377733767']
export const SITE = 'https://harikrishna-bindiya.vercel.app/'
export const ADDR = {
  wedding: 'Mirzapur, Bhagat Faliya, Maroli Bazar, Jalalpur, Navsari, Gujarat 396436',
  home: 'Rajhans Stadium Residency, near L.P. Savani School, Palanpur, Surat',
}
export const MAPS = { wedding: maps(ADDR.wedding), home: maps(ADDR.home) }
export const EMBED = Object.fromEntries(Object.entries(ADDR).map(([k, a]) => [k, 'https://maps.google.com/maps?z=15&output=embed&q=' + encodeURIComponent(a)]))
// Calendar slots in UTC (IST - 5:30). The card gives start times only, so each is booked for two hours.
// Keep in step with public/cal/*.ics, which Apple devices open.
export const CAL = {
  haldi: { dates: '20270116T043000Z/20270116T063000Z', place: 'home' },
  grah: { dates: '20270116T103000Z/20270116T123000Z', place: 'home' },
  bhojan: { dates: '20270116T133000Z/20270116T153000Z', place: 'home' },
  lagna: { dates: '20270118T133000Z/20270118T153000Z', place: 'wedding' },
}
export const SHLOK = ['वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।', 'निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥']
export const BLESSING = '॥ શ્રી ગણેશાય નમઃ ॥'
export const GALLERY = [
  { src: '/photos/web/img_0734.webp', w: 1050, h: 1400 },
  { src: '/photos/web/img_1466.webp', w: 1400, h: 1050 },
  { src: '/photos/web/img_9911.webp', w: 1050, h: 1400 },
  { src: '/photos/web/img_9814.webp', w: 1400, h: 1050 },
  { src: '/photos/web/img_0480.webp', w: 1050, h: 1400 },
]
const PHOTO = {
  haldi: '/photos/web/img_1849.webp',
  grah: '/photos/web/img_0372.webp',
  bhojan: '/photos/web/img_1553.webp',
  lagna: '/photos/web/couple.webp',
}

export const content = {
  en: {
    switchTo: 'ગુજરાતી',
    switchLabel: 'Read in Gujarati',
    skip: 'Skip to content',
    hero: {
      groom: 'Harikrishna',
      bride: 'Bindiya',
      date: '18 . 01 . 2027',
      day: 'Monday',
      place: 'Mirzapur, Navsari',
      photoAlt: 'Harikrishna and Bindiya on a wooden bridge, she in a white gown, he in a beige suit',
    },
    letter: {
      invocations: ['Jay Swaminarayan', 'Jay Ashapuri Maa'],
      lines: [
        { t: 'By the boundless grace of Modheshwari Mata,' },
        { t: 'Shri Vasudev Rajnikant Bardoliwala and Smt. Vaishali Vasudev Bardoliwala request your presence at the wedding of their son' },
        { t: 'Harikrishna', name: true },
        { t: 'with' },
        { t: 'Bindiya', name: true },
        { t: 'daughter of the late Girishbhai Chhaganbhai Patel and Anitaben Girishbhai Patel,' },
        { t: 'on Monday, Posh Sud Dasam, Samvat 2083, 18 January 2027, at 7:00 in the evening.' },
      ],
    },
    countdown: { head: 'Counting the days', units: ['days', 'hours', 'minutes', 'seconds'] },
    events: {
      head: 'The celebrations',
      list: [
        { key: 'haldi', photo: PHOTO.haldi, day: 'Saturday, 16 January 2027', time: '10:00 AM', name: 'Haldi', note: 'Dress code: lavender', lavender: true, map: 'home' },
        { key: 'grah', photo: PHOTO.grah, day: 'Saturday, 16 January 2027', tithi: 'Posh Sud Atham, Samvat 2083', time: '4:00 PM', name: 'Grah Shanti', map: 'home' },
        { key: 'bhojan', photo: PHOTO.bhojan, day: 'Saturday, 16 January 2027', time: '7:00 PM', name: 'Swaruchi Bhojan', note: 'Dinner at home, Palanpur, Surat', map: 'home' },
        { key: 'lagna', photo: PHOTO.lagna, day: 'Monday, 18 January 2027', tithi: 'Posh Sud Dasam, Samvat 2083', time: '7:00 PM', name: 'Varyatra & Shubh Lagna', note: 'Mirzapur, Navsari', map: 'wedding' },
      ],
      directions: 'Directions',
      calendar: 'Add to calendar',
    },
    gallery: { head: 'Us, so far', alt: 'Harikrishna and Bindiya together' },
    places: {
      head: 'Where to come',
      wedding: { title: 'The wedding', lines: ['Mirzapur, Bhagat Faliya', 'via Maroli Bazar, Ta. Jalalpur', 'Navsari, Gujarat, India 396436'] },
      home: { title: 'Haldi, Grah Shanti & dinner', lines: ['A/304, Rajhans Stadium Residency', 'next to L.P. Savani School', 'Palanpur, Surat'] },
      directions: 'Get directions',
      host: 'Invited by',
      hostName: 'Shri Vasudev Rajnikant Bardoliwala',
      call: 'Call',
    },
    family: {
      head: 'The Bardoliwala family',
      hosts: ['Rajnikant Maganlal Bardoliwala', 'Minakshiben Rajnikant Bardoliwala'],
    },
    music: { play: 'Play music', pause: 'Pause music' },
    footer: { sign: 'With love, the Bardoliwala family' },
  },

  gu: {
    switchTo: 'English',
    switchLabel: 'Read in English',
    skip: 'મુખ્ય ભાગ પર જાઓ',
    hero: {
      groom: 'હરિકૃષ્ણ',
      bride: 'બિંદિયા',
      date: '૧૮ . ૦૧ . ૨૦૨૭',
      day: 'સોમવાર',
      place: 'મીરઝાપુર, નવસારી',
      photoAlt: 'હરિકૃષ્ણ અને બિંદિયા, લાકડાના પુલ પર',
    },
    letter: {
      invocations: ['॥ જય સ્વામિનારાયણ ॥', '॥ જય આશાપુરી માં ॥'],
      lines: [
        { t: 'મોઢેશ્વરી માતાની અસીમ કૃપા થી' },
        { t: 'શ્રી વાસુદેવ રજનીકાંત બારડોલીવાલા અને શ્રીમતી વૈશાલી વાસુદેવ બારડોલીવાલા ના સુપુત્ર' },
        { t: 'ચિ. હરિકૃષ્ણ', name: true },
        { t: 'ના શુભ લગ્ન' },
        { t: 'સ્વ. ગિરીશભાઈ છગનભાઈ પટેલ અને અનિતાબેન ગિરીશભાઈ પટેલ ની સુપુત્રી' },
        { t: 'ચિ. બિંદિયા', name: true },
        { t: 'સંગાથે સંવત ૨૦૮૩ પોષ સુદ દસમ સોમવારે તા. ૧૮/૦૧/૨૦૨૭ ના રોજ સાંજે ૭:૦૦ કલાકે' },
      ],
    },
    countdown: { head: 'શુભ ઘડીની રાહ', units: ['દિવસ', 'કલાક', 'મિનિટ', 'સેકન્ડ'] },
    events: {
      head: 'શુભ પ્રસંગો',
      list: [
        { key: 'haldi', photo: PHOTO.haldi, day: 'શનિવાર, તા. ૧૬/૦૧/૨૦૨૭', time: 'સવારે ૧૦:૦૦ કલાકે', name: 'પીઠી વિધિ', note: 'ડ્રેસ કોડ: લવંડર', lavender: true, map: 'home' },
        { key: 'grah', photo: PHOTO.grah, day: 'શનિવાર, તા. ૧૬/૦૧/૨૦૨૭', tithi: 'સંવત ૨૦૮૩, પોષ સુદ આઠમ', time: 'સાંજે ૪:૦૦ કલાકે', name: 'ગ્રહ શાંતિ', map: 'home' },
        { key: 'bhojan', photo: PHOTO.bhojan, day: 'શનિવાર, તા. ૧૬/૦૧/૨૦૨૭', time: 'સાંજે ૭:૦૦ કલાકે', name: 'સ્વરુચિ ભોજન', note: 'નિવાસસ્થાને, પાલનપુર, સુરત', map: 'home' },
        { key: 'lagna', photo: PHOTO.lagna, day: 'સોમવાર, તા. ૧૮/૦૧/૨૦૨૭', tithi: 'સંવત ૨૦૮૩, પોષ સુદ દસમ', time: 'સાંજે ૭:૦૦ કલાકે', name: 'વરયાત્રા અને શુભ લગ્ન', note: 'મીરઝાપુર, નવસારી', map: 'wedding' },
      ],
      directions: 'રસ્તો જુઓ',
      calendar: 'કેલેન્ડરમાં ઉમેરો',
    },
    gallery: { head: 'અમારી યાદો', alt: 'હરિકૃષ્ણ અને બિંદિયા' },
    places: {
      head: 'સ્થળ',
      wedding: { title: 'શુભ લગ્ન', lines: ['મીરઝાપુર, ભગત ફળિયા', 'વાયા- મરોલી બજાર, તા. જલાલપુર', 'નવસારી, ગુજરાત, ભારત. પિનકોડ: ૩૯૬૪૩૬'] },
      home: { title: 'પીઠી, ગ્રહ શાંતિ અને સ્વરુચિ ભોજન', lines: ['A/૩૦૪, રાજહંસ સ્ટેડિયમ રેસિડેન્સી', 'એલ.પી. સવાણી સ્કૂલની બાજુમાં', 'પાલનપુર, સુરત'] },
      directions: 'રસ્તો જુઓ',
      host: 'નિમંત્રક',
      hostName: 'શ્રી વાસુદેવ રજનીકાંત બારડોલીવાલા',
      call: 'ફોન કરો',
    },
    family: {
      head: 'બારડોલીવાલા પરિવાર',
      hosts: ['રજનીકાંત મગનલાલ બારડોલીવાલા', 'મીનાક્ષીબેન રજનીકાંત બારડોલીવાલા'],
    },
    music: { play: 'સંગીત ચાલુ કરો', pause: 'સંગીત બંધ કરો' },
    footer: { sign: 'સ્નેહાધીન, બારડોલીવાલા પરિવાર' },
  },
}
