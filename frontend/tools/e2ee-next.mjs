import http from "node:http";
import next from "next";
const nextApp = next({ dev:true, webpack:true, hostname:"127.0.0.1", port:28462, dir:process.cwd() });
await nextApp.prepare();
const handler=nextApp.getRequestHandler();
const server=http.createServer((request, response)=>{
  if(!request.url.startsWith("/api/")) return handler(request,response);
  if(!process.env.FIXTURE_PORT){response.writeHead(503).end();return;}
  const proxy=http.request({hostname:"127.0.0.1", port:Number(process.env.FIXTURE_PORT),
    method:request.method, path:request.url, headers:request.headers}, upstream=>{
    response.writeHead(upstream.statusCode,upstream.headers);
    upstream.pipe(response);
  });
  proxy.on("error",()=>response.writeHead(503).end());
  request.pipe(proxy);
});
server.listen(28462,"127.0.0.1",()=>console.log("READY"));
process.stdin.on("data", async () => {
  server.close();
  await nextApp.close();
  process.exit(0);
});
