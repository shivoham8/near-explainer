import {stroke} from "./ink/paths.mjs";

// Draw relative to the eye midpoint inside Near's white hood opening.
export const variants=["curious","happy","confused","focused"];
export function expression(face) {
  if (!face) return [];
  const {x,y,scale=1,angle=0,variant="focused",simple=false}=face;
  if (![x,y,scale,angle].every(Number.isFinite)||scale<.45||scale>4||Math.abs(angle)>35||!variants.includes(variant))
    throw Error("Invalid expression or face anchor");
  const cs=Math.cos(angle*Math.PI/180)*scale, sn=Math.sin(angle*Math.PI/180)*scale;
  const ink=(path,width)=>stroke(path,width*scale,"151515",(u,v)=>[x+cs*u-sn*v,y+sn*u+cs*v]);
  const eyes=ink("M-20 -4L-20 5 M20 -4L20 5",10.6);
  // Compact overlays retain the expression even when brows would merge with eyes.
  const compact=simple||scale<.8;
  const faceMarks=(eyeMarks,brows,mouth)=>compact?[eyeMarks,mouth]:[eyeMarks,brows,mouth];
  switch(variant){
    case "curious":return faceMarks(eyes,ink("M-28 -15Q-21 -20 -13 -16 M12 -20Q22 -29 30 -20",3.8),ink("M2 16L2 18",9));
    case "happy":return [ink("M-28 1Q-21 -13 -13 0 M13 1Q20 -13 28 0",5.8),
      ink("M-13 11Q0 16 13 10Q1 34 -13 11 M-9 15Q0 19 9 14",3.8)];
    case "confused":return faceMarks(eyes,ink("M-31 -15Q-21 -13 -14 -22 M13 -22Q20 -14 31 -15",4),
      ink("M-10 20Q-3 12 3 18Q8 22 12 18",3.8));
    case "focused":return faceMarks(eyes,ink("M-31 -20Q-19 -15 -10 -14 M10 -14Q20 -15 31 -21",4.4),ink("M-6 17L10 16",4));
  }
}
