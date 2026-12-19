const http=require('http'),fs=require('fs'),path=require('path');
let queue=[],devices={},hayatoAt=0,wakeAt=0,micOffAt=0,shared={speaker:'発表者',materializeOn:false,at:0},stage={text:'',at:0,slide:null,slideAt:0};
const send=(res,o)=>{res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(o));};
http.createServer((req,res)=>{
 const u=new URL(req.url,'http://x');
 if(u.pathname==='/'||u.pathname==='/qa'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(fs.readFileSync(path.join(__dirname,'qa.html')));}
 if(u.pathname==='/manifest.json'){res.writeHead(200,{'Content-Type':'application/json'});return res.end(fs.readFileSync(path.join(__dirname,'manifest.json')));}
 if(u.pathname==='/avatar.webp'){res.writeHead(200,{'Content-Type':'image/webp'});return res.end(fs.readFileSync(path.join(__dirname,'avatar.webp')));}
 if(u.pathname==='/room.jpg'){res.writeHead(200,{'Content-Type':'image/jpeg'});return res.end(fs.readFileSync(path.join(__dirname,'room.jpg')));}
 if(u.pathname==='/bg.png'){res.writeHead(200,{'Content-Type':'image/png'});return res.end(fs.readFileSync(path.join(__dirname,'bg.png')));}
 if(u.pathname==='/avatar.mp4'){res.writeHead(200,{'Content-Type':'video/mp4'});return res.end(fs.readFileSync(path.join(__dirname,'avatar.mp4')));}
 if(u.pathname==='/admin'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(fs.readFileSync(path.join(__dirname,'admin.html')));}
 if(u.pathname==='/admin-panel'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(fs.readFileSync(path.join(__dirname,'admin-panel.html')));}
 if(u.pathname==='/thanks.mp4'){res.writeHead(200,{'Content-Type':'video/mp4'});return res.end(fs.readFileSync(path.join(__dirname,'thanks.mp4')));}
 if(u.pathname==='/mic'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(fs.readFileSync(path.join(__dirname,'mic.html')));}
 if(u.pathname==='/stage'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(fs.readFileSync(path.join(__dirname,'stage.html')));}
 let b='';req.on('data',c=>b+=c);req.on('end',()=>{
  let d={};try{d=JSON.parse(b||'{}')}catch(e){}
  if(u.pathname==='/api/qa'){const id=Math.random().toString(36).slice(2,10);if(queue.some(x=>x.q===d.q&&Date.now()-x.at<8000))return send(res,{id:queue.find(x=>x.q===d.q).id});queue.push({id,q:d.q,memo:d.memo,speaker:d.speaker,at:Date.now(),answer:''});return send(res,{id});}
  if(u.pathname.startsWith('/api/qa-status/')){const q=queue.find(x=>x.id===u.pathname.split('/').pop());return send(res,{answer:q?q.answer:''});}
  if(u.pathname==='/api/qa-pending'){hayatoAt=Date.now();return send(res,queue.filter(x=>!x.answer));}
  if(u.pathname==='/api/devices')return send(res,{devices:Object.values(devices).filter(x=>Date.now()-x.at<15000),hayato:Date.now()-hayatoAt<15000,wake:wakeAt});
  if(u.pathname==='/api/heartbeat'){devices[d.id]={id:d.id,mic:!!d.mic,battery:d.battery,level:d.level||0,type:d.type,at:Date.now()};return send(res,{});}
  if(u.pathname==='/api/mic-off'){micOffAt=Date.now();return send(res,{ok:true,micOffAt});}
  if(u.pathname==='/api/wake'){wakeAt=Date.now();return send(res,{ok:true});}
  if(u.pathname.startsWith('/api/qa-answer/')){const q=queue.find(x=>x.id===u.pathname.split('/').pop());if(q)q.answer=d.answer;return send(res,{ok:true});}
  if(u.pathname==='/api/stage'){stage.text=d.text||'';stage.at=Date.now();return send(res,{});}
  if(u.pathname==='/api/state')return send(res,Object.assign({},shared,{micOffAt}));
  if(u.pathname==='/api/state-set'){shared={speaker:d.speaker,materializeOn:!!d.materializeOn,at:Date.now()};return send(res,{});}
  if(u.pathname==='/api/stage-latest')return send(res,stage);
  if(u.pathname==='/api/stage-slide'){stage.slide=d;stage.slideAt=Date.now();return send(res,{});}
  res.writeHead(404);res.end();
 });
}).listen(process.env.PORT||3000);
