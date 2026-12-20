
const fs=require('fs'),esbuild=require('esbuild')
const bundle=esbuild.buildSync({entryPoints:['game.js'],bundle:true,write:false,minify:true,target:'chrome100',legalComments:'inline',charset:'utf8'}).outputFiles[0].text
const font=fs.readFileSync('node_modules/@fontsource/jua/files/jua-korean-400-normal.woff2').toString('base64')
const notices=['node_modules/three/LICENSE','node_modules/@fontsource/jua/LICENSE'].map(f=>fs.readFileSync(f,'utf8')).join('\n').replaceAll('--','—')
const index=`<!doctype html><html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover"><meta name="theme-color" content="#071837"><title>히어타운 · 귀로 걷는 도시</title><style>@font-face{font-family:Jua;src:url(data:font/woff2;base64,${font}) format('woff2');font-display:swap}${fs.readFileSync('style.css','utf8')+fs.readFileSync('ui.css','utf8')}</style></head><body><canvas aria-hidden="true"></canvas><main id="app"></main><div class="sr" id="live" aria-live="polite" aria-atomic="true"></div><dialog aria-labelledby="modalTitle"></dialog><script>${bundle.replaceAll('</script','<\\/script')}</script></body><!-- ${notices} --></html>`
fs.writeFileSync(process.argv[2]||'HearTown.html',index)

