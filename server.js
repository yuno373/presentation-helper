const http=require('http'),fs=require('fs'),path=require('path');
let queue=[],stage={text:'',at:0,slide:null,slideAt:0};
const send=(res,o)=>{res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(o));};
http.createServer((req,res)=>{
 const u=new URL(req.url,'http://x');
 if(u.pathname==='/'||u.pathname==='/qa'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(fs.readFileSync(path.join(__dirname,'qa.html')));}
 if(u.pathname==='/manifest.json'){res.writeHead(200,{'Content-Type':'application/json'});return res.end(fs.readFileSync(path.join(__dirname,'manifest.json')));}
 if(u.pathname==='/stage'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(fs.readFileSync(path.join(__dirname,'stage.html')));}
 let b='';req.on('data',c=>b+=c);req.on('end',()=>{
  let d={};try{d=JSON.parse(b||'{}')}catch(e){}
  if(u.pathname==='/api/qa'){const id=Math.random().toString(36).slice(2,10);queue.push({id,q:d.q,memo:d.memo,speaker:d.speaker,at:Date.now(),answer:''});return send(res,{id});}
  if(u.pathname.startsWith('/api/qa-status/')){const q=queue.find(x=>x.id===u.pathname.split('/').pop());return send(res,{answer:q?q.answer:''});}
  if(u.pathname==='/api/qa-pending')return send(res,queue.filter(x=>!x.answer));
  if(u.pathname.startsWith('/api/qa-answer/')){const q=queue.find(x=>x.id===u.pathname.split('/').pop());if(q)q.answer=d.answer;return send(res,{ok:true});}
  if(u.pathname==='/api/stage'){stage.text=d.text||'';stage.at=Date.now();return send(res,{});}
  if(u.pathname==='/api/stage-latest')return send(res,stage);
  if(u.pathname==='/api/stage-slide'){stage.slide=d;stage.slideAt=Date.now();return send(res,{});}
  res.writeHead(404);res.end();
 });
}).listen(process.env.PORT||3000);
