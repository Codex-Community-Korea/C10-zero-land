import records from './field-credits.json'
export const licenseURLs={BY4:'https://creativecommons.org/licenses/by/4.0/',CC0:'https://creativecommons.org/publicdomain/zero/1.0/',BY:'https://creativecommons.org/licenses/by/3.0/','BY-SA':'https://creativecommons.org/licenses/by-sa/3.0/'}
export const creditKeys=records.map(r=>r.key)
const labels={cat:"고양이 울음",cow:"소 울음",sheep:"양 울음",ballImpact:"공 충돌음",rollingBall:"콘크리트에 튀는 농구공",cartWheel:"움직이는 수레바퀴",fairground:"놀이기구와 관람객",elephant:"코끼리 울음",giraffe:"먹이를 씹는 기린과 새소리",otter:"수달 두 마리의 울음",tapWood:'나무문 두드리기',tapMetal:'철망 치기',tapStone:'돌 부딪치기',cycle:'자전거 벨',shore:'물가의 잔물결',dog:'강아지',parrot:'앵무새',monkey:'고함원숭이',duck:'오리',tiger:'호랑이',gravel:'자갈길 발걸음',softStep:'낙엽길 발걸음',paving:'콘크리트 발걸음',bird:'산새와 바람',water:'분수',bikePass:'자전거 통과',deckStep:'나무 바닥 발걸음'}
export function fieldCredits(){
 return '<p>현장 녹음에서 구간을 발췌해 모노로 변환하고 음량을 조절했습니다. 편집 음원에는 원본과 같은 라이선스가 적용됩니다.</p>'+records.map((r,i)=>'<p><button data-cmd="rawSample'+i+'">'+labels[r.key]+' 듣기</button> <a style="color:#8be2ff" href="'+r.url+'" target="_blank" rel="noopener">'+r.title+'</a> · '+r.author+' · '+(r.license==='PD'?'Public domain':'<a style="color:#8be2ff" href="'+licenseURLs[r.license]+'" target="_blank" rel="noopener">'+({BY4:'CC BY 4.0',CC0:'CC0 1.0',BY:'CC BY 3.0','BY-SA':'CC BY-SA 3.0'}[r.license])+'</a>')+'</p>').join('')
}
