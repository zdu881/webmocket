// MoonBit WebSocket FFI包装器 - 纯JSON通信版本
// 专注于WebSocket连接和JSON消息收发，不关心具体的游戏逻辑

const WebSocket = require('ws');

// 全局变量存储客户端实例和回调函数
let clients = new Map(); // 存储多个客户端实例
let clientIdCounter = 0;
let callbacks = {};

// 创建新的WebSocket客户端
// 返回客户端ID
function ws_create_client(serverUrl) {
    const clientId = ++clientIdCounter;
    
    clients.set(clientId, {
        ws: null,
        serverUrl: serverUrl,
        connected: false,
        lastPing: Date.now()
    });
    
    return clientId;
}

// 连接到WebSocket服务器
function ws_connect(clientId) {
    const clientInfo = clients.get(clientId);
    if (!clientInfo) {
        if (callbacks.onError) {
            callbacks.onError(clientId, JSON.stringify({
                type: 'error',
                message: '客户端不存在'
            }));
        }
        return false;
    }
    
    try {
        const ws = new WebSocket(clientInfo.serverUrl);
        clientInfo.ws = ws;
        
        ws.onopen = () => {
            clientInfo.connected = true;
            clientInfo.lastPing = Date.now();
            
            if (callbacks.onConnection) {
                callbacks.onConnection(clientId, JSON.stringify({
                    type: 'connection',
                    status: 'connected',
                    clientId: clientId,
                    timestamp: Date.now()
                }));
            }
        };
        
        ws.onmessage = (event) => {
            clientInfo.lastPing = Date.now();
            
            if (callbacks.onMessage) {
                // 直接传递原始消息数据，不做任何处理
                callbacks.onMessage(clientId, event.data);
            }
        };
        
        ws.onclose = (event) => {
            clientInfo.connected = false;
            
            if (callbacks.onDisconnect) {
                callbacks.onDisconnect(clientId, JSON.stringify({
                    type: 'disconnect',
                    code: event.code,
                    reason: event.reason || '连接关闭',
                    timestamp: Date.now()
                }));
            }
        };
        
        ws.onerror = (error) => {
            if (callbacks.onError) {
                callbacks.onError(clientId, JSON.stringify({
                    type: 'error',
                    message: error.message || '连接错误',
                    timestamp: Date.now()
                }));
            }
        };
        
        return true;
        
    } catch (error) {
        if (callbacks.onError) {
            callbacks.onError(clientId, JSON.stringify({
                type: 'error',
                message: error.message,
                timestamp: Date.now()
            }));
        }
        return false;
    }
}

// 断开WebSocket连接
function ws_disconnect(clientId) {
    const clientInfo = clients.get(clientId);
    if (!clientInfo || !clientInfo.ws) return false;
    
    clientInfo.ws.close();
    clientInfo.connected = false;
    return true;
}

// 销毁客户端实例
function ws_destroy_client(clientId) {
    const clientInfo = clients.get(clientId);
    if (!clientInfo) return false;
    
    if (clientInfo.ws) {
        clientInfo.ws.close();
    }
    
    clients.delete(clientId);
    return true;
}

// 发送JSON消息
function ws_send_json_message(clientId, jsonString) {
    const clientInfo = clients.get(clientId);
    if (!clientInfo || !clientInfo.ws || !clientInfo.connected) {
        return false;
    }
    
    if (clientInfo.ws.readyState === WebSocket.OPEN) {
        try {
            clientInfo.ws.send(jsonString);
            return true;
        } catch (error) {
            if (callbacks.onError) {
                callbacks.onError(clientId, JSON.stringify({
                    type: 'error',
                    message: '发送消息失败: ' + error.message,
                    timestamp: Date.now()
                }));
            }
            return false;
        }
    }
    
    return false;
}

// 检查连接状态
function ws_is_connected(clientId) {
    const clientInfo = clients.get(clientId);
    if (!clientInfo) return false;
    
    return clientInfo.connected && 
           clientInfo.ws && 
           clientInfo.ws.readyState === WebSocket.OPEN;
}

// 设置消息接收回调
function ws_set_on_message_callback(callback) {
    callbacks.onMessage = callback;
}

// 设置连接成功回调
function ws_set_on_connection_callback(callback) {
    callbacks.onConnection = callback;
}

// 设置断开连接回调
function ws_set_on_disconnect_callback(callback) {
    callbacks.onDisconnect = callback;
}

// 设置错误回调
function ws_set_on_error_callback(callback) {
    callbacks.onError = callback;
}

// 简化的回调设置函数（为MoonBit提供）
function setup_message_callback() {
    callbacks.onMessage = function(clientId, message) {
        console.log("收到消息 [客户端" + clientId + "]: " + message);
    };
}

function setup_connection_callback() {
    callbacks.onConnection = function(clientId, data) {
        console.log("连接成功 [客户端" + clientId + "]: " + data);
    };
}

function setup_disconnect_callback() {
    callbacks.onDisconnect = function(clientId, data) {
        console.log("连接断开 [客户端" + clientId + "]: " + data);
    };
}

function setup_error_callback() {
    callbacks.onError = function(clientId, data) {
        console.log("连接错误 [客户端" + clientId + "]: " + data);
    };
}

// 辅助函数：解析JSON字符串
function ws_parse_json(jsonString) {
    try {
        return JSON.parse(jsonString);
    } catch (error) {
        return null;
    }
}

// 辅助函数：将对象转换为JSON字符串
function ws_stringify_json(obj) {
    try {
        return JSON.stringify(obj);
    } catch (error) {
        return "";
    }
}

// 辅助函数：获取当前时间戳
function ws_get_timestamp() {
    return Date.now();
}

// 导出所有函数供MoonBit使用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        // 基础连接管理
        ws_create_client,
        ws_connect,
        ws_disconnect,
        ws_destroy_client,
        ws_is_connected,
        
        // 纯粹的消息收发
        ws_send_json_message,
        ws_set_on_message_callback,
        ws_set_on_connection_callback,
        ws_set_on_disconnect_callback,
        ws_set_on_error_callback,
        
        // 辅助函数
        ws_get_timestamp,
        ws_parse_json,
        ws_stringify_json,
        
        // 简化的回调设置
        setup_message_callback,
        setup_connection_callback,
        setup_disconnect_callback,
        setup_error_callback
    };
} else if (typeof globalThis !== 'undefined') {
    // 浏览器环境，将函数挂载到全局对象
    Object.assign(globalThis, {
        ws_create_client,
        ws_connect,
        ws_disconnect,
        ws_destroy_client,
        ws_is_connected,
        ws_send_json_message,
        ws_set_on_message_callback,
        ws_set_on_connection_callback,
        ws_set_on_disconnect_callback,
        ws_set_on_error_callback,
        ws_get_timestamp,
        ws_parse_json,
        ws_stringify_json,
        setup_message_callback,
        setup_connection_callback,
        setup_disconnect_callback,
        setup_error_callback
    });
}