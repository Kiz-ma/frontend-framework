import http.server
import socketserver
import json
import re

PORT = 3000

# In-memory store for todos
todos = [
    {"id": 1677555, "text": "Learn Dot.js Framework", "done": True},
    {"id": 1677556, "text": "Build a Todo App", "done": False},
    {"id": 1677557, "text": "Test Performance", "done": False}
]

class TodoHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def do_GET(self):
        if self.path == '/api/todos':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps(todos).encode('utf-8'))
        else:
            self.send_error(404)

    def do_POST(self):
        if self.path == '/api/todos':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            data = json.loads(post_data)
            
            new_todo = {
                "id": int(pk_generator()),
                "text": data.get("text", ""),
                "done": data.get("done", False)
            }
            todos.append(new_todo)
            
            self.send_response(201)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps(new_todo).encode('utf-8'))
        else:
            self.send_error(404)

    def do_PUT(self):
        # Match /api/todos/{id}
        match = re.search(r'/api/todos/(\d+)', self.path)
        if match:
            todo_id = int(match.group(1))
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            data = json.loads(post_data)
            
            found = None
            for todo in todos:
                if todo['id'] == todo_id:
                    todo.update(data)
                    found = todo
                    break
            
            if found:
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps(found).encode('utf-8'))
            else:
                self.send_error(404)
        else:
            self.send_error(404)

    def do_DELETE(self):
        # Match /api/todos/{id}
        match = re.search(r'/api/todos/(\d+)', self.path)
        if match:
            todo_id = int(match.group(1))
            
            initial_len = len(todos)
            todos[:] = [t for t in todos if t['id'] != todo_id]
            
            if len(todos) < initial_len:
                self.send_response(200)
                self.end_headers()
                self.wfile.write(b'{"success": true}')
            else:
                self.send_error(404)
        else:
            self.send_error(404)

def pk_generator():
    import time
    return int(time.time() * 1000)

print(f"Starting API Server on port {PORT}")
print(f"Available endpoints:")
print(f"  GET    http://localhost:{PORT}/api/todos")
print(f"  POST   http://localhost:{PORT}/api/todos")
print(f"  PUT    http://localhost:{PORT}/api/todos/<id>")
print(f"  DELETE http://localhost:{PORT}/api/todos/<id>")

with socketserver.TCPServer(("", PORT), TodoHandler) as httpd:
    httpd.serve_forever()
