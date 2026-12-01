import json
import os
import sqlite3
from datetime import date
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

DATABASE = os.environ.get('DATABASE_PATH', '/data/fridge.sqlite3')
os.makedirs(os.path.dirname(DATABASE), exist_ok=True)

def connect():
    db = sqlite3.connect(DATABASE, timeout=15)
    db.row_factory = sqlite3.Row
    return db

with connect() as db:
    db.execute('CREATE TABLE IF NOT EXISTS inventory (id TEXT PRIMARY KEY, payload TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1, deleted INTEGER NOT NULL DEFAULT 0)')

def validate(item):
    if not isinstance(item, dict):
        raise ValueError()
    for key, limit in [('id', 100), ('name', 60), ('amount', 40)]:
        if not isinstance(item.get(key), str) or not item[key].strip() or len(item[key]) > limit:
            raise ValueError()
    for key in ['until', 'storedOn']:
        if key == 'storedOn' and key not in item:
            continue
        date.fromisoformat(item[key])
    return {key: item[key] for key in ['id', 'name', 'amount', 'until', 'storedOn'] if key in item}

def inventory(db):
    return [dict(json.loads(row['payload']), version=row['version']) for row in db.execute('SELECT * FROM inventory WHERE deleted=0 ORDER BY id')]

class Handler(BaseHTTPRequestHandler):
    def reply(self, status, value):
        body = json.dumps(value, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path != '/api/fridge':
            return self.reply(404, {'error': '接口不存在'})
        with connect() as db:
            self.reply(200, {'items': inventory(db)})

    def do_POST(self):
        if self.path not in ['/api/fridge/import', '/api/fridge/save', '/api/fridge/delete']:
            return self.reply(404, {'error': '接口不存在'})
        if self.headers.get('Content-Type', '').split(';')[0] != 'application/json':
            return self.reply(415, {'error': '需要 JSON 数据'})
        try:
            length = int(self.headers.get('Content-Length', 0))
            if length < 1 or length > 1048576:
                return self.reply(413, {'error': '请求大小不正确'})
            body = json.loads(self.rfile.read(length))
            if not isinstance(body, dict):
                raise ValueError()
            with connect() as db:
                db.execute('BEGIN IMMEDIATE')
                if self.path.endswith('/import'):
                    items = body.get('items')
                    if not isinstance(items, list) or len(items) > 1000:
                        raise ValueError()
                    for value in items:
                        item = validate(value)
                        # Keep tombstones so stale browsers cannot revive deleted records.
                        db.execute('INSERT OR IGNORE INTO inventory(id,payload) VALUES (?,?)', (item['id'], json.dumps(item, ensure_ascii=False)))
                else:
                    item_id = body.get('id')
                    if not isinstance(item_id, str) or len(item_id) > 100:
                        raise ValueError()
                    row = db.execute('SELECT * FROM inventory WHERE id=?', (item_id,)).fetchone()
                    if self.path.endswith('/delete') and (not row or row['deleted']):
                        return self.reply(200, {'items': inventory(db)})
                    version = body.get('version', 0)
                    if type(version) is not int:
                        raise ValueError()
                    expected = row['version'] if row else 0
                    if version != expected or (row and row['deleted']):
                        return self.reply(409, {'error': '这条库存已被另一台设备修改，请返回库存重新编辑', 'items': inventory(db)})
                    if self.path.endswith('/delete'):
                        db.execute('UPDATE inventory SET deleted=1,version=version+1 WHERE id=?', (item_id,))
                    else:
                        item = validate(body)
                        payload = json.dumps(item, ensure_ascii=False)
                        if row:
                            db.execute('UPDATE inventory SET payload=?,version=version+1 WHERE id=?', (payload, item_id))
                        else:
                            db.execute('INSERT INTO inventory(id,payload) VALUES (?,?)', (item_id, payload))
                result = inventory(db)
            self.reply(200, {'items': result})
        except (ValueError, TypeError, KeyError):
            self.reply(400, {'error': '数据格式不正确，请检查日期、菜名和数量'})
        except sqlite3.Error:
            self.reply(503, {'error': '库存暂时无法保存，请稍后重试'})

if __name__ == '__main__':
    ThreadingHTTPServer(('0.0.0.0', 8000), Handler).serve_forever()
