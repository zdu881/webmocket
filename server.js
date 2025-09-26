const WebSocket = require('ws');

// 创建WebSocket服务器
const wss = new WebSocket.Server({ port: 8080 });

// 存储所有连接的客户端
const clients = new Map();

// 游戏状态
let gameState = {
    players: {},
    gameStatus: 'waiting',
    timestamp: Date.now()
};

console.log('WebSocket服务器启动在端口 8080');

wss.on('connection', (ws, req) => {
    const clientId = generateClientId();
    clients.set(clientId, {
        ws: ws,
        playerId: null,
        lastPing: Date.now()
    });

    console.log(`客户端 ${clientId} 已连接`);

    // 发送连接成功消息
    sendMessage(ws, {
        type: 'connection',
        status: 'success',
        clientId: clientId,
        message: '连接成功'
    });

    // 处理接收到的消息
    ws.on('message', (data) => {
        try {
            const message = JSON.parse(data);
            handleMessage(clientId, message);
        } catch (error) {
            console.error('解析消息失败:', error);
            sendMessage(ws, {
                type: 'error',
                message: '消息格式错误'
            });
        }
    });

    // 处理客户端断开连接
    ws.on('close', () => {
        console.log(`客户端 ${clientId} 已断开连接`);
        const client = clients.get(clientId);
        if (client && client.playerId) {
            // 从游戏状态中移除玩家
            delete gameState.players[client.playerId];
            // 广播玩家离开消息
            broadcastToAll({
                type: 'player_left',
                playerId: client.playerId,
                gameState: gameState
            });
        }
        clients.delete(clientId);
    });

    // 处理连接错误
    ws.on('error', (error) => {
        console.error(`客户端 ${clientId} 连接错误:`, error);
    });
});

// 处理不同类型的消息
function handleMessage(clientId, message) {
    const client = clients.get(clientId);
    if (!client) return;

    console.log(`收到来自 ${clientId} 的消息:`, message);

    switch (message.type) {
        case 'ping':
            // 心跳包
            client.lastPing = Date.now();
            sendMessage(client.ws, {
                type: 'pong',
                timestamp: Date.now()
            });
            break;

        case 'join_game':
            // 玩家加入游戏
            const playerId = message.playerId || `player_${clientId}`;
            client.playerId = playerId;
            
            gameState.players[playerId] = {
                id: playerId,
                name: message.playerName || `玩家${Object.keys(gameState.players).length + 1}`,
                position: message.position || { x: 0, y: 0 },
                health: 100,
                score: 0,
                status: 'active',
                joinTime: Date.now()
            };
            
            // 发送游戏状态给新玩家
            sendMessage(client.ws, {
                type: 'game_joined',
                playerId: playerId,
                gameState: gameState
            });
            
            // 广播新玩家加入消息给所有其他玩家
            broadcastToOthers(clientId, {
                type: 'player_joined',
                player: gameState.players[playerId],
                gameState: gameState
            });
            break;

        case 'player_update':
            // 玩家状态更新
            if (client.playerId && gameState.players[client.playerId]) {
                const player = gameState.players[client.playerId];
                
                // 更新玩家状态
                if (message.position) player.position = message.position;
                if (message.health !== undefined) player.health = message.health;
                if (message.score !== undefined) player.score = message.score;
                if (message.status) player.status = message.status;
                
                player.lastUpdate = Date.now();
                gameState.timestamp = Date.now();
                
                // 广播玩家状态更新给所有其他玩家
                broadcastToOthers(clientId, {
                    type: 'player_state_update',
                    playerId: client.playerId,
                    playerState: player,
                    gameState: gameState
                });
            }
            break;

        case 'game_action':
            // 游戏动作（攻击、使用道具等）
            if (client.playerId && gameState.players[client.playerId]) {
                // 广播游戏动作给所有玩家
                broadcastToAll({
                    type: 'game_action',
                    playerId: client.playerId,
                    action: message.action,
                    data: message.data,
                    timestamp: Date.now()
                });
            }
            break;

        case 'chat_message':
            // 聊天消息
            if (client.playerId && gameState.players[client.playerId]) {
                broadcastToAll({
                    type: 'chat_message',
                    playerId: client.playerId,
                    playerName: gameState.players[client.playerId].name,
                    message: message.message,
                    timestamp: Date.now()
                });
            }
            break;

        default:
            sendMessage(client.ws, {
                type: 'error',
                message: `未知消息类型: ${message.type}`
            });
            break;
    }
}

// 发送消息给特定客户端
function sendMessage(ws, message) {
    if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(message));
    }
}

// 广播消息给所有客户端
function broadcastToAll(message) {
    clients.forEach((client, clientId) => {
        sendMessage(client.ws, message);
    });
}

// 广播消息给除了发送者之外的所有客户端
function broadcastToOthers(excludeClientId, message) {
    clients.forEach((client, clientId) => {
        if (clientId !== excludeClientId) {
            sendMessage(client.ws, message);
        }
    });
}

// 生成客户端ID
function generateClientId() {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

// 定期清理不活跃的连接
setInterval(() => {
    const now = Date.now();
    clients.forEach((client, clientId) => {
        if (now - client.lastPing > 30000) { // 30秒无心跳则断开
            console.log(`清理不活跃客户端: ${clientId}`);
            client.ws.terminate();
            clients.delete(clientId);
        }
    });
}, 10000); // 每10秒检查一次

// 定期发送游戏状态给所有客户端
setInterval(() => {
    if (clients.size > 0) {
        gameState.timestamp = Date.now();
        broadcastToAll({
            type: 'game_state_sync',
            gameState: gameState
        });
    }
}, 5000); // 每5秒同步一次游戏状态