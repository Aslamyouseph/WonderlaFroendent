const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");

const app= next({dev:false});
const handle = app.getRequestHandler();

app.prepare().then(()=>{
createServer((req,res)=>{
const parseUrl = parse(req.url,true);
handle(req,res,parseUrl);
}).listen(3032,()=>{

console.log("server running on http://localhost:3032");
});
});