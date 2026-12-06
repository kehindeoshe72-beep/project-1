from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import webbrowser


PORT = 8000
PROJECT_DIR = Path(__file__).resolve().parent


class TGCNHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(PROJECT_DIR), **kwargs)


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", PORT), TGCNHandler)
    url = f"http://127.0.0.1:{PORT}/index%20(1).html"
    print(f"TGCN website is running at {url}")
    print("Press Ctrl+C to stop the server.")
    webbrowser.open(url)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
    finally:
        server.server_close()
