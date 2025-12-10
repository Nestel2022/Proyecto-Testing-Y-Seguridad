set -e

EMAIL="$1"
PLAINTEXT="$2"

# Try native htpasswd; fallback to Docker if not available
if command -v htpasswd >/dev/null 2>&1; then
    PASSWORD=$(htpasswd -bnBC 10 "" "$PLAINTEXT" | tr -d ':\n' | sed 's/$2y/$2b/')
else
    if command -v docker >/dev/null 2>&1; then
        PASSWORD=$(docker run --rm httpd:2.4-alpine htpasswd -bnBC 10 "" "$PLAINTEXT" | tr -d ':\n' | sed 's/$2y/$2b/')
    else
        echo "Error: Neither 'htpasswd' nor 'docker' is available. Install Apache utils or Docker, or generate a bcrypt hash manually." >&2
        exit 1
    fi
fi

cat << EOF > mockUsername.json
[
        {
                "email": "${EMAIL}",
                "password": "${PASSWORD}",
                "tokens": []
        }
]
EOF