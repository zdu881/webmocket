// MoonBit WebSocket简化接口 - 纯JSON通信
// 只负责WebSocket连接和JSON消息收发，不关心具体业务逻辑

// 基础连接管理函数
fn create_ws_client(server_url : String) -> Int = "simple_websocket_ffi" "ws_create_client"
fn connect_ws(client_id : Int) -> Bool = "simple_websocket_ffi" "ws_connect"
fn disconnect_ws(client_id : Int) -> Bool = "simple_websocket_ffi" "ws_disconnect"
fn destroy_ws_client(client_id : Int) -> Bool = "simple_websocket_ffi" "ws_destroy_client"
fn is_ws_connected(client_id : Int) -> Bool = "simple_websocket_ffi" "ws_is_connected"

// 纯粹的JSON消息收发
fn send_json_message(client_id : Int, json_string : String) -> Bool = "simple_websocket_ffi" "ws_send_json_message"

// 简化的回调设置
fn setup_message_callback() -> Unit = "simple_websocket_ffi" "setup_message_callback"
fn setup_connection_callback() -> Unit = "simple_websocket_ffi" "setup_connection_callback"
fn setup_disconnect_callback() -> Unit = "simple_websocket_ffi" "setup_disconnect_callback"
fn setup_error_callback() -> Unit = "simple_websocket_ffi" "setup_error_callback"

// 辅助函数
fn get_timestamp() -> Int = "simple_websocket_ffi" "ws_get_timestamp"

// WebSocket客户端封装类
pub struct WSClient {
  client_id : Int
  mut connected : Bool
}

// 创建WebSocket客户端
pub fn WSClient::new(server_url : String) -> WSClient {
  let client_id = create_ws_client(server_url)
  { client_id, connected: false }
}

// 连接到服务器
pub fn connect(self : WSClient) -> Bool {
  let result = connect_ws(self.client_id)
  if result {
    self.connected = true
  }
  result
}

// 断开连接
pub fn disconnect(self : WSClient) -> Bool {
  let result = disconnect_ws(self.client_id)
  if result {
    self.connected = false
  }
  result
}

// 销毁客户端
pub fn destroy(self : WSClient) -> Bool {
  let result = destroy_ws_client(self.client_id)
  self.connected = false
  result
}

// 发送JSON消息
pub fn send_json(self : WSClient, json_string : String) -> Bool {
  send_json_message(self.client_id, json_string)
}

// 检查连接状态
pub fn is_online(self : WSClient) -> Bool {
  is_ws_connected(self.client_id)
}

// 设置所有回调
pub fn setup_all_callbacks(_self : WSClient) -> Unit {
  setup_message_callback()
  setup_connection_callback()
  setup_disconnect_callback()
  setup_error_callback()
}

// 便捷函数：发送带类型的JSON消息
pub fn send_message_with_type(self : WSClient, message_type : String, data : String) -> Bool {
  let json = "{\"type\":\"" + message_type + "\",\"data\":" + data + ",\"timestamp\":" + get_timestamp().to_string() + "}"
  self.send_json(json)
}

// 便捷函数：发送简单的文本消息
pub fn send_text_message(self : WSClient, message_type : String, text : String) -> Bool {
  let json = "{\"type\":\"" + message_type + "\",\"message\":\"" + text + "\",\"timestamp\":" + get_timestamp().to_string() + "}"
  self.send_json(json)
}

// 便捷函数：发送带单个数值的消息
pub fn send_number_message(self : WSClient, message_type : String, value : Int) -> Bool {
  let json = "{\"type\":\"" + message_type + "\",\"value\":" + value.to_string() + ",\"timestamp\":" + get_timestamp().to_string() + "}"
  self.send_json(json)
}

// 便捷函数：发送带两个坐标的消息（如位置）
pub fn send_position_message(self : WSClient, message_type : String, x : Double, y : Double) -> Bool {
  let json = "{\"type\":\"" + message_type + "\",\"x\":" + x.to_string() + ",\"y\":" + y.to_string() + ",\"timestamp\":" + get_timestamp().to_string() + "}"
  self.send_json(json)
}

// 快速启动客户端的便捷函数
pub fn quick_connect(server_url : String) -> WSClient {
  let client = WSClient::new(server_url)
  setup_all_callbacks(client)
  let _connected = client.connect()
  client
}