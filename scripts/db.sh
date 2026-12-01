#!/bin/bash
# Usage: ./scripts/db.sh "SELECT * FROM messages"
#        ./scripts/db.sh "$(cat supabase/migrations/001_init.sql)"
TOKEN="${SUPABASE_TOKEN}"
REF="${SUPABASE_REF:-ogszmgxfkulagrtjrpiw}"
python3 - "$1" << 'EOF' | curl -s -X POST "https://api.supabase.com/v1/projects/$REF/database/query" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  --data-binary @-
import json, sys
print(json.dumps({"query": sys.argv[1]}))
EOF
echo
