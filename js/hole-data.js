/* Historical Pangya Wiki course data; NOT official XLab live pins.
 * Only sourced Par values and sourced Par-3 pin distances/elevations included.
 * Null Par = unverified; null elevation = source unknown, never assume 0.
 * Source URLs are provided for each front/back section; users MUST verify live data.
 */
const H=(par,pins={},sources=[])=>({par,pins,source:sources[0]||null,sources});
const S=(name,part)=>'https://pangya.wiki/wiki/'+name.replace(/ /g,'_')+'_'+part+'_9';
window.XLAB_HOLE_DATA=Object.freeze({
'Blue Lagoon':H(
 [4,3,4,4,5,3,5,4,4,3,4,5,4,4,5,3,4,4],
 {2:[[224,-3.41],[228,-3.65],[231,-3.10]],6:[[215,-2.20],[216,-2.64],[226,-2.50]],10:[[283,-2.97],[289,-2.67],[291,-2.48]],16:[[220,-6.25],[231,-5.52],[236,-5.41]]},
 [S('Blue Lagoon','Front'),S('Blue Lagoon','Back')]),
'Blue Moon':H(
 [4,3,4,4,5,3,5,4,4,3,4,5,4,4,5,3,4,4],
 {2:[[228,3.01],[231,3.49],[242,3.32]],6:[[207,5.47],[210,5.80],[221,6.09]],10:[[221,5.24],[221,5.82],[236,5.80]],16:[[265,2.21],[268,2.38],[285,2.71]]},
 [S('Blue Moon','Front'),S('Blue Moon','Back')]),
'Shining Sand':H(
 [4,3,4,4,5,3,5,4,4,3,4,4,5,4,4,3,4,5],
 {2:[[231,null],[239,null],[248,null]],6:[[228,null],[231,null],[238,null]]},
 ['https://pangya.wiki/wiki/Shining_Sand',S('Shining Sand','Front')]),
'West Wiz':H(
 [4,3,4,5,4,3,5,4,4,null,null,null,null,null,null,null,null,null],
 {2:[[207,null],[211,null],[221,null]],6:[[212,null],[215,null],[242,null]]},
 [S('West Wiz','Front')]),
'Ice Cannon':H(
 [4,3,4,5,4,4,3,5,4,4,4,null,null,null,null,null,null,null],
 {2:[[181,null],[198,null],[202,null]],7:[[236,null],[250,null],[259,null]]},
 [S('Ice Cannon','Front'),S('Ice Cannon','Back')]),
'Pink Wind':H(
 [4,3,4,5,4,3,5,4,4,4,4,3,5,4,4,3,4,5],
 {2:[[221,null],[223,null],[231,null]],6:[[230,null]],12:[[235,null],[241,null]]},
 [S('Pink Wind','Front'),S('Pink Wind','Back')]),
'Sepia Wind':H(
 [null,null,null,null,null,null,null,null,null,4,5,4,3,4,4,3,5,4],
 {13:[[224,null],[227,null],[236,null]],16:[[248,null],[255,null],[262,null]]},
 [S('Sepia Wind','Back')]),
'Blue Water':H(
 [null,null,null,null,null,null,null,null,null,3,4,5,4,4,5,3,4,null],
 {10:[[292,null],[307,null],[310,null]],16:[[227,null],[236,null],[246,null]]},
 [S('Blue Water','Back')]),
'Abbot Mine':H(
 [4,3,4,4,null,null,null,null,null,null,null,null,null,null,null,null,null,null],
 {2:[[245,-13.0],[248,-12.9]]},
 [S('Abbot Mine','Front')]),
'Silvia Cannon':H(
 [null,null,null,null,null,null,null,null,null,4,4,3,4,5,4,3,4,5],
 {},
 [S('Silvia Cannon','Back')])
});
