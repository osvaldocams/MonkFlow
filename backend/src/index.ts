import { env } from "./config/env.js";
import server from "./server.js";

server.listen(env.PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${env.PORT}`);
});
