// In metres from the tower room centre. A positive local Z points to the pillow.
// The girls' five places are a reconstruction, not an asserted class size.
// Only the three known dorm-mates have assigned places on the map.
const side=(x,z,owner)=>({x,z,owner,yaw:Math.sign(x)*Math.PI/2});
export const bedsByRoom={
 dorm:[side(-4.93,-4.154,'seamus'),side(-4.93,-.114,'harry'),side(-4.93,3.926,'ron'),
       side(4.93,-1.89,'neville'),side(4.93,2.975,'dean')],
 girls:[side(4.94,-3.48,''),side(4.94,.10,'parvati'),side(4.94,3.68,'lavender'),
        side(-4.94,-.95,''),side(-4.94,3.36,'hermione')]
};
