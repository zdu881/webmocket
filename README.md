# WebSocket简化版 - 纯JSON通信# WebSocket游戏示例



一个专注于纯JSON消息收发的MoonBit WebSocket客户端系统。这是一个完整的WebSocket游戏客户端和服务端示例，展示如何在游戏中实现实时状态信息包的互发。



## 🎯 特点## 功能特性



- **纯JSON通信** - 只负责WebSocket连接和消息传输### 服务端功能

- **业务逻辑解耦** - 不涉及具体的游戏或应用逻辑- ✅ WebSocket连接管理

- **简洁易用** - API设计简单，代码量少- ✅ 玩家状态同步

- **灵活可扩展** - 支持任意JSON格式的消息- ✅ 实时消息广播

- ✅ 心跳包机制

## 📦 文件结构- ✅ 自动断线检测

- ✅ 游戏状态管理

```- ✅ 多玩家支持

webmocket/

├── simple_websocket_ffi.js      # JavaScript FFI包装器### 客户端功能

├── simple_websocket.mbt         # MoonBit接口定义- ✅ 自动重连机制

├── clean_simple_example.mbt     # 使用示例- ✅ 实时玩家移动

├── server.js                    # WebSocket测试服务器- ✅ 状态信息显示

├── package.json                 # Node.js依赖- ✅ 聊天系统

├── moon.pkg.json               # MoonBit包配置- ✅ 键盘/鼠标控制

└── SIMPLE_WEBSOCKET_GUIDE.md   # 详细使用指南- ✅ 游戏动作系统

```- ✅ 调试信息显示



## 🚀 快速开始## 快速开始



### 1. 启动服务器### 1. 安装依赖

```bash```bash

node server.jsnpm install

``````



### 2. 使用示例### 2. 启动服务端

```moonbit```bash

// 创建连接npm start

let client = WSClient::new("ws://localhost:8080")# 或者使用开发模式（自动重启）

setup_all_callbacks(client)npm run dev

client.connect()```



// 发送消息### 3. 打开客户端

client.send_json("{\"type\":\"hello\",\"message\":\"Hi!\"}")在浏览器中打开 `index.html` 文件

client.send_text_message("chat", "聊天消息")

client.send_number_message("score", 100)## 文件结构



// 清理资源```

client.disconnect()├── server.js           # WebSocket服务端代码

client.destroy()├── client.js           # WebSocket客户端类

```├── index.html          # 完整的HTML示例页面

├── message-format.md   # 消息格式规范文档

## 📋 API概览├── package.json        # Node.js项目配置

└── README.md          # 项目说明文档

### 连接管理```

- `WSClient::new(url)` - 创建客户端

- `client.connect()` - 连接服务器## 使用说明

- `client.disconnect()` - 断开连接

- `client.destroy()` - 销毁客户端### 启动服务器

1. 确保已安装Node.js

### 消息发送2. 运行 `npm install` 安装依赖

- `client.send_json(json_string)` - 发送原始JSON3. 运行 `npm start` 启动WebSocket服务器（默认端口8080）

- `client.send_text_message(type, text)` - 发送文本消息

- `client.send_number_message(type, number)` - 发送数值消息### 使用客户端

- `client.send_position_message(type, x, y)` - 发送位置消息1. 打开 `index.html` 文件

2. 输入玩家昵称

### 事件处理3. 点击"连接服务器"按钮

- `setup_all_callbacks(client)` - 设置所有回调4. 点击"加入游戏"按钮

5. 使用以下方式控制：

## 📖 详细文档   - **移动**: WASD键或方向键，或点击画布

   - **攻击**: 空格键或点击"攻击"按钮

查看 `SIMPLE_WEBSOCKET_GUIDE.md` 获取完整的使用指南和示例。   - **治疗**: 点击"治疗 +10"按钮

   - **受伤**: 点击"受伤 -10"按钮

## 💡 使用场景   - **得分**: 点击"得分 +100"按钮

   - **聊天**: 在聊天输入框中输入消息

- 🎮 游戏客户端-服务器通信

- 💬 实时聊天系统## 消息格式

- 📊 实时数据传输

- 🔄 状态同步### 客户端到服务端消息

- 📡 任何需要WebSocket的实时通信场景

#### 加入游戏

简单、纯粹、专注于消息传输！```json
{
    "type": "join_game",
    "playerName": "玩家1",
    "position": {"x": 100, "y": 200}
}
```

#### 玩家状态更新
```json
{
    "type": "player_update",
    "position": {"x": 150, "y": 250},
    "health": 85,
    "score": 1200
}
```

#### 游戏动作
```json
{
    "type": "game_action",
    "action": "attack",
    "data": {"target": "player_456", "weapon": "sword", "damage": 25}
}
```

### 服务端到客户端消息

#### 游戏状态同步
```json
{
    "type": "game_state_sync",
    "gameState": {
        "players": {
            "player_123": {
                "id": "player_123",
                "name": "玩家1",
                "position": {"x": 150, "y": 250},
                "health": 85,
                "score": 1200,
                "status": "active"
            }
        },
        "gameStatus": "playing",
        "timestamp": 1640995240000
    }
}
```

详细的消息格式请参考 `message-format.md` 文件。

## 技术特性

### 心跳机制
- 客户端每10秒发送ping消息
- 服务端响应pong消息
- 超过30秒无响应自动断开连接

### 状态同步
- 服务端每5秒广播完整游戏状态
- 玩家操作实时更新并广播给其他玩家
- 支持玩家位置、血量、分数等状态同步

### 错误处理
- 自动重连机制（最多5次）
- 消息格式验证
- 连接状态监控

### 性能优化
- 消息节流和防抖
- 不活跃连接自动清理
- 高效的消息广播机制

## 扩展建议

1. **游戏机制**
   - 添加更多游戏动作类型
   - 实现碰撞检测
   - 添加游戏房间系统

2. **数据持久化**
   - 连接Redis存储游戏状态
   - 实现玩家数据持久化
   - 添加游戏历史记录

3. **安全性**
   - 添加用户认证
   - 实现消息加密
   - 防止作弊和攻击

4. **扩展性**
   - 支持多服务器部署
   - 添加负载均衡
   - 实现水平扩展

## 故障排除

### 常见问题

1. **连接失败**
   - 检查服务器是否启动（端口8080）
   - 确认防火墙设置
   - 检查浏览器控制台错误信息

2. **玩家移动不流畅**
   - 检查网络延迟
   - 确认服务器性能
   - 查看浏览器性能

3. **消息丢失**
   - 检查WebSocket连接状态
   - 确认消息格式正确
   - 查看服务器日志

### 调试模式
- 打开浏览器开发者工具查看网络请求
- 查看HTML页面底部的调试信息区域
- 检查服务器控制台输出

## 许可证

MIT License - 详见LICENSE文件