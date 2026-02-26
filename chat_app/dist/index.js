import { WebSocketServer } from 'ws';
const wss = new WebSocketServer({ port: 8080 });
let clientRooms = {};
let id = 0;
function getIdFromObject(ws) {
    let id = 0;
    Object.keys(clientRooms).forEach((clientId) => {
        if (clientRooms[clientId]["clientWebsocketObject"] === ws) {
            id = clientId;
        }
    });
    return id;
}
// each clinet will get its own object.Everytime a new connection come the following function runs
wss.on('connection', function connection(ws) {
    clientRooms[id] = {
        "clientWebsocketObject": ws,
        "roomsSubscribed": []
    };
    id += 1;
    ws.on("error", console.error);
    ws.on("message", function message(data) {
        let dataJson = "";
        let id = getIdFromObject(ws);
        try {
            dataJson = JSON.parse(data);
        }
        catch {
            ws.send("please send json data");
            console.log("data is not json");
            return;
        }
        console.log(dataJson);
        if (!(dataJson["type"] || dataJson["data"])) {
            ws.send("please send proper json");
            return;
        }
        if (dataJson["type"] == "subscribe") {
            clientRooms[id]["roomsSubscribed"].push(dataJson["roomId"]);
        }
        else if (dataJson["type"] == "chat") {
            Object.keys(clientRooms).map((clientId) => {
                console.log(clientRooms[clientId]["roomsSubscribed"], clientRooms[clientId]["roomsSubscribed"].includes(dataJson["roomId"]));
                if (clientRooms[clientId]["roomsSubscribed"].includes(dataJson["roomId"])) {
                    clientRooms[clientId]["clientWebsocketObject"].send("person with id " + id + " sent:" + dataJson["data"]);
                }
            });
        }
    });
});
//# sourceMappingURL=index.js.map