// Eye-level viewpoints for the gallery and its live "Open in 3D" links.
// Positions use the same world coordinates as the plan, in metres.
export const details={
  placeSetting:{room:'hall',title:'Сервировка',x:18.7,z:10.37,yaw:2.9207963268,pitch:-.36},
  folio:{room:'library',title:'Читальный стол',x:-26.55,z:59.64,yaw:1.57,pitch:-.45},
  retort:{room:'potions',title:'Рабочий стол',x:-18.07,z:54.6,yaw:1.52,pitch:-.24},
  fireside:{room:'gryffindor',title:'Кресла у окна',x:-46.42,z:73.58,yaw:-1.62,pitch:-.11}
};
export function detailAt(name,m,plan){
 const v=details[name];
 if(!v||v.room!==m.id||plan.allowed(m,v.x,v.z)!==m)return null;
 return {x:v.x,z:v.z,y:plan.yAt(m,v.z),yaw:v.yaw,pitch:v.pitch}
}
