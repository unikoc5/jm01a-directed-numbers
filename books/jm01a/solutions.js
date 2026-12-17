/**
 * Worked solutions for JM01 (A) Directed Numbers, following the teacher's ANS.
 * Basic step buttons only: one column under the question number.
 */

import { t, pin } from "../../engine/authoring.js";

export const SOLUTIONS = [
  {
    id: "q1",
    boxes: [
      { steps: [
        t("$P = -2$, $Q = +6$, $R = +10$"),
        t("$S = -6$, $T = -10$"),
      ] },
    ],
  },
  {
    id: "q2",
    boxes: [
      { steps: [
        t("(a) $A = -1$, $B = 1$, $C = 3$"),
        t("(b) $A = -6$, $B = 2$, $C = 6$"),
        t("(c) $A = -1$, $B = -0.5$, $C = 0.5$"),
        t("(d) $A = -\\frac{3}{4}$, $B = -\\frac{1}{4}$, $C = \\frac{1}{2}$"),
      ] },
    ],
  },
  {
    id: "q3",
    boxes: [
      { steps: [
        t("(a) Mark $-5$, $-1$, $0$, $2$ and $9$ on the line from $-6$ to $+10$."),
        t("(b) $-5,\\ -1,\\ 0,\\ 2,\\ 9$"),
      ] },
    ],
  },
  {
    id: "q4",
    boxes: [{
      bare: true,
      steps: [
        pin(102, 601.5, 163, 619.5, "$-4$"),
        pin(197, 601.5, 259, 619.5, "$-2$"),
        pin(293, 601.5, 355, 619.5, "$0$"),
        pin(102, 620.5, 163, 638.5, "$+3$"),
        pin(196, 620.5, 258, 638.5, "$+4$"),
        pin(292, 620.5, 350, 638.5, "$+6$"),
        pin(87, 674.0, 175, 692.0, "$-4$ and $+4$"),
      ],
    }],
  },
  {
    id: "q5",
    boxes: [
      { steps: [
        t("(a) $-2,\\ -1,\\ 0,\\ 1,\\ 2,\\ 3,\\ 4,\\ 5$"),
        t("(b) smallest $= -2$, greatest $= +3$"),
      ] },
    ],
  },
  {
    id: "q6",
    boxes: [
      { steps: [
        t("(a) Positive: $18,\\ +700,\\ \\frac{1}{64},\\ 0.01$"),
        t("(b) Negative: $-3.14,\\ -20,\\ -18$"),
        t("(c) $0$ is neither positive nor negative."),
      ] },
    ],
  },
  {
    id: "q7",
    boxes: [{
      bare: true,
      steps: [
        pin(62, 224, 231, 250, "(a) $-\\frac{7}{4} > -\\frac{8}{4} = -2$, $-\\frac{1}{5} > -1$"),
        pin(62, 248, 215, 273, "$\\therefore\\ -2 < -\\frac{7}{4} < -\\frac{1}{5} < 3$"),
        pin(308, 224, 503, 250, "(b) $-\\frac{1}{2} = -0.5 < -0.3$, $\\frac{9}{2} = 4\\frac{1}{2} > 4$"),
        pin(308, 248, 455, 273, "$\\therefore\\ -\\frac{1}{2} < -0.3 < 4 < \\frac{9}{2}$"),
        pin(70, 330, 290, 360, "(c) $\\frac{5}{6} > \\frac{4}{5} > \\frac{1}{2} > -\\frac{1}{2} > -\\frac{4}{5} > -\\frac{5}{6}$"),
        pin(310, 330, 542, 360, "(d) $3 > 2 > -\\frac{15}{4} > -4 > -\\frac{13}{3} > -14$"),
      ],
    }],
  },
  {
    id: "q8",
    boxes: [{
      bare: true,
      steps: [
        pin(59, 452, 273, 480, "(a) $+5,\\ +\\frac{7}{2},\\ +2.5,\\ -\\frac{5}{2},\\ -3,\\ -4.5$"),
        pin(59, 506, 234, 526, "(b) On the line, from left to right:"),
        pin(59, 528, 305, 558, "$-4.5,\\ -\\frac{5}{2},\\ -3,\\ 0,\\ +1,\\ +2.5,\\ +\\frac{7}{2},\\ +5$"),
      ],
    }],
  },
  {
    id: "q9",
    boxes: [{
      bare: true,
      steps: [
        pin(301.0, 604.0, 325.0, 622.0, "$-1$"),
        pin(299.0, 623.0, 331.0, 641.0, "$+2$ m"),
        pin(358, 642.5, 503, 657.0, "4 seats to the left"),
        pin(388, 661.0, 517, 676.0, "Edward buying 3 apples"),
      ],
    }],
  },
  {
    id: "q11",
    boxes: [{
      bare: true,
      steps: [
        pin(514, 763.0, 540, 781.0, "$-4$"),
        pin(514, 781.0, 540, 799.0, "$+3$"),
      ],
    }],
  },
  {
    id: "q10",
    boxes: [
      { steps: [
        t("$+20^\\circ\\text{C}$"),
      ] },
    ],
  },
  {
    id: "q11b",
    boxes: [
      { steps: [
        t("$= 8 + (-12) = 8 - 12$"),
        t("$= \\underline{-4}$"),
      ] },
    ],
  },
  {
    id: "q12",
    boxes: [
      { steps: [
        t("$= -14 + (-17)$"),
        t("$= \\underline{-31}$"),
      ] },
    ],
  },
  {
    id: "q13",
    boxes: [
      { steps: [
        t("$= -12 + (-16)$"),
        t("$= \\underline{-28}$"),
      ] },
    ],
  },
  {
    id: "q14",
    boxes: [
      { steps: [
        t("$= -23 - (-28) = -23 + 28$"),
        t("$= \\underline{+5}$"),
      ] },
    ],
  },
  {
    id: "q15",
    boxes: [
      { steps: [
        t("$= -13 + 35 + (-3)$"),
        t("$= 22 - 3$"),
        t("$= \\underline{19}$"),
      ] },
    ],
  },
  {
    id: "q16",
    boxes: [
      { steps: [
        t("$= 4 + (-10) + 9$"),
        t("$= -6 + 9$"),
        t("$= \\underline{3}$"),
      ] },
    ],
  },
  {
    id: "q17",
    boxes: [
      { steps: [
        t("$= -3 + 10 + 5$"),
        t("$= \\underline{12}$"),
      ] },
    ],
  },
  {
    id: "q18",
    boxes: [
      { steps: [
        t("$= -3 - 4 - (-42)$"),
        t("$= -7 + 42$"),
        t("$= \\underline{35}$"),
      ] },
    ],
  },
  {
    id: "q20",
    boxes: [
      { steps: [
        t("$= -\\frac{1}{6} - \\frac{1}{3}$"),
        t("$= -\\frac{1}{6} - \\frac{2}{6} = -\\frac{3}{6}$"),
        t("$= \\underline{-\\frac{1}{2}}$"),
      ] },
    ],
  },
  {
    id: "q19",
    boxes: [
      { steps: [
        t("$= -\\frac{4}{3} - \\frac{5}{2}$"),
        t("$= -\\frac{8}{6} - \\frac{15}{6}$"),
        t("$= -\\frac{23}{6} = \\underline{-3\\frac{5}{6}}$"),
      ] },
    ],
  },
  {
    id: "q21",
    boxes: [
      { steps: [
        t("$= \\frac{6}{7} + \\frac{1}{3} + \\frac{1}{2}$"),
        t("$= \\frac{36}{42} + \\frac{14}{42} + \\frac{21}{42}$"),
        t("$= \\frac{71}{42} = \\underline{1\\frac{29}{42}}$"),
      ] },
    ],
  },
  {
    id: "q22",
    boxes: [
      { steps: [
        t("$= 4\\frac{1}{2} - \\left(-\\frac{5}{6} - 1\\frac{1}{2}\\right)$"),
        t("$= \\frac{9}{2} - \\left(-\\frac{14}{6}\\right)$"),
        t("$= \\frac{27}{6} + \\frac{14}{6} = \\frac{41}{6}$"),
        t("$= \\underline{6\\frac{5}{6}}$"),
      ] },
    ],
  },
  {
    id: "q23",
    boxes: [
      { steps: [
        t("$= 0.8 + (-1.36)$"),
        t("$= \\underline{-0.56}$"),
      ] },
    ],
  },
  {
    id: "q24",
    boxes: [
      { steps: [
        t("$= -0.5 - (-2.8) = -0.5 + 2.8$"),
        t("$= \\underline{2.3}$"),
      ] },
    ],
  },
  {
    id: "q25",
    boxes: [
      { steps: [
        t("$= 32.6 - 23.3$"),
        t("$= \\underline{9.3}$"),
      ] },
    ],
  },
  {
    id: "q26",
    boxes: [
      { steps: [
        t("$= -62.8 + (-43.7)$"),
        t("$= \\underline{-106.5}$"),
      ] },
    ],
  },
  {
    id: "q27",
    boxes: [
      { steps: [
        t("$= 6.8 - 3.3 + (-9.6)$"),
        t("$= 3.5 - 9.6$"),
        t("$= \\underline{-6.1}$"),
      ] },
    ],
  },
  {
    id: "q28",
    boxes: [
      { steps: [
        t("$= -20.1 - 10.1 + 35.2$"),
        t("$= -30.2 + 35.2$"),
        t("$= \\underline{5}$"),
      ] },
    ],
  },
  {
    id: "q29",
    boxes: [
      { steps: [
        t("$= -\\frac{1}{3} + \\frac{9}{2}$"),
        t("$= -\\frac{2}{6} + \\frac{27}{6} = \\frac{25}{6}$"),
        t("$= \\underline{4\\frac{1}{6}}$"),
      ] },
    ],
  },
  {
    id: "q30",
    boxes: [
      { steps: [
        t("$= \\frac{7}{2} - \\frac{1}{3}$"),
        t("$= \\frac{21}{6} - \\frac{2}{6} = \\frac{19}{6}$"),
        t("$= \\underline{3\\frac{1}{6}}$"),
      ] },
    ],
  },
  {
    id: "q31",
    boxes: [
      { steps: [
        t("$= -8.4 + 3\\frac{1}{3}$"),
        t("$= -\\frac{42}{5} + \\frac{10}{3}$"),
        t("$= -\\frac{126}{15} + \\frac{50}{15} = -\\frac{76}{15}$"),
        t("$= \\underline{-5\\frac{1}{15}}$"),
      ] },
    ],
  },
  {
    id: "q32",
    boxes: [
      { steps: [
        t("$= \\frac{7}{2} - 6\\frac{4}{5}$"),
        t("$= \\frac{35}{10} - \\frac{68}{10} = -\\frac{33}{10}$"),
        t("$= \\underline{-3\\frac{3}{10}}$"),
      ] },
    ],
  },
  {
    id: "q34",
    boxes: [
      { steps: [
        t("$= -\\frac{1}{3} + 0.75 - \\frac{3}{4}$"),
        t("$= -\\frac{1}{3} + \\frac{3}{4} - \\frac{3}{4}$"),
        t("$= \\underline{-\\frac{1}{3}}$"),
      ] },
    ],
  },
  {
    id: "q33",
    boxes: [
      { steps: [
        t("$= 0.6 + \\frac{4}{5} - 1.2$"),
        t("$= \\frac{3}{5} + \\frac{4}{5} - \\frac{6}{5} = \\frac{1}{5}$"),
        t("$= \\underline{0.2}$"),
      ] },
    ],
  },
  {
    id: "q36",
    boxes: [
      { steps: [
        t("$= -\\frac{1}{3} + \\frac{13}{20} + \\frac{3}{4}$"),
        t("$= -\\frac{20}{60} + \\frac{39}{60} + \\frac{45}{60}$"),
        t("$= \\frac{64}{60} = \\frac{16}{15}$"),
        t("$= \\underline{1\\frac{1}{15}}$"),
      ] },
    ],
  },
  {
    id: "q35",
    boxes: [
      { steps: [
        t("$= 9.8 - 2\\frac{2}{3} - 7.5$"),
        t("$= \\frac{49}{5} - \\frac{8}{3} - \\frac{15}{2}$"),
        t("$= \\frac{294}{30} - \\frac{80}{30} - \\frac{225}{30}$"),
        t("$= \\underline{-\\frac{11}{30}}$"),
      ] },
    ],
  },
  {
    id: "q37",
    boxes: [
      { steps: [
        t("(a) Difference $= 4.5 - (-6.5) = \\underline{11^\\circ\\text{C}}$"),
        t("(b) Average $= (3 + 4.5 + 1 - 2 + 0 - 6.5 - 3.5) \\div 7$"),
        t("$= \\underline{-0.5^\\circ\\text{C}}$"),
      ] },
    ],
  },
  {
    id: "q38",
    boxes: [
      { steps: [
        t("(a) Chicago was the coldest."),
        t("(b) Difference $= 21 - (-14) = 21 + 14 = \\underline{35^\\circ\\text{C}}$"),
      ] },
    ],
  },
  {
    id: "q39",
    boxes: [
      { steps: [
        t("(a) Highest score $= +9 + 11 + (-1) + (-2) = \\underline{17}$"),
        t("(b) Lowest score $= -1 - 2 - 4 - 12 = -19$"),
        t("Difference $= 17 - (-19) = \\underline{36}$"),
      ] },
    ],
  },
  {
    id: "q40",
    boxes: [{
      bare: true,
      steps: [
        pin(200, 272.5, 279, 290.0, "$-15\\,\\text{m}$"),
        pin(201, 291.0, 280, 308.5, "$+9\\,\\text{m}$"),
        pin(65, 402, 293, 430, "(b)(i) A after $5$ h $= -15 + 5 \\times 5 = \\underline{+10\\,\\text{m}}$"),
        pin(65, 432, 260, 460, "(ii) B after $5$ h $= 9 - 6 \\times 5 = \\underline{-21\\,\\text{m}}$"),
        pin(65, 462, 270, 486, "(iii) Distance $= 10 - (-21) = \\underline{31\\,\\text{m}}$"),
      ],
    }],
  },
  {
    id: "q41",
    boxes: [{
      bare: true,
      steps: [
        pin(61, 648, 486, 670, "(a) $80 + (80 - (-40)) + (-40 - (-70)) + (70 + 20) + (100 - 20) + 100$"),
        pin(61, 674, 314, 704, "$= 80 + 120 + 30 + 90 + 80 + 100 = \\underline{500\\,\\text{m}}$"),
        pin(61, 756, 545, 778, "(b) $80 + (80 - 20) + (100 - 20) + (100 - (-40)) + (-40 - (-70)) + (0 - (-70))$"),
        pin(61, 780, 307, 808, "$= 80 + 60 + 80 + 140 + 30 + 70 = \\underline{460\\,\\text{m}}$"),
      ],
    }],
  }
];

const UNDER = {
  "q1": [6, 696, 1],
  "q2": [6, 97, 1],
  "q3": [6, 398, 1],
  "q4": [6, 547, 1],
  "q5": [6, 726, 1],
  "q6": [6, 72, 1],
  "q7": [6, 196, 1],
  "q8": [6, 395, 1],
  "q9": [6, 584, 1],
  "q11": [271, 709, 1],
  "q10": [6, 712, 1],
  "q11b": [6, 394, 0.85],
  "q12": [315, 399, 0.86],
  "q13": [6, 496, 0.87],
  "q14": [313, 504, 0.82],
  "q15": [6, 599, 1],
  "q16": [310, 603, 1],
  "q17": [6, 718, 1],
  "q18": [296, 720, 1],
  "q20": [289, 128, 1],
  "q19": [6, 130, 1],
  "q21": [6, 303, 1],
  "q22": [290, 305, 1],
  "q23": [6, 474, 0.9],
  "q24": [292, 501, 0.85],
  "q25": [6, 600, 0.83],
  "q26": [296, 602, 0.84],
  "q27": [6, 700, 1],
  "q28": [299, 703, 1],
  "q29": [6, 85, 1],
  "q30": [301, 93, 1],
  "q31": [6, 262, 1],
  "q32": [304, 261, 1],
  "q34": [305, 441, 1],
  "q33": [6, 440, 1],
  "q36": [297, 602, 1],
  "q35": [6, 603, 1],
  "q37": [6, 79, 1],
  "q38": [6, 268, 1],
  "q39": [6, 583, 1],
  "q40": [6, 91, 1],
  "q41": [6, 532, 1]
};

for (const s of SOLUTIONS) {
  const spec = UNDER[s.id];
  s.ctlAt = [spec[0], spec[1]];
  s.ctlRows = 4;
  if (spec[2] && spec[2] < 1) s.ctlScale = spec[2];
  if (!s.boxes[0].bare) s.pack = true;
  if (s.id === "q11b" || s.id === "q12" || s.id === "q13" || s.id === "q14" || s.id === "q15" || s.id === "q16" || s.id === "q17" || s.id === "q18" || s.id === "q20" || s.id === "q19" || s.id === "q21" || s.id === "q22" || s.id === "q23" || s.id === "q24" || s.id === "q25" || s.id === "q26" || s.id === "q27" || s.id === "q28" || s.id === "q29" || s.id === "q30" || s.id === "q31" || s.id === "q32" || s.id === "q34" || s.id === "q33" || s.id === "q36" || s.id === "q35") s.spread = true;
}
