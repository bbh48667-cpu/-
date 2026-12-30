// The position of each sound is given in percentages of the original painting.
const layers = {
  lake: "湖水", wind: "林风", crickets: "虫鸣", fire: "炉火",
  rain: "细雨", waves: "海浪", birds: "鸟鸣", brook: "溪流"
};

const scenes = [
  {
    id: "lake", title: "月下松湖", en: "Moonlit Lake",
    verse: "晚风穿过松林，月光在湖面轻轻摇晃。",
    mix: { lake: 68, wind: 44, crickets: 17, fire: 26 },
    spots: [["wind", 51, 42], ["fire", 84, 50], ["lake", 63, 68]],
    focus: 73, tone: "#ffdda0", tint: "#061729"
  },
  {
    id: "grove", title: "竹林听雨", en: "Bamboo Rain",
    verse: "雨滴顺着竹叶，一声一声落在青石上。",
    mix: { rain: 76, wind: 26, birds: 19, brook: 20 },
    spots: [["wind", 50, 32], ["birds", 82, 36], ["rain", 67, 61]],
    focus: 70, tone: "#dcf2bd", tint: "#061c18"
  },
  {
    id: "coast", title: "落日潮汐", en: "Amber Coast",
    verse: "潮水走了又来，带走最后一缕霞光。",
    mix: { waves: 82, wind: 24, lake: 12 },
    spots: [["wind", 70, 29], ["waves", 56, 60], ["lake", 81, 65]],
    focus: 71, tone: "#ffdaac", tint: "#21152c"
  },
  {
    id: "meadow", title: "风过原野", en: "Open Meadow",
    verse: "草浪涌过山坡，云影慢慢掠过风车。",
    mix: { wind: 57, birds: 58, crickets: 15 },
    spots: [["birds", 51, 38], ["wind", 81, 47], ["crickets", 62, 65]],
    focus: 72, tone: "#ffeda8", tint: "#10251e"
  },
  {
    id: "brook", title: "红枫溪谷", en: "Maple Creek",
    verse: "一片枫叶打着旋，跟着溪水去了远方。",
    mix: { brook: 78, wind: 27, birds: 33, lake: 10 },
    spots: [["wind", 54, 34], ["birds", 83, 30], ["brook", 71, 61]],
    focus: 70, tone: "#ffd59a", tint: "#251718"
  },
  {
    id: "hearth", title: "雪夜炉火", en: "Winter Hearth",
    verse: "窗外的雪落得很轻，炉火偶尔响一声。",
    mix: { fire: 78, wind: 22, rain: 12 },
    spots: [["wind", 53, 34], ["rain", 62, 57], ["fire", 84, 53]],
    focus: 75, tone: "#ffcd8c", tint: "#241816"
  }
];
