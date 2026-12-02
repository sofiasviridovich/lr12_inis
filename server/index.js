const http = require("http");
const { parse } = require("url");
const next = require("next");
const { createApp } = require("./createApp");

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = Number(process.env.PORT) || 3000;

const nextApp = next({ dev, hostname, port });
const handle = nextApp.getRequestHandler();

nextApp
  .prepare()
  .then(() => {
    const upgrade = nextApp.getUpgradeHandler();
    const expressApp = createApp();

    expressApp.use((req, res) => {
      const parsedUrl = parse(req.url, true);
      handle(req, res, parsedUrl).catch((error) => {
        console.error(error);
        if (!res.headersSent) {
          res.statusCode = 500;
          res.end("internal server error");
        }
      });
    });

    const server = http.createServer(expressApp);
    server.on("upgrade", (request, socket, head) => {
      upgrade(request, socket, head).catch((error) => {
        console.error(error);
        socket.destroy();
      });
    });

    server.listen(port, () => {
      console.log(`> DigitalStore ready on http://localhost:${port}`);
    });

    server.on("error", (error) => {
      console.error(error);
      process.exit(1);
    });
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
