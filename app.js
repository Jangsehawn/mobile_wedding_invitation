const weddingConfig = window.WQ_WEDDING || {};
const cloud = window.WeddingQuestCloud;
let weddingDate = new Date(weddingConfig.wedding?.dateTime || "2027-03-06T13:00:00+09:00");
const missions = [
  ["bride", "신부 레전드 컷", "신부의 빛나는 순간을 포착해주세요."],
  ["free", "자유사진", "무엇이든 좋은 장면이면 됩니다."],
  ["touching", "오늘의 감동", "마음이 움직인 순간을 공유해주세요."]
];

const defaultHeroPhoto = {
  src: weddingConfig.media?.hero || "assets/wedding-hero.jpg",
  alt: "정원에서 함께 선 신랑 세환과 신부 자영"
};
const defaultFeaturedPhoto = {
  src: weddingConfig.media?.featured || "assets/wedding-walk.jpg",
  alt: "세환과 자영의 웨딩 사진"
};

const gameChapters = [
  { title: "조금 늦은 첫 만남", image: "assets/game/scene-01.jpg", alt: "비가 그친 합정 골목과 따뜻한 카페", text: "비가 그친 합정 골목. 두 사람의 이야기는 따뜻한 불빛의 카페에서 시작됩니다.", cue: 0, thoughts: { sehwan: "조금 늦었지만, 오늘이 오래 기억될 것 같아.", jayoung: "오늘 만날 사람은 어떤 표정으로 들어올까?" } },
  { title: "합정 카페에서", image: "assets/game/scene-13.jpg", alt: "비 오는 합정 카페에서 기다리는 자영", text: "창밖의 빗방울을 세던 자영은 문이 열릴 때마다 고개를 돌렸습니다.", cue: 8.86, portrait: true, perspectiveImages: { jayoung: { src: "assets/game/scene-31.jpg", alt: "합정 카페에 도착해 자영을 바라보는 세환" } }, thoughts: { sehwan: "카페 안에서 기다리고 있을 텐데.", jayoung: "조금 늦나 보다. 곧 오겠지." } },
  { title: "조금 늦게 도착한 세환", image: "assets/game/scene-14.jpg", alt: "늦게 도착한 세환을 보고 놀란 자영", text: "세환이 급히 문을 열고 들어오자 자영의 눈이 동그래졌습니다.", cue: 13.944, portrait: true, perspectiveImages: { jayoung: { src: "assets/game/scene-31.jpg", alt: "카페에 늦게 도착해 미안해하는 세환" } }, thoughts: { sehwan: "첫마디부터 사과해야겠다.", jayoung: "숨을 고르지도 못하고 미안해하는 표정이네." } },
  { title: "첫 메뉴, 먹물 리조또", image: "assets/game/scene-07.jpg", alt: "비 내리는 창가에 놓인 먹물 리조또", text: "첫 만남부터 과감했던 메뉴 하나가 테이블 가운데 놓였습니다.", cue: 18.844, thoughts: { sehwan: "메뉴 선택부터 너무 과감했나?", jayoung: "첫 만남인데 먹물 리조또를 고르네?" } },
  { title: "어이없지만 궁금한 사람", image: "assets/game/scene-15.jpg", alt: "먹물 리조또를 보고 어이없어하는 자영", text: "잠깐 어이없는 표정, 곧이어 터지는 웃음. 낯설었던 공기가 풀렸습니다.", cue: 24.645, portrait: true, perspectiveImages: { jayoung: { src: "assets/game/scene-32.jpg", alt: "메뉴를 고르고 자영의 반응을 살피는 세환" } }, thoughts: { sehwan: "저 표정, 분명 오래 기억날 것 같아.", jayoung: "내 반응을 살피는 저 표정이 조금 귀엽다." } },
  { title: "효창동 도자기 공방", image: "assets/game/scene-08.jpg", alt: "효창동 공방의 접시 두 장", text: "효창동 작은 공방에서 서로 다른 접시 두 장을 빚었습니다.", cue: 28.444, thoughts: { sehwan: "조금 삐뚤어도 우리가 만든 첫 작품이야.", jayoung: "서로 다른 접시가 나란히 있으니 더 귀엽다." } },
  { title: "함께 웃던 공방", image: "assets/game/scene-16.jpg", alt: "도자기 공방에서 웃는 자영", text: "볼에 흙이 묻은 줄도 모르고 웃던 순간, 둘은 조금씩 모양을 갖춰갔습니다.", cue: 37.744, portrait: true, perspectiveImages: { jayoung: { src: "assets/game/scene-33.jpg", alt: "도자기에 집중하다 웃는 세환" } }, thoughts: { sehwan: "이렇게 크게 웃는 모습을 더 보고 싶어.", jayoung: "집중한 얼굴도, 실패하고 웃는 얼굴도 재미있어." } },
  { title: "따뜻한 샤브샤브", image: "assets/game/scene-19.jpg", alt: "용산의 샤브샤브 식탁", text: "용산의 따뜻한 샤브샤브 냄비에서 김이 피어올랐습니다.", cue: 47.927, thoughts: { sehwan: "오늘은 꼭 내 마음을 말하고 싶어.", jayoung: "평소보다 진지한 눈빛인데, 무슨 말을 하려는 걸까?" } },
  { title: "서로의 마음을 알던 순간", image: "assets/game/scene-19.jpg", alt: "김이 오르는 저녁 식탁", text: "따뜻한 김 너머로 마주 본 두 사람은 그날 서로의 마음을 알았습니다.", cue: 51.779, portrait: true, perspectiveImages: { jayoung: { src: "assets/game/scene-34.jpg", alt: "샤브샤브 식탁에서 마음을 전하는 세환" } }, thoughts: { sehwan: "지금 말하면 내 마음이 전해질까?", jayoung: "떨리는 목소리보다 진심이 먼저 들렸어." } },
  { title: "이름처럼 만족한 저녁", image: "assets/game/scene-20.jpg", alt: "족발집의 족발 한 접시", text: "만족오향족발 앞에서는 이름처럼 참 만족했던 두 사람이었습니다.", cue: 54.146, thoughts: { sehwan: "좋아하는 사람과 먹으니 더 맛있다.", jayoung: "긴장도 풀리고 이제 정말 편해졌어." } },
  { title: "안산에서 일산까지", image: "assets/game/scene-03.jpg", alt: "안산과 일산을 잇는 실제 지도", text: "안산에서 일산까지, 두 도시를 잇는 길이 서울과 경기도 위에 그려집니다.", cue: 59.077, map: true, thoughts: { sehwan: "긴 길도 네가 기다리면 설레는 길이 돼.", jayoung: "지도 위의 먼 거리가 오늘은 짧게 느껴져." } },
  { title: "꽃 한 송이의 표정", image: "assets/game/scene-17.jpg", alt: "꽃을 받고 기뻐하는 자영", text: "작은 꽃 한 송이에 환하게 웃는 자영. 세환이 가장 좋아하는 표정이 되었습니다.", cue: 68.794, portrait: true, perspectiveImages: { jayoung: { src: "assets/game/scene-35.jpg", alt: "꽃 한 송이를 내미는 세환" } }, thoughts: { sehwan: "이 미소를 보려고 꽃을 건네는 것 같아.", jayoung: "꽃보다 그걸 내미는 네 표정이 더 따뜻해." } },
  { title: "곁에서 배우는 속도", image: "assets/game/scene-09.jpg", alt: "안산의 강변 자전거 길", text: "안산에서 자전거를 배우던 날, 둘은 서로의 속도에 맞춰 달렸습니다.", cue: 79.211, thoughts: { sehwan: "넘어지지 않도록 바로 옆에서 달릴게.", jayoung: "내 속도를 기다려주는 네가 든든했어." } },
  { title: "손을 잡고 오르는 길", image: "assets/game/scene-10.jpg", alt: "민둥산에서 맞잡은 두 손", text: "민둥산의 가파른 길에서는 한 손을 내밀고 다른 한 손은 그 마음을 잡았습니다.", cue: 85.195, thoughts: { sehwan: "힘들 때 먼저 내밀 수 있는 손이 될게.", jayoung: "이 손을 잡으면 조금 더 올라갈 수 있어." } },
  { title: "잠실·명동·광화문", image: "assets/game/scene-25.jpg", alt: "봄꽃이 핀 잠실의 저녁", text: "잠실과 명동, 광화문 골목을 걸으며 서울 곳곳에 추억을 남겼습니다.", cue: 90.013, frameEnd: 92.494, frames: [
    { src: "assets/game/scene-25.jpg", alt: "봄꽃이 핀 잠실의 저녁" },
    { src: "assets/game/scene-26.jpg", alt: "봄꽃이 핀 명동 거리" },
    { src: "assets/game/scene-27.jpg", alt: "봄꽃이 핀 광화문 골목" }
  ], thoughts: { sehwan: "다음에는 어느 골목을 함께 걸어볼까?", jayoung: "서로 다른 풍경도 네 곁에서는 하나의 여행이 돼." } },
  { title: "동묘·세운상가", image: "assets/game/scene-28.jpg", alt: "장난감이 가득한 동묘 완구거리", text: "동묘 완구거리와 세운상가에서는 어린 날의 취향까지 나누었습니다.", cue: 92.494, frameEnd: 94.844, frames: [
    { src: "assets/game/scene-28.jpg", alt: "장난감이 가득한 동묘 완구거리" },
    { src: "assets/game/scene-29.jpg", alt: "전자 상점이 이어진 세운상가" }
  ], thoughts: { sehwan: "마음에 드는 걸 하나 찾아주고 싶어.", jayoung: "네가 설명해주니 낯선 곳도 재미있어." } },
  { title: "여의도 봄꽃길", image: "assets/game/scene-30.jpg", alt: "여의도 한강의 봄꽃길", text: "여의도 봄꽃길에서는 흩날리는 꽃잎만큼 추억이 쌓였습니다.", cue: 94.844, thoughts: { sehwan: "내년 봄에도 같은 길을 걷고 싶어.", jayoung: "꽃이 지기 전에 함께 와서 다행이야." } },
  { title: "발길마다 추억이 되어", image: "assets/game/scene-04.jpg", alt: "서울 데이트 장소의 추억", text: "둘의 발길이 닿는 곳마다 평범한 하루도 오래 남을 추억이 됐습니다.", cue: 97.894, thoughts: { sehwan: "우리의 다음 목적지는 어디일까?", jayoung: "평범한 하루가 자꾸 특별해져." } },
  { title: "나란히 공부하던 밤", image: "assets/game/scene-11.jpg", alt: "나란히 공부한 카페", text: "카페에서 나란히 공부하며 서로의 내일을 가장 가까이에서 응원했습니다.", cue: 100.311, thoughts: { sehwan: "네가 바라던 날이라 누구보다 기뻐.", jayoung: "내 내일을 믿어준 네가 있어 해낼 수 있었어." } },
  { title: "바라던 새 출발", image: "assets/game/scene-11.jpg", alt: "공부와 새 출발을 축하하는 카페 테이블", text: "자영이 바라던 새 출발을 이룬 날, 세환은 누구보다 기뻐했습니다.", cue: 105.711, thoughts: { sehwan: "네가 해낼 줄 알았어. 정말 축하해.", jayoung: "내 기쁨을 나보다 크게 기뻐해주는 사람이야." } },
  { title: "추억이 쌓인 길", image: "assets/game/scene-03.jpg", alt: "추억이 쌓인 안산과 일산 지도", text: "두 도시 사이의 길에는 이제 함께 다녀온 장소들이 반짝입니다.", cue: 110.144, map: true, thoughts: { sehwan: "거리보다 많은 추억이 이 길에 쌓였어.", jayoung: "매번 같은 길인데 마음은 늘 새로웠어." } },
  { title: "다시, 꽃 한 송이", image: "assets/game/scene-17.jpg", alt: "꽃을 건네는 두 사람의 기억", text: "후렴이 돌아오자 작은 꽃 한 송이와 환한 미소도 다시 피어납니다.", cue: 119.643, portrait: true, perspectiveImages: { jayoung: { src: "assets/game/scene-35.jpg", alt: "꽃 한 송이를 내미는 세환" } }, thoughts: { sehwan: "수많은 사람 중에 내가 찾은 사람은 너야.", jayoung: "매번 같은 꽃도 네가 주면 새롭게 설레." } },
  { title: "제주의 푸른 이끼숲", image: "assets/game/scene-21.jpg", alt: "제주의 푸른 이끼숲", text: "제주의 푸른 이끼숲 사이로 부드러운 빛이 내려왔습니다.", cue: 130.328, thoughts: { sehwan: "이 숲의 고요함까지 함께 기억하고 싶어.", jayoung: "초록빛 사이에서 시간이 천천히 흘렀어." } },
  { title: "바람 부는 보리밭", image: "assets/game/scene-22.jpg", alt: "제주의 바람 부는 보리밭", text: "바람 부는 보리밭에서는 흔들리는 이삭처럼 함께 웃었습니다.", cue: 133.627, thoughts: { sehwan: "바람보다 네 웃음소리가 더 크게 들려.", jayoung: "바람에 머리가 엉켜도 계속 웃음이 났어." } },
  { title: "안동에 심은 작은 나무", image: "assets/game/scene-23.jpg", alt: "안동에 함께 심은 어린 나무", text: "안동의 흙에 작은 나무를 심으며 함께할 내일을 그렸습니다.", cue: 138.445, thoughts: { sehwan: "우리의 내일도 이 나무처럼 자라겠지.", jayoung: "다음 계절에도 함께 이 나무를 보러 오자." } },
  { title: "서로 달라서 더 좋은", image: "assets/game/scene-12.jpg", alt: "둘의 취향이 담긴 소품", text: "축제와 커피, 요리와 운동. 서로 다른 취향도 하나의 이야기가 되었습니다.", cue: 144.061, thoughts: { sehwan: "좋아하는 건 달라도, 제일 좋은 건 역시 너야.", jayoung: "네가 좋아하는 것까지 조금씩 좋아졌어." } },
  { title: "같은 방향으로", image: "assets/game/scene-03.jpg", alt: "하나의 집으로 이어지는 안산과 일산 지도", text: "안산과 일산을 잇던 길은 이제 같은 집을 향해 천천히 모입니다.", cue: 158.546, map: true, thoughts: { sehwan: "이제 만나러 가는 길 대신 함께 돌아갈 길이야.", jayoung: "서로의 끝이 아니라 같은 집이 목적지가 됐어." } },
  { title: "두 길이 하나로", image: "assets/game/scene-03.jpg", alt: "하나로 합쳐지는 두 사람의 길", text: "서로를 만나러 가던 두 길이 한 방향으로 합쳐지기 시작합니다.", cue: 163.778, map: true, thoughts: { sehwan: "우리의 다음 길은 같은 방향이야.", jayoung: "이제는 돌아갈 곳도 함께야." } },
  { title: "같은 집으로 돌아가는 우리", image: "assets/game/scene-06.jpg", alt: "두 사람이 도착한 따뜻한 집", text: "길 끝의 같은 현관에 도착하자 따뜻한 불이 켜집니다.", cue: 166.411, thoughts: { sehwan: "이제 함께 집으로 돌아가자.", jayoung: "기다리던 장면이 정말 우리 앞에 왔어." }, converged: true },
  { title: "계절이 지나도", image: "assets/game/scene-30.jpg", alt: "봄꽃이 핀 여의도 강변", text: "봄꽃이 피고 여름과 가을, 겨울이 빠르게 지나도 두 사람의 이야기는 계속됩니다.", cue: 168.311, frameEnd: 170.726, frames: [
    { src: "assets/game/scene-30.jpg", alt: "봄꽃이 핀 여의도 강변" },
    { src: "assets/game/scene-39.jpg", alt: "초록빛 여름의 여의도 강변" },
    { src: "assets/game/scene-40.jpg", alt: "단풍이 물든 가을의 여의도 강변" },
    { src: "assets/game/scene-41.jpg", alt: "눈이 내린 겨울의 여의도 강변" }
  ], thoughts: { sehwan: "계절이 바뀌어도 우리의 이야기는 계속될 거야.", jayoung: "계절이 지나도 우리답게 나란히 걸어가자." } },
  { title: "첫 만남을 돌아보며", image: "assets/game/scene-01.jpg", alt: "처음 만났던 합정 카페의 골목", text: "조금 늦게 시작한 합정의 첫 만남이 다시 한 장면처럼 스쳐 갑니다.", cue: 173.177, thoughts: { sehwan: "그날 늦었던 순간까지 이제는 소중해.", jayoung: "그날 문을 열고 들어온 네 모습이 아직 선명해." } },
  { title: "평생을 함께할 약속", image: "assets/game/scene-18.jpg", alt: "따뜻한 집 앞에서 웃는 자영", text: "첫 만남은 어느새 평생을 함께할 약속이 되었습니다.", cue: 175.477, portrait: true, perspectiveImages: { jayoung: { src: "assets/game/scene-36.jpg", alt: "같은 집 앞에서 자영을 바라보는 세환" } }, thoughts: { sehwan: "평생 네가 기다리는 집으로 돌아갈게.", jayoung: "이 표정과 함께라면 어디든 우리 집이 될 거야." } },
  { title: "어디든 함께라면", image: "assets/game/scene-42.jpg", alt: "따뜻한 집 앞에서 손을 잡은 세환과 자영", text: "두 사람은 같은 집 앞에서 손을 잡고 서로를 바라봅니다.", cue: 178.463, portrait: true, thoughts: { sehwan: "어디든 너와 함께라면 충분해.", jayoung: "함께 있는 곳이 곧 우리 집이야." }, converged: true },
  { title: "그곳이 우리의 집", image: "assets/game/scene-42.jpg", alt: "따뜻한 집 앞에서 손을 잡은 세환과 자영", text: "아웃트로와 함께 두 시점이 하나가 되고, 맞잡은 손은 그대로 이어집니다.", cue: 180.978, portrait: true, thoughts: { sehwan: "어디든 너와 함께라면, 그곳이 우리의 집이야.", jayoung: "어디든 너와 함께라면, 그곳이 우리의 집이야." }, converged: true },
  { title: "우리 오래오래 행복하자", image: "assets/game/scene-42.jpg", alt: "따뜻한 집 앞에서 손을 잡고 약속하는 세환과 자영", text: "마지막 노랫말까지 두 사람은 손을 잡은 채 평생의 약속을 나눕니다.", cue: 185.994, portrait: true, thoughts: { sehwan: "자영아, 앞으로도 잘 부탁해.", jayoung: "우리 오래오래 행복하자." }, converged: true }
];

const lyricLines = [
  "조금 늦게 시작된 우리의 이야기",
  "그날의 합정에서 여기까지",
  "합정에서 처음 만난 그날",
  "나는 조금 늦어버렸지",
  "먹물 리조또를 고른 나를 보고",
  "어이없던 너의 표정 생각나",
  "효창동 작은 도자기 공방",
  "나는 메타몽, 너는 미피 접시",
  "서툰 손으로 빚었던 그날처럼",
  "우리도 조금씩 모양을 갖춰갔지",
  "용산에서 먹던 따뜻한 샤브샤브",
  "그날 우린 서로의 맘을 알았고",
  "만족오향족발 앞에선",
  "이름처럼 참 만족했던 우리",
  "안산에서 일산까지",
  "너를 만나러 가던 수많은 길",
  "멀게만 느껴졌던 거리도",
  "네가 있어 설레는 여행이 됐어",
  "꽃 한 송이에 웃는 너",
  "그 모습을 바라보는 나",
  "수많은 사람들 중에서",
  "내가 찾은 사람은 너야",
  "안산에서 자전거 배우던 날",
  "서툰 너의 곁을 지켜주고",
  "민둥산의 가파른 길에서는",
  "서로의 손을 잡고 올라갔지",
  "잠실과 명동, 광화문 골목",
  "동묘의 완구거리, 세운상가",
  "여의도 봄꽃길과 마곡까지",
  "우리 발길 닿는 곳마다 추억이 돼",
  "카페에서 나란히 공부하던 밤",
  "서로의 내일을 응원해 주고",
  "네가 바라던 새 출발을 이룬 날",
  "누구보다 기뻤던 나였어",
  "안산에서 일산까지",
  "너를 만나러 가던 수많은 길",
  "멀게만 느껴졌던 거리도",
  "네가 있어 설레는 여행이 됐어",
  "꽃 한 송이에 웃는 너",
  "그 모습을 바라보는 나",
  "수많은 사람들 중에서",
  "내가 찾은 사람은 너야",
  "제주의 푸른 이끼숲 사이",
  "바람 부는 보리밭에서 웃던 우리",
  "안동에 작은 나무를 심으며",
  "함께할 내일도 그려봤지",
  "미피와 짱구를 좋아하는 너",
  "축제와 커피, 무한리필도",
  "나는 요리하고 운동하는 걸 좋아하지만",
  "그중 제일 좋은 건 역시 너야",
  "안산에서 일산까지",
  "참 많은 길을 함께 걸어왔어",
  "이제는 서로를 만나러 가는 길 대신",
  "같은 집으로 돌아가는 우리",
  "봄꽃이 피고 계절이 지나도",
  "우리의 이야기는 계속될 거야",
  "조금 늦게 시작한 첫 만남이",
  "평생을 함께할 약속이 됐어",
  "어디든 너와 함께라면",
  "그곳이 우리의 집이야",
  "자영아, 앞으로도 잘 부탁해",
  "우리 오래오래 행복하자"
];

const lyricCueSeconds = [
  0, 5.079, 8.86, 13.944, 18.844, 24.645, 28.444, 33.427, 37.744, 43.927,
  47.927, 51.779, 54.146, 56.594, 59.077, 61.711, 63.894, 66.277, 68.794, 71.094,
  73.543, 76.027, 79.211, 83.295, 85.195, 88.164, 90.013, 92.494, 94.844, 97.894,
  100.311, 103.047, 105.711, 107.644, 110.144, 112.677, 114.827, 117.244, 119.643, 122.129,
  124.546, 126.994, 130.328, 133.627, 138.445, 141.511, 144.061, 147.097, 151.211, 154.428,
  158.546, 161.196, 163.778, 166.411, 168.311, 170.726, 173.177, 175.477, 178.463, 180.978,
  183.361, 185.994
];

const lyricEndSeconds = [
  5.079, 8.86, 13.944, 18.844, 24.645, 28.444, 33.427, 37.744, 43.927, 47.927,
  51.779, 54.146, 56.594, 59.077, 61.711, 63.894, 66.277, 68.794, 71.094, 73.543,
  76.027, 79.211, 83.295, 85.195, 88.164, 90.013, 92.494, 94.844, 97.894, 100.311,
  103.047, 105.711, 107.644, 110.144, 112.677, 114.827, 117.244, 119.643, 122.129, 124.546,
  126.994, 130.328, 133.627, 138.445, 141.511, 144.061, 147.097, 151.211, 154.428, 158.546,
  161.196, 163.778, 166.411, 168.311, 170.726, 173.177, 175.477, 178.463, 180.978, 183.361,
  185.994, 188.495
];

const karaokeLyrics = lyricLines.map((line, index) => ({
  line,
  cue: lyricCueSeconds[index],
  end: lyricEndSeconds[index]
}));

const localMode = window.WQ_RUNTIME?.apiMode === "local";
const state = {
  selectedMission: missions[0][0],
  rsvps: localMode ? JSON.parse(localStorage.getItem("wq_rsvps") || "[]") : [],
  guestbook: localMode ? JSON.parse(localStorage.getItem("wq_guestbook") || "[]") : [],
  photos: localMode ? JSON.parse(localStorage.getItem("wq_photos") || "[]") : [],
  storyPhotos: [],
  cloudEnabled: false,
  cloudRequired: !localMode
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));
const bgmAudio = $("#bgmAudio");
const bgmToggle = $("#bgmToggle");
const defaultBgmSource = weddingConfig.media?.bgm || "assets/wedding-bgm.mp3";
const adminCredentials = { username: "admin", password: "weddingquest" };
const cloudAdminEmail = "admin@weddingquest.local";
let customBgmUrl = null;
let bgmWasPausedByUser = false;
let storyPhotoUrls = [];
let adminPhotoUrls = [];
let selectedStoryPhotoIndex = 0;
const gameState = {
  perspective: "sehwan",
  chapter: 0,
  mode: "title",
  completed: new Set(),
  syncToMusic: false,
  advanceTimer: null
};
const gameImageCache = new Map();

function getGameImageSources() {
  return [...new Set(gameChapters.flatMap((chapter) => [
    chapter.image,
    ...Object.values(chapter.perspectiveImages || {}).map((item) => item.src),
    ...(chapter.frames || []).map((frame) => frame.src)
  ]).filter(Boolean))];
}

function preloadGameImages() {
  getGameImageSources().forEach((src) => {
    if (gameImageCache.has(src)) return;
    const image = new Image();
    image.decoding = "async";
    image.src = src;
    gameImageCache.set(src, image);
  });
}

function setGameSceneImage(src, alt, animate = false) {
  const sceneImage = $("#gameSceneImage");
  sceneImage.dataset.pendingSrc = src;
  const cachedImage = gameImageCache.get(src);
  const reveal = () => {
    if (sceneImage.dataset.pendingSrc !== src) return;
    sceneImage.src = src;
    sceneImage.alt = alt;
    if (animate) {
      sceneImage.classList.remove("is-season-changing");
      window.requestAnimationFrame(() => sceneImage.classList.add("is-season-changing"));
    }
  };
  if (cachedImage?.complete && cachedImage.naturalWidth > 0) {
    reveal();
    return;
  }
  const loader = cachedImage || new Image();
  if (!cachedImage) {
    loader.decoding = "async";
    loader.src = src;
    gameImageCache.set(src, loader);
  }
  loader.addEventListener("load", reveal, { once: true });
}

function save() {
  localStorage.setItem("wq_rsvps", JSON.stringify(state.rsvps));
  localStorage.setItem("wq_guestbook", JSON.stringify(state.guestbook));
  localStorage.setItem("wq_photos", JSON.stringify(state.photos));
}

function toast(message) {
  const node = $("#toast");
  node.textContent = message;
  node.classList.add("show");
  window.setTimeout(() => node.classList.remove("show"), 2200);
}

function setSubmissionAvailability(available, showError = false) {
  if (!state.cloudRequired) return;
  const status = $("#serviceStatus");
  status.hidden = !showError;
  [$("#rsvpForm"), $("#photoForm")].forEach((form) => {
    form.setAttribute("aria-busy", String(!available));
    form.querySelectorAll("button, input, select, textarea").forEach((control) => {
      control.disabled = !available;
    });
  });
  $("#adminLoginForm").querySelectorAll("button, input").forEach((control) => {
    control.disabled = !available;
  });
}

function resetFormTiming(form) {
  const field = form.elements.loadedAt;
  if (field) field.value = String(Date.now());
}

function setView(viewId) {
  const wasGame = $("#game").classList.contains("active");
  $$(".view").forEach((view) => view.classList.toggle("active", view.id === viewId));
  $$(".mobile-menu").forEach((menu) => menu.removeAttribute("open"));
  if (viewId === "admin") updateAdminAccess();
  if (viewId === "game") showGameTitle();
  if (wasGame && viewId !== "game") stopGameAudio();
  window.scrollTo({ top: 0, behavior: "smooth" });
  render();
}

function updateCountdown() {
  const remainingMs = Math.max(0, weddingDate.getTime() - Date.now());
  const days = Math.floor(remainingMs / 86400000);
  const hours = Math.floor((remainingMs % 86400000) / 3600000);
  const minutes = Math.floor((remainingMs % 3600000) / 60000);
  const dday = Math.max(0, Math.ceil(remainingMs / 86400000));
  $("#countdownDays").textContent = String(days).padStart(2, "0");
  $("#countdownHours").textContent = String(hours).padStart(2, "0");
  $("#countdownMinutes").textContent = String(minutes).padStart(2, "0");
  $("#countdownSentenceDays").textContent = String(dday);
}

function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "35개의 장면 · 음악과 함께하는 이야기";
  const minutes = Math.floor(seconds / 60);
  return `${minutes}분 ${Math.round(seconds % 60)}초 · 음악과 함께하는 이야기`;
}

function updateKaraokeLyrics() {
  if (!Number.isFinite(bgmAudio.duration) || bgmAudio.duration <= 0) return;
  const currentTime = bgmAudio.currentTime;
  let activeIndex = 0;
  karaokeLyrics.forEach((lyric, index) => {
    if (currentTime >= lyric.cue) activeIndex = index;
  });
  const current = karaokeLyrics[activeIndex];
  const next = karaokeLyrics[activeIndex + 1];
  const segmentEnd = current.end;
  const segmentProgress = Math.min(1, Math.max(0, (currentTime - current.cue) / (segmentEnd - current.cue || 1)));
  $("#lyricPrevious").textContent = karaokeLyrics[activeIndex - 1]?.line || "";
  $("#lyricCurrent").textContent = current.line;
  $("#lyricNext").textContent = next?.line || "";
  $("#lyricProgressBar").style.width = `${segmentProgress * 100}%`;
}

function updateGameMusicButton() {
  const soundOn = !bgmAudio.paused && !bgmAudio.muted;
  $("#gameMusicToggle").textContent = soundOn ? "음악 끄기" : "음악 켜기";
  $("#gameMusicToggle").setAttribute("aria-pressed", String(soundOn));
}

function renderMemoryFragments() {
  $("#memoryFragments").innerHTML = gameChapters.map((_, index) => (
    `<span class="${gameState.completed.has(index) ? "is-filled" : ""}"></span>`
  )).join("");
  $("#memoryFragments").setAttribute("aria-label", `추억 조각 ${gameState.completed.size}개`);
}

function showGameTitle() {
  preloadGameImages();
  window.clearTimeout(gameState.advanceTimer);
  gameState.mode = "title";
  gameState.chapter = 0;
  gameState.completed = new Set();
  gameState.syncToMusic = false;
  bgmAudio.pause();
  bgmAudio.currentTime = 0;
  bgmAudio.loop = false;
  bgmAudio.muted = false;
  $("#gameTitleScreen").hidden = false;
  $("#gamePlayScreen").hidden = true;
  $("#gameEndingScreen").hidden = true;
  $("#gameChapterNumber").textContent = `00 / ${gameChapters.length}`;
  $("#lyricPrevious").textContent = "";
  $("#lyricCurrent").textContent = karaokeLyrics[0].line;
  $("#lyricNext").textContent = karaokeLyrics[1].line;
  $("#lyricProgressBar").style.width = "0%";
  renderMemoryFragments();
  updateGameMusicButton();
}

function renderGameChapter(index) {
  gameState.mode = "playing";
  gameState.chapter = Math.max(0, Math.min(index, gameChapters.length - 1));
  const chapter = gameChapters[gameState.chapter];
  const perspectiveImage = chapter.perspectiveImages?.[gameState.perspective];
  const isPortrait = Boolean(chapter.portrait || perspectiveImage);
  const routeMap = $("#gameRouteMap");
  $("#gameTitleScreen").hidden = true;
  $("#gamePlayScreen").hidden = false;
  $("#gameEndingScreen").hidden = true;
  $("#gameChapterNumber").textContent = `${String(gameState.chapter + 1).padStart(2, "0")} / ${gameChapters.length}`;
  $("#gameScene").className = `pixel-scene game-scene perspective-${gameState.perspective}${isPortrait ? " is-portrait" : ""}${chapter.map ? " is-map" : ""}${chapter.converged ? " is-converged" : ""}`;
  $("#gameScene").classList.add("is-transitioning");
  setGameSceneImage(perspectiveImage?.src || chapter.image, perspectiveImage?.alt || chapter.alt);
  $("#gameSceneImage").hidden = Boolean(chapter.map);
  routeMap.hidden = !chapter.map;
  if (chapter.map) {
    routeMap.classList.remove("is-active");
    window.requestAnimationFrame(() => routeMap.classList.add("is-active"));
  }
  $("#gameChapterKicker").textContent = `CHAPTER ${String(gameState.chapter + 1).padStart(2, "0")}`;
  $("#gameChapterTitle").textContent = chapter.title;
  $("#gameDialogue").textContent = chapter.text;
  $("#gameInnerThought").textContent = `“${chapter.thoughts[gameState.perspective]}”`;
  $("#gameViewpointBadge").textContent = chapter.converged
    ? "두 사람의 시점"
    : `${gameState.perspective === "sehwan" ? "세환" : "자영"} 시점`;
  $("#gameManualNext").hidden = gameState.syncToMusic;
  window.setTimeout(() => $("#gameScene").classList.remove("is-transitioning"), 650);
  renderMemoryFragments();
}

function updateGameSceneFrame(currentTime) {
  const chapter = gameChapters[gameState.chapter];
  if (!chapter.frames?.length || !Number.isFinite(chapter.frameEnd)) return;
  const duration = Math.max(0.1, chapter.frameEnd - chapter.cue);
  const progress = Math.min(0.999, Math.max(0, (currentTime - chapter.cue) / duration));
  const frame = chapter.frames[Math.floor(progress * chapter.frames.length)];
  const sceneImage = $("#gameSceneImage");
  if (sceneImage.getAttribute("src") === frame.src || sceneImage.dataset.pendingSrc === frame.src) return;
  setGameSceneImage(frame.src, frame.alt, true);
}

function showGameEnding() {
  gameState.mode = "ending";
  gameChapters.forEach((_, index) => gameState.completed.add(index));
  $("#gameTitleScreen").hidden = true;
  $("#gamePlayScreen").hidden = true;
  $("#gameEndingScreen").hidden = false;
  $("#gameChapterNumber").textContent = `${gameChapters.length} / ${gameChapters.length}`;
  renderMemoryFragments();
}

async function startGame() {
  gameState.chapter = 0;
  gameState.completed = new Set();
  bgmAudio.loop = false;
  bgmAudio.currentTime = 0;
  bgmAudio.muted = false;
  gameState.syncToMusic = Number.isFinite(bgmAudio.duration) && bgmAudio.duration >= 90;
  renderGameChapter(0);
  updateKaraokeLyrics();
  updateBgmButton();
  updateGameMusicButton();
  try {
    await bgmAudio.play();
  } catch (_error) {
    gameState.syncToMusic = false;
    $("#gameManualNext").hidden = false;
    toast("음악을 재생할 수 없어 수동 진행으로 시작합니다.");
  }
  updateBgmButton();
  updateGameMusicButton();
}

function advanceGame() {
  if (gameState.chapter >= gameChapters.length - 1) {
    showGameEnding();
    return;
  }
  renderGameChapter(gameState.chapter + 1);
}

function stopGameAudio() {
  window.clearTimeout(gameState.advanceTimer);
  bgmAudio.pause();
  bgmAudio.currentTime = 0;
  bgmAudio.muted = false;
  bgmAudio.loop = true;
  bgmWasPausedByUser = true;
  updateBgmButton();
}

function renderMissions() {
  const missionList = $("#missionList");
  const photoCategory = $("#photoCategory");
  if (missionList) {
    missionList.innerHTML = missions.map(([id, title, desc]) => `
      <button class="mission ${state.selectedMission === id ? "active" : ""}" data-mission="${id}" type="button">
        <b>${title}</b>
        <span>${desc}</span>
      </button>
    `).join("");
  }
  if (photoCategory) {
    photoCategory.innerHTML = missions.map(([id, title]) => (
      `<option value="${id}" ${state.selectedMission === id ? "selected" : ""}>${title}</option>`
    )).join("");
  }
}

function renderGuestbook() {
  if (!$("#guestbookList")) return;
  const list = state.guestbook.slice().reverse().map((item) => `
    <div class="message-item">
      <b>${escapeHtml(item.name)}</b>
      <p>${escapeHtml(item.message)}</p>
    </div>
  `).join("");
  $("#guestbookList").innerHTML = list || '<p class="message-item">아직 남겨진 메시지가 없습니다.</p>';
}

function renderGallery() {
  if (!$("#gallery")) return;
  const approved = state.photos.filter((photo) => photo.approved && photo.isPublic);
  $("#gallery").innerHTML = approved.map((photo) => `
    <article class="photo-card">
      <img src="${photo.dataUrl || photo.public_url || ""}" alt="${escapeHtml(photo.caption || photo.categoryName)}" />
      <div>
        <b>${escapeHtml(photo.categoryName)}</b>
        <p>${escapeHtml(photo.caption || "축복력 +10, 추억조각 +1")}</p>
        <small>${escapeHtml(photo.name)}</small>
      </div>
    </article>
  `).join("") || '<p class="message-item">관리자 승인 후 사진이 공개됩니다.</p>';
}

function renderStoryGallery() {
  storyPhotoUrls.forEach((url) => URL.revokeObjectURL(url));
  storyPhotoUrls = [];
  const customPhotos = state.storyPhotos.map((item, index) => {
    const url = item.file ? URL.createObjectURL(item.file) : (item.src || item.public_url || "");
    if (item.file) storyPhotoUrls.push(url);
    return {
      src: url,
      alt: item.name || `추가된 웨딩 사진 ${index + 1}`,
      crop: "custom"
    };
  });
  const photos = customPhotos.slice(0, 30);
  selectedStoryPhotoIndex = Math.min(selectedStoryPhotoIndex, Math.max(0, photos.length - 1));
  $("#storyPhotoTrack").innerHTML = photos.map((photo, index) => `
    <figure class="story-photo ${photo.crop}" data-story-photo="${index}">
      <img src="${photo.src}" alt="${escapeHtml(photo.alt)}" loading="${index < 2 ? "eager" : "lazy"}" />
      <figcaption>${String(index + 1).padStart(2, "0")}</figcaption>
    </figure>
  `).join("");
  $("#storyPhotoIndex").innerHTML = photos.map((photo, index) => `
    <button class="story-photo-thumb ${index === selectedStoryPhotoIndex ? "is-selected" : ""}" type="button" data-story-index="${index}" aria-label="${index + 1}번 사진 크게 보기" aria-pressed="${index === selectedStoryPhotoIndex}">
      <img src="${photo.src}" alt="" loading="lazy" />
      <span>${String(index + 1).padStart(2, "0")}</span>
    </button>
  `).join("");
  $("#storyPhotoCount").textContent = `${photos.length}장의 사진 · 옆으로 넘겨보세요`;
  $("#adminStoryPhotoCount").textContent = String(photos.length);
  const heroPhoto = photos[0] || defaultHeroPhoto;
  $(".hero-photo").src = heroPhoto.src;
  $(".hero-photo").alt = heroPhoto.alt;
  const featuredPhoto = photos[1] || defaultFeaturedPhoto;
  $("#featuredWeddingPhoto").src = featuredPhoto.src;
  $("#featuredWeddingPhoto").alt = featuredPhoto.alt;
}

function selectStoryPhoto(index, scroll = true) {
  const photos = $$("[data-story-photo]");
  if (!photos.length) return;
  selectedStoryPhotoIndex = Math.max(0, Math.min(index, photos.length - 1));
  $$("[data-story-index]").forEach((button, buttonIndex) => {
    const selected = buttonIndex === selectedStoryPhotoIndex;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  if (scroll) {
    $("#storyPhotoTrack").scrollTo({
      left: photos[selectedStoryPhotoIndex].offsetLeft - 6,
      behavior: "smooth"
    });
  }
}

function renderAdmin() {
  const pending = state.photos.filter((photo) => !photo.approved);
  const approved = state.photos.filter((photo) => photo.approved);
  $("#rsvpCount").textContent = state.rsvps.length;
  $("#pendingCount").textContent = pending.length;
  $("#approvedCount").textContent = approved.length;
  $("#adminStoryPhotoCount").textContent = String(state.storyPhotos.length);
  $("#rsvpList").innerHTML = state.rsvps.slice().reverse().map((rsvp) => `
    <div class="admin-item">
      <b>${escapeHtml(rsvp.name)} · ${escapeHtml(rsvp.side)} · ${escapeHtml(rsvp.attending)}</b>
      <p>${escapeHtml(rsvp.meal)} / 동행 ${escapeHtml(rsvp.companions)}명</p>
      <small>${escapeHtml(rsvp.message || "메시지 없음")}</small>
    </div>
  `).join("") || '<p class="admin-item">참석 응답이 없습니다.</p>';

  $("#pendingPhotos").innerHTML = pending.map((photo) => `
    <div class="admin-item">
      ${photo.dataUrl || photo.previewUrl ? `<img src="${photo.dataUrl || photo.previewUrl}" alt="" />` : ""}
      <b>${escapeHtml(photo.name)} · ${escapeHtml(photo.categoryName)}</b>
      <p>${escapeHtml(photo.caption || "메시지 없음")}</p>
      <div class="admin-actions">
        <button type="button" data-approve="${photo.id}">승인</button>
        <button type="button" data-delete="${photo.id}">삭제</button>
      </div>
    </div>
  `).join("") || '<p class="admin-item">승인 대기 사진이 없습니다.</p>';
}

function updateAdminAccess() {
  const isLoggedIn = state.cloudEnabled
    ? cloud.hasSession()
    : localStorage.getItem("wq_admin_authenticated") === "true"
      || sessionStorage.getItem("wq_admin_authenticated") === "true";
  $("#adminLogin").hidden = isLoggedIn;
  $("#adminDashboard").hidden = !isLoggedIn;
}

function openMediaDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("wedding-quest-media", 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("settings")) {
        request.result.createObjectStore("settings");
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function writeMediaSetting(key, value) {
  const database = await openMediaDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction("settings", "readwrite");
    transaction.objectStore("settings").put(value, key);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

async function readMediaSetting(key) {
  const database = await openMediaDatabase();
  return new Promise((resolve, reject) => {
    const request = database.transaction("settings", "readonly").objectStore("settings").get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function deleteMediaSetting(key) {
  const database = await openMediaDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction("settings", "readwrite");
    transaction.objectStore("settings").delete(key);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

function updateBgmButton() {
  const isPlaying = !bgmAudio.paused;
  bgmToggle.classList.toggle("is-playing", isPlaying);
  bgmToggle.setAttribute("aria-label", isPlaying ? "배경음악 일시정지" : "배경음악 재생");
}

async function playBgm() {
  try {
    await bgmAudio.play();
    bgmWasPausedByUser = false;
  } catch (_error) {
    // Mobile browsers may require the visitor's first interaction.
  }
  updateBgmButton();
}

async function applyBgmSource(source, name) {
  if (customBgmUrl) URL.revokeObjectURL(customBgmUrl);
  customBgmUrl = source instanceof Blob ? URL.createObjectURL(source) : null;
  bgmAudio.src = customBgmUrl || source;
  $("#currentBgmName").textContent = name;
  bgmAudio.load();
  await playBgm();
}

async function initializeBgm() {
  const savedVolume = Number(localStorage.getItem("wq_bgm_volume") || 0.35);
  bgmAudio.volume = Number.isFinite(savedVolume) ? savedVolume : 0.35;
  $("#bgmVolume").value = String(bgmAudio.volume);
  if (localMode) {
    try {
      const customBgm = await readMediaSetting("bgm");
      if (customBgm?.file) {
        await applyBgmSource(customBgm.file, customBgm.name || "사용자 배경음악.mp3");
        return;
      }
    } catch (_error) {
      toast("저장된 배경음악을 불러오지 못했습니다.");
    }
  }
  await applyBgmSource(defaultBgmSource, "기본 배경음악");
}

async function initializeStoryPhotos() {
  try {
    const savedPhotos = await readMediaSetting("storyPhotos");
    state.storyPhotos = Array.isArray(savedPhotos) ? savedPhotos.slice(0, 30) : [];
    renderStoryGallery();
    renderAdmin();
  } catch (_error) {
    toast("추가 사진을 불러오지 못했습니다.");
  }
}

function normalizeCloudPhoto(photo) {
  const mission = missions.find(([id]) => id === photo.category);
  return {
    ...photo,
    approved: photo.status === "approved",
    isPublic: photo.is_public,
    categoryName: mission ? mission[1] : "자유사진",
    createdAt: photo.created_at
  };
}

async function loadCloudDashboard() {
  if (!state.cloudEnabled || !cloud.hasSession()) return;
  const dashboard = await cloud.getDashboard();
  adminPhotoUrls.forEach((url) => URL.revokeObjectURL(url));
  adminPhotoUrls = [];
  state.rsvps = dashboard.rsvps || [];
  state.photos = await Promise.all((dashboard.photos || []).map(async (photo) => {
    const normalized = normalizeCloudPhoto(photo);
    try {
      normalized.previewUrl = await cloud.getAdminPhotoUrl(photo.id);
      adminPhotoUrls.push(normalized.previewUrl);
    } catch (_error) {
      normalized.previewUrl = "";
    }
    return normalized;
  }));
  renderAdmin();
  renderGallery();
}

async function initializeCloud() {
  if (!cloud) return;
  if (state.cloudRequired) setSubmissionAvailability(false);
  state.cloudEnabled = await cloud.connect();
  if (!state.cloudEnabled) {
    setSubmissionAvailability(false, state.cloudRequired);
    return;
  }
  try {
    const result = await cloud.getWedding();
    const remote = result.wedding?.config || {};
    applyWeddingConfig({
      ...weddingConfig,
      ...remote,
      couple: { ...weddingConfig.couple, ...remote.couple },
      wedding: { ...weddingConfig.wedding, ...remote.wedding },
      venue: { ...weddingConfig.venue, ...remote.venue },
      invitation: { ...weddingConfig.invitation, ...remote.invitation },
      accounts: remote.accounts || weddingConfig.accounts
    });
    state.photos = (result.photos || []).map(normalizeCloudPhoto);
    const galleryMedia = (result.media || []).filter((item) => item.media_type === "gallery");
    if (galleryMedia.length) state.storyPhotos = galleryMedia.map((item) => ({ src: item.public_url }));
    const remoteBgm = (result.media || []).find((item) => item.media_type === "bgm");
    if (remoteBgm?.public_url) await applyBgmSource(remoteBgm.public_url, "관리자 배경음악");
    render();
    updateCountdown();
    updateAdminAccess();
    setSubmissionAvailability(true);
    await loadCloudDashboard();
  } catch (error) {
    console.warn("Wedding Quest cloud initialization failed", error);
    state.cloudEnabled = false;
    setSubmissionAvailability(false, state.cloudRequired);
  }
}

function render() {
  renderMissions();
  renderGuestbook();
  renderGallery();
  renderStoryGallery();
  renderAdmin();
}

function initializeScrollReveal() {
  const revealGroups = [
    ".invitation-message > *",
    ".featured-wedding-photo",
    ".wedding-calendar-section > *",
    ".wedding-countdown > *",
    ".venue-section > *",
    ".wedding-gallery > *",
    ".game-entry-button",
    ".account-panel",
    ".forms-grid > *"
  ];
  const elements = $$(revealGroups.join(","));
  elements.forEach((element, index) => {
    element.classList.add("scroll-reveal");
    element.style.setProperty("--reveal-delay", `${(index % 4) * 70}ms`);
  });
  document.documentElement.classList.add("reveal-enabled");

  if (!("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8%" });
  elements.forEach((element) => observer.observe(element));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function textWithBreaks(value) {
  return escapeHtml(value || "").replaceAll("\n", "<br />");
}

function applyWeddingConfig(config = weddingConfig) {
  const couple = config.couple || {};
  const wedding = config.wedding || {};
  const venue = config.venue || {};
  const invitation = config.invitation || {};
  weddingDate = new Date(wedding.dateTime || weddingDate);

  $(".brand small").textContent = `${couple.groomDisplayName || "세환"}과 ${couple.brideDisplayName || "자영"}`;
  const names = $$("#coupleNames span");
  if (names[0]) names[0].textContent = couple.groomDisplayName || "세환";
  if (names[1]) names[1].textContent = couple.brideDisplayName || "자영";
  $(".wedding-date").innerHTML = `${escapeHtml(wedding.dateLabel || "")} <b>${escapeHtml(wedding.timeLabel || "")}</b>`;
  $(".wedding-place").textContent = `${venue.name || ""} · ${venue.floor || ""}`;
  $("#invitationMessageTitle").innerHTML = textWithBreaks(invitation.title);
  const message = $(".invitation-message > p:not(.section-label)");
  if (message) message.innerHTML = textWithBreaks(invitation.message);
  const familyLines = $$(".family-lines p");
  if (familyLines[0]) familyLines[0].innerHTML = `<b>${escapeHtml(invitation.groomFamily || "")}</b> <strong>${escapeHtml(couple.groomDisplayName || "")}</strong>`;
  if (familyLines[1]) familyLines[1].innerHTML = `<b>${escapeHtml(invitation.brideFamily || "")}</b> <strong>${escapeHtml(couple.brideDisplayName || "")}</strong>`;
  $(".venue-name").textContent = venue.name || "";
  const venueParagraph = $(".venue-location > p:not(.venue-name)");
  if (venueParagraph) venueParagraph.textContent = venue.floor || "";
  $(".venue-location address").textContent = venue.address || "";
  const transport = $$(".transport-content dd");
  if (transport[0]) transport[0].textContent = venue.subway || "";
  if (transport[1]) transport[1].textContent = `${venue.floor || ""} ${venue.name || ""}`.trim();
  if (transport[2]) transport[2].textContent = venue.parking || "";
  const sentence = $(".dday-sentence");
  if (sentence) sentence.innerHTML = `${escapeHtml(couple.groomFullName || "장세환")} <span aria-hidden="true">♥</span> ${escapeHtml(couple.brideFullName || "윤자영")}의 결혼식이 <b id="countdownSentenceDays">0</b>일 남았습니다.`;
  const accountPanel = $(".account-panel");
  if (accountPanel && Array.isArray(config.accounts)) {
    accountPanel.querySelectorAll(".account-row").forEach((row) => row.remove());
    accountPanel.insertAdjacentHTML("beforeend", config.accounts.map((account) => {
      const accountText = `${account.bank} ${account.number}`;
      return `<div class="account-row"><span>${escapeHtml(account.label)}</span><code>${escapeHtml(accountText)}</code><button data-copy="${escapeHtml(accountText)}">복사</button></div>`;
    }).join(""));
  }
}

function formDataObject(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function loadImageFile(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("지원하지 않는 이미지 형식입니다."));
    };
    image.src = url;
  });
}

async function compressGuestbookPhoto(file, maxEdge = 1280, quality = 0.78) {
  const image = await loadImageFile(file);
  const scale = Math.min(1, maxEdge / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}

async function compressGalleryPhoto(file) {
  const dataUrl = await compressGuestbookPhoto(file, 1800, 0.84);
  const blob = await fetch(dataUrl).then((response) => response.blob());
  return new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" });
}

document.addEventListener("click", async (event) => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) setView(viewButton.dataset.view);

  const copyButton = event.target.closest("[data-copy]");
  if (copyButton) {
    await navigator.clipboard.writeText(copyButton.dataset.copy);
    toast("계좌번호를 복사했습니다.");
  }

  const mission = event.target.closest("[data-mission]");
  if (mission) {
    state.selectedMission = mission.dataset.mission;
    if ($("#photoCategory")) $("#photoCategory").value = state.selectedMission;
    renderMissions();
  }

  const storyThumbnail = event.target.closest("[data-story-index]");
  if (storyThumbnail) selectStoryPhoto(Number(storyThumbnail.dataset.storyIndex));

  const approve = event.target.closest("[data-approve]");
  if (approve) {
    if (state.cloudEnabled) {
      try {
        await cloud.approvePhoto(approve.dataset.approve);
        await loadCloudDashboard();
        toast("사진을 공개했습니다.");
      } catch (error) {
        toast(error.message);
      }
      return;
    }
    const photo = state.photos.find((item) => item.id === approve.dataset.approve);
    if (photo) photo.approved = true;
    save();
    render();
    toast("사진을 공개했습니다.");
  }

  const del = event.target.closest("[data-delete]");
  if (del) {
    if (state.cloudEnabled) {
      try {
        await cloud.deletePhoto(del.dataset.delete);
        await loadCloudDashboard();
        toast("사진을 삭제했습니다.");
      } catch (error) {
        toast(error.message);
      }
      return;
    }
    state.photos = state.photos.filter((item) => item.id !== del.dataset.delete);
    save();
    render();
    toast("사진을 삭제했습니다.");
  }
});

$("#rsvpForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const values = formDataObject(form);
  if (state.cloudRequired && !state.cloudEnabled) {
    toast("현재 온라인 접수를 사용할 수 없습니다. 잠시 후 다시 시도해 주세요.");
    return;
  }
  try {
    if (state.cloudEnabled) {
      await cloud.submitRsvp(window.WQ_RUNTIME.weddingSlug, values);
    } else {
      state.rsvps.push({ ...values, createdAt: new Date().toISOString() });
      save();
      render();
    }
    form.reset();
    resetFormTiming(form);
    toast("참석 여부가 저장되었습니다.");
  } catch (error) {
    toast(error.message || "참석 여부를 저장하지 못했습니다.");
  }
});

$("#photoForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = formDataObject(form);
  const files = Array.from(form.photo.files).slice(0, 10);
  if (!files.length) return;
  if (state.cloudRequired && !state.cloudEnabled) {
    toast("현재 사진 접수를 사용할 수 없습니다. 잠시 후 다시 시도해 주세요.");
    return;
  }
  if (data.isPublic === "true" && data.publicationConsent !== "true") {
    toast("사진 공개에 동의하거나 공개 여부를 비공개로 선택해 주세요.");
    return;
  }
  const invalidFile = files.find((file) => (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type)
    || file.size > 10 * 1024 * 1024
  ));
  if (invalidFile) {
    toast("각 사진은 10MB 이하 JPG, PNG, WebP 파일이어야 합니다.");
    return;
  }
  const submitButton = form.querySelector('[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = "사진 처리 중...";
  try {
    const dataUrls = [];
    for (const file of files) dataUrls.push(await compressGuestbookPhoto(file));
    const mission = missions.find(([id]) => id === data.category);
    const createdAt = new Date().toISOString();
    if (state.cloudEnabled) {
      for (let index = 0; index < dataUrls.length; index += 1) {
        const blob = await fetch(dataUrls[index]).then((response) => response.blob());
        const upload = new File([blob], `guest-${Date.now()}-${index + 1}.jpg`, { type: "image/jpeg" });
        await cloud.submitPhoto(window.WQ_RUNTIME.weddingSlug, data, upload);
      }
      form.reset();
      resetFormTiming(form);
      $("#photoFileHint").textContent = "한 번에 최대 10장까지 선택할 수 있습니다.";
      toast(`${dataUrls.length}장의 사진을 등록했습니다. 관리자 승인 후 공개됩니다.`);
      return;
    }
    const newPhotos = dataUrls.map((dataUrl, index) => ({
      id: crypto.randomUUID(),
      name: data.name,
      category: data.category,
      categoryName: mission ? mission[1] : "자유사진",
      caption: data.caption,
      isPublic: data.isPublic === "true",
      dataUrl,
      approved: false,
      createdAt,
      batchIndex: index
    }));
    state.photos.push(...newPhotos);
    try {
      save();
    } catch (_error) {
      state.photos.splice(-newPhotos.length, newPhotos.length);
      throw new Error("저장 공간이 부족합니다. 사진 수를 줄여 다시 시도해 주세요.");
    }
    form.reset();
    resetFormTiming(form);
    $("#photoFileHint").textContent = "한 번에 최대 10장까지 선택할 수 있습니다.";
    render();
    toast(`${newPhotos.length}장의 사진을 등록했습니다. 관리자 승인 후 공개됩니다.`);
  } catch (error) {
    toast(error.message || "사진을 처리하지 못했습니다.");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "사진과 글 남기기";
  }
});

$("#photoForm").photo.addEventListener("change", (event) => {
  const count = Math.min(event.target.files.length, 10);
  $("#photoFileHint").textContent = count
    ? `${count}장 선택됨${event.target.files.length > 10 ? " · 처음 10장만 등록됩니다." : ""}`
    : "한 번에 최대 10장까지 선택할 수 있습니다.";
});

$("#photoCategory").addEventListener("change", (event) => {
  state.selectedMission = event.target.value;
  renderMissions();
});

$$('[data-perspective]').forEach((button) => {
  button.addEventListener("click", () => {
    gameState.perspective = button.dataset.perspective;
    $$('[data-perspective]').forEach((option) => {
      option.classList.toggle("is-selected", option === button);
    });
  });
});

$("#startGameWithMusic").addEventListener("click", startGame);
$("#gameManualNext").addEventListener("click", () => {
  window.clearTimeout(gameState.advanceTimer);
  advanceGame();
});

[$("#gameBack"), $("#gameTitleBack"), $("#gameEndingBack")].forEach((button) => {
  button.addEventListener("click", () => setView("normal"));
});

$("#gameMusicToggle").addEventListener("click", async () => {
  if (gameState.mode === "title") {
    await startGame();
    return;
  }
  if (bgmAudio.paused) {
    try {
      await bgmAudio.play();
    } catch (_error) {
      toast("음악을 재생할 수 없습니다. 수동 진행으로 계속할 수 있어요.");
    }
  } else {
    bgmAudio.muted = !bgmAudio.muted;
  }
  updateBgmButton();
  updateGameMusicButton();
});

$("#adminLoginForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const credentials = formDataObject(form);
  if (state.cloudRequired && !state.cloudEnabled) {
    $("#adminLoginError").textContent = "현재 관리자 서버에 연결할 수 없습니다.";
    return;
  }
  if (state.cloudEnabled) {
    try {
      const loginId = credentials.username.trim().toLowerCase();
      const loginEmail = loginId === adminCredentials.username ? cloudAdminEmail : loginId;
      await cloud.login(loginEmail, credentials.password);
      $("#adminLoginError").textContent = "";
      form.reset();
      updateAdminAccess();
      await loadCloudDashboard();
    } catch (error) {
      $("#adminLoginError").textContent = error.message || "이메일 또는 비밀번호를 확인해주세요.";
    }
    return;
  }
  const matches = credentials.username === adminCredentials.username
    && credentials.password === adminCredentials.password;
  if (!matches) {
    $("#adminLoginError").textContent = "아이디 또는 비밀번호를 확인해주세요.";
    return;
  }
  localStorage.setItem("wq_admin_authenticated", "true");
  $("#adminLoginError").textContent = "";
  form.reset();
  updateAdminAccess();
  renderAdmin();
});

$("#adminLogout").addEventListener("click", () => {
  if (state.cloudEnabled) cloud.logout();
  localStorage.removeItem("wq_admin_authenticated");
  sessionStorage.removeItem("wq_admin_authenticated");
  updateAdminAccess();
});

window.addEventListener("wq:session-expired", () => {
  updateAdminAccess();
  $("#adminLoginError").textContent = "로그인 세션이 만료되었습니다. 다시 로그인해 주세요.";
  toast("관리자 로그인이 만료되었습니다.");
});

window.addEventListener("wq:service-unavailable", () => {
  if (!state.cloudRequired) return;
  state.cloudEnabled = false;
  setSubmissionAvailability(false, true);
});

$("#retryService").addEventListener("click", async (event) => {
  event.currentTarget.disabled = true;
  event.currentTarget.textContent = "연결 중...";
  await initializeCloud();
  event.currentTarget.disabled = false;
  event.currentTarget.textContent = "다시 연결";
});

$("#downloadRsvpCsv").addEventListener("click", () => {
  const escapeCsv = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const rows = [
    ["이름", "구분", "참석 여부", "식사 여부", "동행 인원", "축하 메시지", "접수 시각"],
    ...state.rsvps.map((item) => [
      item.name,
      item.side,
      item.attending,
      item.meal,
      item.companions,
      item.message,
      item.created_at || item.createdAt
    ])
  ];
  const csv = `\uFEFF${rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n")}`;
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `wedding-rsvp-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
});

$("#bgmFile").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  if (file.type !== "audio/mpeg" && !file.name.toLowerCase().endsWith(".mp3")) {
    toast("MP3 파일만 등록할 수 있습니다.");
    event.target.value = "";
    return;
  }
  if (file.size > 12 * 1024 * 1024) {
    toast("12MB 이하의 MP3 파일을 선택해주세요.");
    event.target.value = "";
    return;
  }
  try {
    if (state.cloudEnabled) {
      await cloud.uploadMedia(window.WQ_RUNTIME.weddingSlug, "bgm", file);
      await applyBgmSource(file, file.name);
      toast("배경음악을 변경했습니다.");
      return;
    }
    await writeMediaSetting("bgm", { file, name: file.name });
    await applyBgmSource(file, file.name);
    toast("배경음악을 변경했습니다.");
  } catch (_error) {
    toast("배경음악을 저장하지 못했습니다.");
  }
});

$("#resetBgm").addEventListener("click", async () => {
  if (state.cloudEnabled) {
    try {
      await cloud.resetMedia(window.WQ_RUNTIME.weddingSlug, "bgm");
    } catch (error) {
      toast(error.message);
      return;
    }
  }
  await deleteMediaSetting("bgm");
  $("#bgmFile").value = "";
  await applyBgmSource(defaultBgmSource, "기본 배경음악");
  toast("기본 배경음악으로 변경했습니다.");
});

$("#bgmVolume").addEventListener("input", (event) => {
  bgmAudio.volume = Number(event.target.value);
  localStorage.setItem("wq_bgm_volume", event.target.value);
});

$("#storyPhotoFiles").addEventListener("change", async (event) => {
  const input = event.target;
  const availableSlots = 30 - state.storyPhotos.length;
  const selectedFiles = Array.from(input.files).slice(0, Math.max(0, availableSlots));
  if (!selectedFiles.length) {
    toast("사진은 최대 30장까지 등록할 수 있습니다.");
    input.value = "";
    return;
  }
  const invalidFile = selectedFiles.find((file) => !file.type.startsWith("image/") || file.size > 8 * 1024 * 1024);
  if (invalidFile) {
    toast("각 사진은 8MB 이하의 이미지 파일이어야 합니다.");
    input.value = "";
    return;
  }
  input.disabled = true;
  let uploadedCount = 0;
  let duplicateCount = 0;
  try {
    const optimizedFiles = [];
    for (const file of selectedFiles) optimizedFiles.push(await compressGalleryPhoto(file));
    if (state.cloudEnabled) {
      for (let index = 0; index < optimizedFiles.length; index += 1) {
        const result = await cloud.uploadMedia(
          window.WQ_RUNTIME.weddingSlug,
          "gallery",
          optimizedFiles[index],
          state.storyPhotos.length
        );
        const src = result.media.public_url;
        if (result.duplicate || state.storyPhotos.some((item) => (item.src || item.public_url) === src)) {
          duplicateCount += 1;
          continue;
        }
        state.storyPhotos.push({ src, name: optimizedFiles[index].name });
        uploadedCount += 1;
        renderStoryGallery();
        renderAdmin();
      }
      const duplicateMessage = duplicateCount ? ` · 중복 ${duplicateCount}장 제외` : "";
      toast(`${uploadedCount}장의 사진을 추가했습니다.${duplicateMessage}`);
      return;
    }
    state.storyPhotos = [
      ...state.storyPhotos,
      ...optimizedFiles.map((file) => ({ file, name: file.name }))
    ].slice(0, 30);
    await writeMediaSetting("storyPhotos", state.storyPhotos);
    renderStoryGallery();
    renderAdmin();
    toast(`${selectedFiles.length}장의 사진을 추가했습니다.`);
  } catch (error) {
    const progress = uploadedCount ? `${uploadedCount}장은 저장됨 · ` : "";
    toast(`${progress}${error.message || "사진을 저장하지 못했습니다."}`);
  } finally {
    input.disabled = false;
    input.value = "";
  }
});

$("#resetStoryPhotos").addEventListener("click", async () => {
  if (state.cloudEnabled) {
    try {
      await cloud.resetMedia(window.WQ_RUNTIME.weddingSlug, "gallery");
    } catch (error) {
      toast(error.message);
      return;
    }
  }
  await deleteMediaSetting("storyPhotos");
  state.storyPhotos = [];
  renderStoryGallery();
  renderAdmin();
  toast("추가 사진을 모두 삭제했습니다.");
});

$("#storyPhotoPrev").addEventListener("click", () => {
  selectStoryPhoto(selectedStoryPhotoIndex - 1);
});

$("#storyPhotoNext").addEventListener("click", () => {
  selectStoryPhoto(selectedStoryPhotoIndex + 1);
});

let storyScrollFrame = null;
$("#storyPhotoTrack").addEventListener("scroll", () => {
  window.cancelAnimationFrame(storyScrollFrame);
  storyScrollFrame = window.requestAnimationFrame(() => {
    const track = $("#storyPhotoTrack");
    const photos = $$("[data-story-photo]");
    if (!photos.length) return;
    const closest = photos.reduce((best, photo, index) => (
      Math.abs(photo.offsetLeft - track.scrollLeft) < Math.abs(photos[best].offsetLeft - track.scrollLeft)
        ? index
        : best
    ), 0);
    selectStoryPhoto(closest, false);
  });
});

bgmToggle.addEventListener("click", async () => {
  if (bgmAudio.paused) {
    await playBgm();
  } else {
    bgmAudio.pause();
    bgmWasPausedByUser = true;
    updateBgmButton();
  }
});

bgmAudio.addEventListener("play", updateBgmButton);
bgmAudio.addEventListener("pause", updateBgmButton);
bgmAudio.addEventListener("play", updateGameMusicButton);
bgmAudio.addEventListener("pause", updateGameMusicButton);
bgmAudio.addEventListener("volumechange", updateGameMusicButton);
bgmAudio.addEventListener("loadedmetadata", () => {
  $("#gameDuration").textContent = formatDuration(bgmAudio.duration);
});
bgmAudio.addEventListener("timeupdate", () => {
  if (gameState.mode !== "playing" || !bgmAudio.duration) return;
  updateKaraokeLyrics();
  if (!gameState.syncToMusic) return;
  let target = 0;
  gameChapters.forEach((chapter, index) => {
    if (bgmAudio.currentTime >= chapter.cue) target = index;
  });
  if (target > gameState.chapter) {
    for (let index = gameState.chapter; index < target; index += 1) gameState.completed.add(index);
    renderGameChapter(target);
  }
  updateGameSceneFrame(bgmAudio.currentTime);
});
bgmAudio.addEventListener("ended", () => {
  if (gameState.mode === "playing") showGameEnding();
});
document.addEventListener("pointerdown", (event) => {
  if (event.target.closest("#bgmToggle")) return;
  if (!bgmWasPausedByUser && bgmAudio.paused) playBgm();
}, { once: true, capture: true });

applyWeddingConfig();
resetFormTiming($("#rsvpForm"));
resetFormTiming($("#photoForm"));
updateCountdown();
window.setInterval(updateCountdown, 60000);
render();
updateAdminAccess();
renderMemoryFragments();
initializeBgm();
if (!state.cloudRequired) initializeStoryPhotos();
initializeScrollReveal();
initializeCloud();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
