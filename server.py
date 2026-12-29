from http.server import HTTPServer, SimpleHTTPRequestHandler
HTTPServer(('0.0.0.0',3002),SimpleHTTPRequestHandler).serve_forever()
