# モード 3 の試作を 1 枚の HTML にする：bash free/build.sh → dist/free-trial.html
cd "$(dirname "$0")/.."; npx esbuild free/scene.js --bundle --minify --format=iife --global-name=FREE --target=es2020 --outfile=free/bundle.js --log-level=error
node -e "const fs=require('fs'),r=f=>fs.readFileSync(f,'utf8');fs.writeFileSync('dist/free-trial.html',r('free/page.html').replace('/*HAND*/',()=>r('src/38_hand.js')).replace('/*M4*/','15.52032470703125').replace('/*BUNDLE*/',()=>r('free/bundle.js').replace(/<\/script/g,'<\\\\/script')))"; ls -la dist/free-trial.html
