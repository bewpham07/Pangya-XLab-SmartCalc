/* Pangya community wiki historic hole/par data; may differ from XLab.
 * Blue Lagoon: https://pangya.wiki/wiki/Blue_Lagoon_Front_9 and Blue_Lagoon_Back_9
 * Shining Sand: https://pangya.wiki/wiki/Shining_Sand and Shining_Sand_Front_9
 * Pin arrays are [historical whole-yard pin distance, elevation in metres or null].
 * Do not treat presets as current live pin positions: the exact pins in XLab can differ.
 */
window.XLAB_HOLE_DATA=Object.freeze({
  'Blue Lagoon':{
    source:'https://pangya.wiki/wiki/Blue_Lagoon_Front_9',
    par:[4,3,4,4,5,3,5,4,4,3,4,5,4,4,5,3,4,4],
    pins:{
       2:[[224,-3.41],[228,-3.65],[231,-3.10]],
       6:[[215,-2.20],[216,-2.64],[226,-2.50]],
      10:[[283,-2.97],[289,-2.67],[291,-2.48]],
      16:[[220,-6.25],[231,-5.52],[236,-5.41]]
    }
  },
  'Shining Sand':{
    source:'https://pangya.wiki/wiki/Shining_Sand',
    par:[4,3,4,4,5,3,5,4,4,3,4,4,5,4,4,3,4,5],
    pins:{2:[[231,null],[239,null],[248,null]],6:[[228,null],[231,null],[238,null]]}
  }
});
