import sqlite3, os

DB = '/var/www/gba-website/dev.db'
UPLOAD_ROOT = '/var/www/gba-website/public'

conn = sqlite3.connect(DB)

def exists(url):
    if not url:
        return True
    path = UPLOAD_ROOT + url
    return os.path.exists(path)

cleared = 0

# NewsArticle 封面图
for row in conn.execute("SELECT id, coverImageUrl FROM NewsArticle WHERE coverImageUrl IS NOT NULL AND coverImageUrl != ''"):
    if not exists(row[1]):
        conn.execute("UPDATE NewsArticle SET coverImageUrl = NULL WHERE id = ?", (row[0],))
        cleared += 1
        print(f'清空 NewsArticle {row[0]}: {row[1]}')

# ServiceSection 图片
for row in conn.execute("SELECT key, imageUrl FROM ServiceSection WHERE imageUrl IS NOT NULL AND imageUrl != ''"):
    if not exists(row[1]):
        conn.execute("UPDATE ServiceSection SET imageUrl = NULL WHERE key = ?", (row[0],))
        cleared += 1
        print(f'清空 ServiceSection {row[0]}: {row[1]}')

# Partner logo
for row in conn.execute("SELECT id, name, logoUrl FROM Partner WHERE logoUrl IS NOT NULL AND logoUrl != ''"):
    if not exists(row[2]):
        conn.execute("UPDATE Partner SET logoUrl = NULL WHERE id = ?", (row[0],))
        cleared += 1
        print(f'清空 Partner {row[1]}: {row[2]}')

conn.commit()
conn.close()
print(f'共清空 {cleared} 个无效图片 URL')
