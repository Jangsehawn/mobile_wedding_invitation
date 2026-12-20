window.WQ_WEDDING = {
  id: "11111111-1111-4111-8111-111111111111",
  slug: "sehwan-jayoung",
  status: "published",
  couple: {
    groomFullName: "장세환",
    groomDisplayName: "세환",
    brideFullName: "윤자영",
    brideDisplayName: "자영"
  },
  wedding: {
    dateTime: "2027-03-06T13:00:00+09:00",
    dateLabel: "2027년 3월 6일 토요일",
    timeLabel: "오후 1시"
  },
  venue: {
    name: "더에스비",
    floor: "전문건설회관 3층",
    address: "서울특별시 동작구 보라매로5길 15",
    subway: "신림선 보라매병원역 2번 출구에서 건물 지하로 바로 연결",
    parking: "전문건설회관 주차장 이용, 하객 3시간 무료"
  },
  invitation: {
    title: "저희 두 사람,\n같은 길을 걷습니다",
    message: "서로의 가장 좋은 친구가 되어\n평생을 함께하기로 약속했습니다.\n소중한 날, 귀한 걸음으로 축복해 주세요.",
    groomFamily: "장영원 문형아의 장남",
    brideFamily: "윤종두 진미남의 장녀"
  },
  accounts: [
    { label: "신랑 세환", bank: "국민", number: "123456-78-901234" },
    { label: "신부 자영", bank: "신한", number: "110-123-456789" },
    { label: "신랑 혼주", bank: "우리", number: "1002-000-111222" },
    { label: "신부 혼주", bank: "하나", number: "333-910012-34567" }
  ],
  media: {
    hero: "assets/wedding-hero.jpg",
    featured: "assets/wedding-walk.jpg",
    bgm: "assets/wedding-bgm.mp3"
  }
};

window.WQ_RUNTIME = {
  apiMode: ["localhost", "127.0.0.1", ""].includes(window.location.hostname) ? "local" : "cloud",
  supabaseUrl: "https://cdaupcaukqnkfqplhkro.supabase.co",
  supabasePublishableKey: "sb_publishable_9933AKOxUfgY2pg7Fhp4Og_UU0QqEpQ",
  apiBase: "https://cdaupcaukqnkfqplhkro.supabase.co/functions/v1/wedding-api",
  weddingSlug: window.WQ_WEDDING.slug,
  sharePath: window.location.pathname
};
