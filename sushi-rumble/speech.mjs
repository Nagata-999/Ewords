export const SPEECH_LIMIT=32;

export function speechText(value){
  if(typeof value!=='string')return '';
  const clean=value.replace(/[\p{Cc}\p{Cf}]/gu,'').trim();
  return Array.from(clean).slice(0,SPEECH_LIMIT).join('');
}
