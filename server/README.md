# Account & cart API (PHP + MySQL)

Small stateless PHP API for wholesale registration, login and a saved cart.
It runs on the Hong Kong VPS behind 宝塔面板 and serves the static site at
`https://thrivingelephant.xyz` from the `api.thrivingelephant.xyz` subdomain.

## Files

| File | Purpose |
| --- | --- |
| `schema.sql` | Tables: `users`, `sessions`, `cart_items`, `login_attempts` |
| `config.php` | Constants + loads `config.local.php` when present |
| `config.sample.php` | Template for real credentials (copy to `config.local.php`) |
| `lib.php` | DB, CORS, cookie sessions, cart helpers |
| `register.php` | `POST { name, company, email, password }` → user + session |
| `login.php` | `POST { email, password }` → user + session (rate limited) |
| `logout.php` | `POST` → clears the session |
| `me.php` | `GET` → `{ user }` or `{ user: null }` |
| `cart.php` | `GET` list; `POST { op: add\|set\|remove, slug, qty }` |
| `health.php` | `GET` → DB connectivity check |
| `.htaccess` | Apache fallback: deny config/sql files |

## Deploy on the BT panel (Nginx)

1. **Create the site** for `api.thrivingelephant.xyz` with PHP 8.1+ (no
   rewrite rules needed; every file is a real endpoint).
2. **Create a MySQL database** (utf8mb4) and a user with full rights on it.
3. **Import the schema**: Databases → Import, or
   `mysql -u USER -p DB < schema.sql`.
4. **Upload the files** in this folder to the site root (e.g.
   `/www/wwwroot/api.thrivingelephant.xyz/`).
5. **Create `config.local.php`** next to `config.php`, copied from
   `config.sample.php`, with the real DB name/user/password. Keep it out of git.
6. **Enable HTTPS** for the subdomain: BT → SSL → Let's Encrypt, with the DNS
   record set to **DNS only** in Cloudflare while the certificate is issued.
   (Alternatively issue a Cloudflare Origin certificate and keep the proxy on.)
7. **Verify**: `https://api.thrivingelephant.xyz/health.php` should return
   `{"ok":true,...}`.

## Nginx hardening (BT → site → Config)

Add inside the `server {}` block, before the PHP location:

```nginx
location ~* ^/(config(\.local)?\.php|schema\.sql|.*\.md)$ {
    deny all;
}
```

Also deny directory listing (`autoindex off;`, on by default in BT).

## Notes

- Passwords are hashed with `password_hash()` (bcrypt) and verified with
  `password_verify()`.
- Sessions are 64-hex random tokens; only their SHA-256 hash is stored. The
  cookie is `HttpOnly`, `SameSite=Lax`, `Secure` on HTTPS, scoped to
  `.thrivingelephant.xyz` so both the site and the API share it.
- CORS allows only the origins in `SITE_ORIGINS` (config.php) and sends
  credentials, so the storefront can call the API with `fetch(...,
  { credentials: "include" })`.
- `login.php` allows 8 failed attempts per email+IP per 15 minutes.
- The cart stores only product slugs and quantities; prices stay quoted by
  email.
