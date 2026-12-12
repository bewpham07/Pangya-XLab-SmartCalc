/* V5.4.3: historic Pangya Wiki Par and rounded Par-3 pin variants; not XLab live yards.
 * Added sourced legacy Par only; no invented elevation or pin distances.
 */
const H=(par,pins={},sources=[])=>({par,pins,source:sources[0]||null,sources});
window.XLAB_HOLE_DATA=Object.freeze({
 "Blue Lagoon":H([4,3,4,4,5,3,5,4,4,3,4,5,4,4,5,3,4,4],{"2":[[224,-3.41],[228,-3.65],[231,-3.1]],"6":[[215,-2.2],[216,-2.64],[226,-2.5]],"10":[[283,-2.97],[289,-2.67],[291,-2.48]],"16":[[220,-6.25],[231,-5.52],[236,-5.41]]},["https://pangya.wiki/wiki/Blue_Lagoon","https://pangya.wiki/wiki/Blue_Lagoon_Front_9","https://pangya.wiki/wiki/Blue_Lagoon_Back_9"]),
 "Blue Moon":H([4,3,4,4,5,3,5,4,4,3,4,5,4,4,5,3,4,4],{"2":[[228,3.01],[231,3.49],[242,3.32]],"6":[[207,5.47],[210,5.8],[221,6.09]],"10":[[221,5.24],[221,5.82],[236,5.8]],"16":[[265,2.21],[268,2.38],[285,2.71]]},["https://pangya.wiki/wiki/Blue_Moon","https://pangya.wiki/wiki/Blue_Moon_Front_9","https://pangya.wiki/wiki/Blue_Moon_Back_9"]),
 "Shining Sand":H([4,3,4,4,5,3,5,4,4,3,4,4,5,4,4,3,4,5],{"2":[[231,null],[239,null],[248,null]],"6":[[228,null],[231,null],[238,null]]},["https://pangya.wiki/wiki/Shining_Sand","https://pangya.wiki/wiki/Shining_Sand_Front_9"]),
 "West Wiz":H([4,3,4,5,4,3,5,4,4,4,4,4,5,3,4,3,4,5],{"2":[[207,null],[211,null],[221,null]],"6":[[212,null],[215,null],[242,null]]},["https://pangya.wiki/wiki/West_Wiz","https://pangya.wiki/wiki/West_Wiz_Front_9"]),
 "Ice Cannon":H([4,3,4,5,4,4,3,5,4,4,4,null,null,null,null,null,null,null],{"2":[[181,null],[198,null],[202,null]],"7":[[236,null],[250,null],[259,null]]},["https://pangya.wiki/wiki/Ice_Cannon","https://pangya.wiki/wiki/Ice_Cannon_Front_9","https://pangya.wiki/wiki/Ice_Cannon_Back_9"]),
 "Pink Wind":H([4,3,4,5,4,3,5,4,4,4,4,3,5,4,4,3,4,5],{"2":[[221,null],[223,null],[231,null]],"6":[[230,null]],"12":[[235,null],[241,null]]},["https://pangya.wiki/wiki/Pink_Wind","https://pangya.wiki/wiki/Pink_Wind_Front_9","https://pangya.wiki/wiki/Pink_Wind_Back_9"]),
 "Sepia Wind":H([null,null,null,null,null,null,null,null,null,4,5,4,3,4,4,3,5,4],{"13":[[224,null],[227,null],[236,null]],"16":[[248,null],[255,null],[262,null]]},["https://pangya.wiki/wiki/Sepia_Wind","https://pangya.wiki/wiki/Sepia_Wind_Back_9"]),
 "Blue Water":H([4,3,4,4,5,3,5,4,4,3,4,5,4,4,5,3,4,4],{"10":[[292,null],[307,null],[310,null]],"16":[[227,null],[236,null],[246,null]]},["https://pangya.wiki/wiki/Blue_Water","https://pangya.wiki/wiki/Blue_Water_Back_9"]),
 "Abbot Mine":H([4,3,4,4,5,3,4,4,5,3,4,5,4,5,5,3,4,4],{"2":[[245,-13],[248,-12.9]]},["https://pangya.wiki/wiki/Abbot_Mine","https://pangya.wiki/wiki/Abbot_Mine_Front_9"]),
 "Silvia Cannon":H([null,null,null,null,null,null,null,null,null,4,4,3,4,5,4,3,4,5],{},["https://pangya.wiki/wiki/Silvia_Cannon","https://pangya.wiki/wiki/Silvia_Cannon_Back_9"]),
 "Ice Spa":H([4,3,5,4,4,3,4,4,5,3,4,5,4,4,3,4,4,5],{},["https://pangya.wiki/wiki/Ice_Spa"]),
 "Lost Seaway":H([4,3,5,4,4,5,4,4,4,3,4,5,4,4,4,4,3,4],{},["https://pangya.wiki/wiki/Lost_Seaway"]),
 "Eastern Valley":H([4,5,3,4,4,4,5,3,4,3,4,5,4,4,3,4,4,4],{},["https://pangya.wiki/wiki/Eastern_Valley"]),
 "White Wiz":H([4,3,4,5,4,5,4,4,3,5,4,3,4,5,4,3,4,4],{},["https://pangya.wiki/wiki/White_Wiz"]),
 "Ice Inferno":H([4,3,4,4,5,3,4,4,5,4,4,3,4,5,4,3,4,5],{},["https://pangya.wiki/wiki/Ice_Inferno"])
});
