# MoonBit WebSocket简化版 - 纯JSON通信

## 🎯 设计理念

这个简化版本的WebSocket FFI封装专注于**纯粹的JSON消息收发**，不关心具体的游戏逻辑或业务逻辑。它只负责：

- WebSocket连接管理
- JSON消息发送和接收
- 基本的事件回调

所有的游戏逻辑（如分数更新、玩家移动、血量管理等）都由应用层自行处理。

## 📦 核心文件

```
simple_websocket_ffi.js    # 简化的FFI包装器
simple_websocket.mbt       # MoonBit接口定义  
simple_example.mbt         # 使用示例
```

## 🚀 基本用法

### 1. 创建客户端并连接
```moonbit
let client = WSClient::new("ws://localhost:8080")
setup_all_callbacks(client)
let connected = client.connect()
```

### 2. 发送JSON消息
```moonbit
// 发送原始JSON字符串
let json = "{\"type\":\"move\",\"x\":100,\"y\":200}"
client.send_json(json)

// 使用便捷方法
client.send_position_message("move", 100.0, 200.0)
client.send_number_message("update_score", 150)
client.send_text_message("chat", "Hello!")
```

### 3. 处理接收的消息
消息通过回调函数接收，你需要自行解析JSON并处理业务逻辑：

```javascript
// 在FFI包装器中，消息会通过回调传递
setup_message_callback() // 设置消息接收回调
```

## 📋 API概览

### 连接管理
- `WSClient::new(server_url)` - 创建客户端
- `client.connect()` - 连接服务器
- `client.disconnect()` - 断开连接
- `client.destroy()` - 销毁客户端
- `client.is_online()` - 检查连接状态

### 消息发送
- `client.send_json(json_string)` - 发送原始JSON
- `client.send_position_message(type, x, y)` - 发送位置消息
- `client.send_number_message(type, value)` - 发送数值消息
- `client.send_text_message(type, text)` - 发送文本消息

### 事件处理
- `setup_all_callbacks(client)` - 设置所有回调

## 🎮 游戏消息示例

所有游戏相关的数据都通过JSON格式传输，你可以定义自己的消息格式：

### 玩家移动
```json
{
  "type": "move",
  "player_id": "player_123",
  "from": {"x": 100, "y": 100},
  "to": {"x": 150, "y": 120},
  "timestamp": 1640995200000
}
```

### 属性更新
```json
{
  "type": "update",
  "player_id": "player_123", 
  "health": 85,
  "score": 1250,
  "level": 5,
  "timestamp": 1640995210000
}
```

### 游戏动作
```json
{
  "type": "action",
  "player_id": "player_123",
  "action": "attack",
  "target": "enemy_456",
  "weapon": "sword",
  "damage": 25,
  "timestamp": 1640995220000
}
```

### 聊天消息
```json
{
  "type": "chat",
  "player_id": "player_123",
  "channel": "public",
  "message": "Hello everyone!",
  "timestamp": 1640995230000
}
```

## 🔧 技术特点

### 优势
- **简单纯粹** - 只关心消息收发，不涉及业务逻辑
- **灵活可扩展** - 消息格式完全由你定义
- **轻量级** - 代码量少，易于理解和维护
- **通用性强** - 可用于任何需要WebSocket通信的场景

### 适用场景
- 🎮 游戏开发（你自己处理游戏逻辑）
- 💬 聊天应用
- 📊 实时数据传输
- 🔄 状态同步
- 📡 任何实时通信需求

## 💡 使用建议

### 1. 定义清晰的消息格式
建议为每种消息类型定义明确的JSON结构：

```moonbit
// 发送玩家移动消息
let move_msg = "{\"type\":\"player_move\",\"player_id\":\"" + player_id + 
               "\",\"x\":" + x.to_string() + ",\"y\":" + y.to_string() + "}"
client.send_json(move_msg)
```

### 2. 在应用层处理业务逻辑
WebSocket只负责传输，所有的游戏逻辑都在你的MoonBit代码中处理：

```moonbit
// 游戏逻辑示例
struct Player {
  id: String
  x: Double  
  y: Double
  health: Int
  score: Int
}

fn update_player_position(player: Player, new_x: Double, new_y: Double) -> Player {
  // 更新本地状态
  let updated_player = { ...player, x: new_x, y: new_y }
  
  // 发送网络消息
  let client = get_websocket_client()
  client.send_position_message("move", new_x, new_y)
  
  updated_player
}
```

### 3. 实现消息解析
在JavaScript回调中解析JSON并调用MoonBit函数：

```javascript
// 在FFI包装器中处理接收到的消息
function handle_received_message(client_id, message) {
  try {
    const data = JSON.parse(message);
    
    switch(data.type) {
      case 'player_move':
        // 调用MoonBit函数处理玩家移动
        break;
      case 'update_score':
        // 调用MoonBit函数更新分数
        break;
      // ... 其他消息类型
    }
  } catch (error) {
    console.error('消息解析错误:', error);
  }
}
```

## 🎯 最佳实践

1. **消息类型统一** - 所有消息都包含 `type` 字段
2. **时间戳** - 重要消息添加 `timestamp` 字段  
3. **错误处理** - 检查发送结果，处理连接断开
4. **资源清理** - 使用完客户端后调用 `destroy()`
5. **状态管理** - 在MoonBit中维护应用状态，WebSocket只做传输

## 🚦 快速开始

1. 启动WebSocket服务器：
   ```bash
   npm start
   ```

2. 在MoonBit中使用：
   ```moonbit
   let client = WSClient::new("ws://localhost:8080")
   setup_all_callbacks(client)
   client.connect()
   client.send_json("{\"type\":\"hello\",\"message\":\"Hi!\"}")
   ```

3. 处理接收到的消息（在你的应用逻辑中）

这个简化版本让你拥有完全的控制权，可以根据自己的需求设计消息格式和处理逻辑，WebSocket只负责可靠地传输你的JSON消息！